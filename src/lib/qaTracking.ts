import { getTrackingMode, hasAudienceConsent, qaSessionKeys, subscribeToAudienceConsent } from "@/lib/audienceConsent";
import { disableGoogleAnalytics, pushGoogleTagCommand } from "@/lib/googleTag";

const [QA_SESSION_KEY] = qaSessionKeys;
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
let qaUntil = 0;
let signalApplied = false;

subscribeToAudienceConsent(() => {
  if (qaUntil && !hasAudienceConsent()) {
    qaUntil = 0;
    signalApplied = false;
  }
});

export function isQaSearch(search: string) {
  const params = new URLSearchParams(search);
  return [params.get("utm_source"), params.get("utm_medium")]
    .some((value) => value?.trim().toLowerCase() === "qa");
}

function isQaSession() {
  const now = Date.now();
  try {
    qaUntil = Math.max(qaUntil, Number(window.sessionStorage.getItem(QA_SESSION_KEY)) || 0);
  } catch { /* Explicit UTM and in-memory detection work without storage. */ }
  if (isQaSearch(window.location.search) || qaUntil > now) {
    qaUntil = now + SESSION_TIMEOUT_MS;
    try { window.sessionStorage.setItem(QA_SESSION_KEY, String(qaUntil)); } catch { /* optional */ }
    return true;
  }
  return false;
}

export function initializeQaTracking(forceTestSession = false) {
  if (getTrackingMode() === "off" || !hasAudienceConsent()) return false;
  if (forceTestSession) qaUntil = Date.now() + SESSION_TIMEOUT_MS;
  const qa = isQaSession();
  if (!qa) return false;
  // Fail closed: QA cannot reach this production property even if its remote
  // Internal Traffic filter is unavailable, misconfigured, or still propagating.
  disableGoogleAnalytics();
  if (!signalApplied) {
    pushGoogleTagCommand("set", { traffic_type: "internal" });
    signalApplied = true;
  }
  return true;
}
