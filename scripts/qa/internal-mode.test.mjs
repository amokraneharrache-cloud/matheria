// Mode interne : processus séparé car le chargement de GTM laisse un état de module.
import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import {
  canTrack,
  getConsentStatus,
  isInternalDevice,
  observeAudienceConsent,
  refreshAudienceConsent,
  saveAudienceConsent,
  setInternalDevice,
} from "@/lib/audienceConsent";
import { GOOGLE_CONSENT_BOOTSTRAP } from "@/lib/googleTag";
import { loadGoogleTagManager } from "@/lib/googleTagManager";
import { applyInternalModeParam } from "@/lib/internalMode";
import { initializeQaTracking, isQaSearch } from "@/lib/qaTracking";
import { trackVerifiedPurchase } from "@/lib/purchaseTracking";
import { storageKeys } from "@/lib/storageKeys";
import { trackEvent } from "@/lib/tracking";
import { captureUtmContext, getStoredUtmEventParams } from "@/lib/utm";

function fixture(t) {
  const values = new Map();
  const reads = [];
  const writes = [];
  const cookies = new Map();
  const cookieWrites = [];
  const scripts = [];
  const reload = t.mock.fn();
  const cookieKey = (name, path = "/", domain = "") => JSON.stringify([name, path, domain]);
  const seedCookie = (name, path, domain) => cookies.set(cookieKey(name, path, domain), name);
  const localStorage = {
    getItem(key) {
      reads.push(key);
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      writes.push(key);
      values.set(key, value);
    },
    removeItem(key) {
      values.delete(key);
    },
  };
  globalThis.window = Object.assign(new EventTarget(), {
    localStorage,
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: {
      hostname: "www.sprintmaths.com",
      pathname: "/",
      search: "?utm_source=email&gclid=fake&fbclid=fake&snapclid=fake",
      reload,
    },
    dataLayer: [],
  });
  globalThis.document = Object.assign(new EventTarget(), {
    head: { append: (script) => scripts.push(script) },
    createElement: (tag) => ({ tag, remove: t.mock.fn() }),
  });
  Object.defineProperty(document, "cookie", {
    get: () => [...cookies.values()].map((name) => `${name}=fixture`).join("; "),
    set(assignment) {
      cookieWrites.push(assignment);
      const [pair, ...attributes] = assignment.split("; ");
      const name = pair.split("=", 1)[0];
      const path = attributes.find((entry) => entry.startsWith("Path="))?.slice(5);
      const domain = attributes.find((entry) => entry.startsWith("Domain="))?.slice(7);
      if (attributes.includes("Max-Age=0")) cookies.delete(cookieKey(name, path, domain));
    },
  });
  process.env.NEXT_PUBLIC_TRACKING_MODE = "internal";
  const stop = observeAudienceConsent();
  t.after(() => {
    window.localStorage = localStorage;
    saveAudienceConsent("denied");
    stop();
    delete globalThis.window;
    delete globalThis.document;
  });
  // Reset the module's fallback choice after a test with unavailable storage.
  saveAudienceConsent("denied");
  values.clear();
  reads.length = 0;
  writes.length = 0;
  cookieWrites.length = 0;
  return { values, reads, writes, cookies, cookieWrites, seedCookie, scripts, reload };
}


function internalVisit(search, state = { __NA: true, custom: 1 }) {
  window.location.href = `https://www.sprintmaths.com/exercices${search}#haut`;
  window.history = {
    state,
    replaceState: (nextState, _unused, url) => {
      window.history.state = nextState;
      window.location.href = String(url);
    },
  };
  applyInternalModeParam();
  return state;
}

test("mode interne : ?interne=1 marque l’appareil durablement, ?interne=0 le retire, l’URL est nettoyée", (t) => {
  const { values } = fixture(t);
  assert.equal(isInternalDevice(), false);
  const state = internalVisit("?interne=1&keep=1");
  assert.equal(window.history.state, state);
  assert.equal(window.location.href, "https://www.sprintmaths.com/exercices?keep=1#haut");
  assert.equal(values.get(storageKeys.internalDevice), "1");
  assert.equal(storageKeys.internalDevice, "sprintmaths_internal_device");
  assert.equal(isInternalDevice(), true);
  // Nouvelle visite sans paramètre : la marque persiste (clé sans expiration).
  internalVisit("");
  assert.equal(isInternalDevice(), true);
  internalVisit("?interne=autre");
  assert.equal(isInternalDevice(), true);
  internalVisit("?interne=0");
  assert.equal(values.has(storageKeys.internalDevice), false);
  assert.equal(isInternalDevice(), false);
  assert.equal(window.location.href, "https://www.sprintmaths.com/exercices#haut");
});

test("mode interne : aucun GTM, aucun événement, aucun achat, aucun cookie _ga malgré un accord", (t) => {
  const { values, cookies, seedCookie, scripts, reload } = fixture(t);
  process.env.NEXT_PUBLIC_TRACKING_MODE = "gtm-ready";
  process.env.NEXT_PUBLIC_GTM_ID = "GTM-FIXTURE";
  setInternalDevice(true);
  refreshAudienceConsent();
  runInNewContext(GOOGLE_CONSENT_BOOTSTRAP, { window });
  assert.equal(saveAudienceConsent("granted"), true);
  assert.equal(getConsentStatus(), "granted");
  assert.equal(canTrack(), false);
  loadGoogleTagManager();
  assert.equal(scripts.length, 0);
  assert.equal(trackEvent("click_offer"), false);
  assert.equal(initializeQaTracking(true), false);
  captureUtmContext();
  assert.equal(values.has(storageKeys.utmContext), false);
  assert.deepEqual(getStoredUtmEventParams(), {});
  assert.equal(trackVerifiedPurchase({
    transaction_id: "0123456789abcdef", value: 19, currency: "EUR",
  }), false);
  assert.equal(values.has(storageKeys.verifiedPurchases), false);
  assert.equal(cookies.size, 0);
  assert.equal(reload.mock.callCount(), 0);

  // ?interne=0 rétablit la mesure.
  internalVisit("?interne=0");
  loadGoogleTagManager();
  assert.equal(scripts.length, 1);
  assert.equal(canTrack(), true);
  assert.equal(trackEvent("click_offer"), true);
  seedCookie("_ga", "/", "sprintmaths.com");

  // Activation alors que Google est déjà chargé : même arrêt qu’un retrait de consentement.
  setInternalDevice(true);
  assert.equal(canTrack(), false);
  assert.equal(scripts[0].remove.mock.callCount(), 1);
  assert.equal(window["ga-disable-G-761C7Z47JG"], true);
  assert.equal(cookies.size, 0);
  assert.equal(reload.mock.callCount(), 1);
  assert.equal(trackEvent("click_offer"), false);
});

test("mode interne : stockage indisponible, exclusion au moins pour la page en cours", (t) => {
  fixture(t);
  const broken = () => { throw new Error("storage blocked"); };
  window.localStorage = { getItem: broken, setItem: broken, removeItem: broken };
  assert.equal(setInternalDevice(true), false);
  assert.equal(isInternalDevice(), true);
  assert.equal(canTrack(), false);
  assert.equal(trackEvent("click_offer"), false);
  assert.equal(setInternalDevice(false), false);
  assert.equal(isInternalDevice(), false);
});

test("mode interne : la visite qa et la page des préférences restent en place", () => {
  assert.equal(isQaSearch("?utm_source=qa"), true);
  assert.equal(isQaSearch("?utm_medium=QA"), true);
  assert.equal(isQaSearch("?interne=1"), false);
  const page = readFileSync(new URL("../../src/components/tracking/TrackingPreferenceControls.tsx", import.meta.url), "utf8");
  assert.match(page, /Cet appareil est exclu des statistiques de SprintMaths \(mode interne\)\./);
  assert.match(page, /Réactiver les statistiques sur cet appareil/);
  const policy = readFileSync(new URL("../../src/app/politique-confidentialite/page.tsx", import.meta.url), "utf8");
  assert.match(policy, /sprintmaths_internal_device/);
});
