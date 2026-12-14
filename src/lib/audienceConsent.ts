import { disableGoogleAnalytics, GA4_MEASUREMENT_ID, isGoogleConsentDefault } from "@/lib/googleTag";
import { legacyStorageKeys, removeStorageItem, storageKeys } from "@/lib/storageKeys";

export const AUDIENCE_CONSENT_VERSION = "2026-12-10";
export const CONSENT_STORAGE_ERROR =
  "Votre choix n’a pas pu être mémorisé. La mesure d’audience reste désactivée.";

// A small backward clock adjustment should not invalidate a recorded choice.
const MAX_CLOCK_SKEW_MS = 5 * 60_000;

type Decision = "denied" | "granted";
type Consent = {
  status: Decision;
  decidedAt: string;
  expiresAt: string;
  version: typeof AUDIENCE_CONSENT_VERSION;
};

let consent: Consent | null | undefined;
let decisionInMemory: "denied" | "undecided" | undefined;
let googleScript: HTMLScriptElement | undefined;
let internalInMemory = false;
let reloading = false;
let reloadRequested = false;
let expiryTimer: ReturnType<typeof setTimeout>;
const listeners = new Set<() => void>();

export function getTrackingMode() {
  const mode = process.env.NEXT_PUBLIC_TRACKING_MODE;
  return mode === "internal" || mode === "gtm-ready" || mode === "ads-ready" ? mode : "off";
}

function makeConsent(status: Decision, decidedAt: number): Consent {
  const expiry = new Date(decidedAt);
  const day = expiry.getUTCDate();
  expiry.setUTCMonth(expiry.getUTCMonth() + 6, 1);
  const lastDay = new Date(expiry).setUTCMonth(expiry.getUTCMonth() + 1, 0);
  expiry.setUTCDate(Math.min(day, new Date(lastDay).getUTCDate()));

  return {
    status,
    decidedAt: new Date(decidedAt).toISOString(),
    expiresAt: expiry.toISOString(),
    version: AUDIENCE_CONSENT_VERSION,
  };
}

function getValidConsent(raw: string, now: number, legacy = false): Consent | null {
  const record = JSON.parse(raw);
  if (!record || typeof record !== "object") return null;
  const status = legacy ? "denied" : record.status;
  const decidedAt = legacy ? record.updatedAt : record.decidedAt;

  if (legacy && record.trackingDisabled !== true) return null;
  if (status !== "granted" && status !== "denied") return null;
  if (typeof decidedAt !== "string") return null;
  const date = Date.parse(decidedAt);
  if (!Number.isFinite(date) || date > now + MAX_CLOCK_SKEW_MS) return null;

  const normalized = makeConsent(status, date);
  if (decidedAt !== normalized.decidedAt) return null;
  if (!legacy && (record.version !== normalized.version || record.expiresAt !== normalized.expiresAt)) {
    return null;
  }
  return Date.parse(normalized.expiresAt) > now ? normalized : null;
}

function readConsent(now = Date.now()): Consent | null {
  try {
    const storage = window.localStorage;
    const raw = storage.getItem(storageKeys.cookieConsent);
    if (raw !== null) return getValidConsent(raw, now);

    // An old refusal keeps its original date. An old permission was given
    // under an opt-out mechanism and can never authorize measurement here.
    const legacy = storage.getItem(storageKeys.trackingPreference)
      ?? storage.getItem(legacyStorageKeys.trackingPreference);
    return legacy === null ? null : getValidConsent(legacy, now, true);
  } catch {
    return null;
  }
}

export function getStoredConsentStatus() {
  if (consent === undefined) return "loading";
  return consent?.status ?? "undecided";
}

export function getConsentStatus() {
  return decisionInMemory ?? getStoredConsentStatus();
}

// Mode interne : appareil de l'équipe, exclu de toute mesure quel que soit le
// consentement. Condition bloquante au même endroit que le consentement.
export function isInternalDevice() {
  if (internalInMemory) return true;
  try {
    return window.localStorage.getItem(storageKeys.internalDevice) === "1";
  } catch {
    return false;
  }
}

export function setInternalDevice(internal: boolean) {
  // L'exclusion vaut au moins pour ce document, même si le stockage est indisponible.
  internalInMemory = internal;
  let saved = false;
  try {
    const storage = window.localStorage;
    if (internal) {
      storage.setItem(storageKeys.internalDevice, "1");
      saved = storage.getItem(storageKeys.internalDevice) === "1";
    } else {
      storage.removeItem(storageKeys.internalDevice);
      storage.removeItem(legacyStorageKeys.internalDevice);
      saved = storage.getItem(storageKeys.internalDevice) === null;
    }
  } catch {
    // Le stockage est facultatif : l'état en mémoire reste appliqué.
  }
  refreshAudienceConsent();
  return saved;
}

export function hasAudienceConsent() {
  return !reloading && !isInternalDevice() && !decisionInMemory && consent?.status === "granted"
    && readConsent()?.status === "granted";
}

export function canTrack() {
  const mode = getTrackingMode();
  return mode !== "off" && (mode === "internal" || Boolean(googleScript)) && hasAudienceConsent();
}

export function registerGoogleScript(script: HTMLScriptElement) {
  googleScript = script;
  notifyListeners();
}

export function hasGoogleScript() {
  return Boolean(googleScript);
}

function removeAudienceCookies() {
  const names = new Set(["_ga", `_ga_${GA4_MEASUREMENT_ID.slice(2)}`]);
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=", 1)[0].trim();
    if (name.startsWith("_ga")) names.add(name);
  }

  const paths = ["/"];
  let path = "";
  for (const segment of window.location.pathname.split("/").filter(Boolean)) {
    path += `/${segment}`;
    paths.push(path, `${path}/`);
  }

  const host = window.location.hostname;
  const domains = ["", `; Domain=${host}`];
  if (host.endsWith(".sprintmaths.com")) domains.push("; Domain=sprintmaths.com");

  for (const name of names) {
    for (const path of paths) {
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; Path=${path}${domain}`;
      }
    }
  }
}

function clearMeasurement() {
  for (const key of ["utmContext", "trackingDebug", "verifiedPurchases"] as const) {
    removeStorageItem(key);
  }

  for (const area of ["localStorage", "sessionStorage"] as const) {
    try {
      for (const key of qaSessionKeys) window[area].removeItem(key);
    } catch {
      // The other storage area can still be cleaned if this one is unavailable.
    }
  }

  try {
    removeAudienceCookies();
  } catch {
    // Some browser settings block access to cookies entirely.
  }
}

export const qaSessionKeys = ["sprintmaths_qa_session", "matheria_qa_session"] as const;

function stopGoogle() {
  if (!googleScript || reloading) return;
  // A loaded container cannot be unloaded. Keep all app tracking closed in
  // this document and apply the denied defaults only in the clean document.
  reloading = true;
  disableGoogleAnalytics();
  if (window.dataLayer) window.dataLayer.length = 0;
  googleScript.remove();
}

function reloadDocument() {
  if (reloadRequested) return;
  reloadRequested = true;
  window.location.reload();
}

function notifyListeners() {
  for (const listener of listeners) listener();
}

export function refreshAudienceConsent() {
  consent = readConsent();
  clearTimeout(expiryTimer);

  if (getConsentStatus() !== "granted" || getTrackingMode() === "off" || isInternalDevice()) {
    stopGoogle();
    if (!googleScript && window.dataLayer) {
      // In internal mode, retain only the local consent defaults.
      window.dataLayer = window.dataLayer.filter(isGoogleConsentDefault);
    }
    clearMeasurement();
  }

  if (consent && !decisionInMemory) {
    const delay = Date.parse(consent.expiresAt) - Date.now();
    // Browser timers cannot represent six months in one timeout.
    expiryTimer = setTimeout(refreshAudienceConsent, Math.max(0, Math.min(delay, 2_147_483_647)));
  }

  notifyListeners();
  // If the browser refused the write and still returns a previous grant,
  // keep this document disabled instead of reloading into that old grant.
  if (reloading && (consent?.status !== "granted" || isInternalDevice())) reloadDocument();
}

export function saveAudienceConsent(status: Decision, onSaved?: (willReload: boolean) => void) {
  const record = makeConsent(status, Date.now());
  const serialized = JSON.stringify(record);
  let saved = false;
  if (status === "denied") stopGoogle();

  try {
    const storage = window.localStorage;
    storage.setItem(storageKeys.cookieConsent, serialized);
    saved = storage.getItem(storageKeys.cookieConsent) === serialized;
  } catch {
    // The attempted decision is handled locally below.
  }

  if (saved) {
    decisionInMemory = undefined;
    removeStorageItem("trackingPreference");
    onSaved?.(reloading);
  } else {
    // An unpersisted grant must also leave this document disabled.
    decisionInMemory = status === "denied" ? "denied" : "undecided";
    if (status === "denied") {
      removeStorageItem("cookieConsent");
      removeStorageItem("trackingPreference");
    }
  }
  refreshAudienceConsent();
  if (saved && status === "granted" && reloading) reloadDocument();
  return saved;
}

export function subscribeToAudienceConsent(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function observeAudienceConsent() {
  const onStorage = ({ key }: StorageEvent) => {
    if (key === null || key === storageKeys.cookieConsent || key === storageKeys.internalDevice || key === storageKeys.trackingPreference
      || key === legacyStorageKeys.trackingPreference) refreshAudienceConsent();
  };
  const onVisible = () => {
    if (document.visibilityState === "visible") refreshAudienceConsent();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", refreshAudienceConsent);
  window.addEventListener("pageshow", refreshAudienceConsent);
  document.addEventListener("visibilitychange", onVisible);

  return () => {
    clearTimeout(expiryTimer);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", refreshAudienceConsent);
    window.removeEventListener("pageshow", refreshAudienceConsent);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
