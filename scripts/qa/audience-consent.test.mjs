import test from "node:test";
import assert from "node:assert/strict";
import {
  AUDIENCE_CONSENT_VERSION,
  canTrack,
  getConsentStatus,
  observeAudienceConsent,
  refreshAudienceConsent,
  saveAudienceConsent,
} from "@/lib/audienceConsent";
import { initializeQaTracking } from "@/lib/qaTracking";
import { trackVerifiedPurchase } from "@/lib/purchaseTracking";
import { storageKeys, legacyStorageKeys } from "@/lib/storageKeys";
import { trackEvent } from "@/lib/tracking";
import { captureUtmContext, getStoredUtmEventParams } from "@/lib/utm";

function fixture(t) {
  const values = new Map();
  const reads = [];
  const writes = [];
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
    location: { pathname: "/", search: "?utm_source=email&gclid=fake&fbclid=fake&snapclid=fake" },
    dataLayer: [],
  });
  globalThis.document = new EventTarget();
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
  return { values, reads, writes };
}

test("un choix explicite valide dure six mois calendaires depuis l’action, sans prolongation", (t) => {
  const { values } = fixture(t);
  const clock = t.mock.method(Date, "now", () => Date.parse("2026-08-31T12:00:00.000Z"));
  refreshAudienceConsent();
  assert.equal(getConsentStatus(), "undecided");
  assert.equal(canTrack(), false);

  assert.equal(saveAudienceConsent("granted"), true);
  const saved = JSON.parse(values.get(storageKeys.cookieConsent));
  assert.deepEqual(saved, {
    status: "granted",
    decidedAt: "2026-08-31T12:00:00.000Z",
    expiresAt: "2027-02-28T12:00:00.000Z",
    version: AUDIENCE_CONSENT_VERSION,
  });
  assert.equal(canTrack(), true);
  assert.equal(trackEvent("click_offer"), true);
  clock.mock.mockImplementation(() => Date.parse(saved.expiresAt) - 1);
  // Inspect the active choice just before expiry without allowing the timer to run.
  assert.equal(canTrack(), true);
  assert.deepEqual(JSON.parse(values.get(storageKeys.cookieConsent)), saved);

  clock.mock.mockImplementation(() => Date.parse(saved.expiresAt));
  assert.equal(canTrack(), false);
  refreshAudienceConsent();
  assert.equal(getConsentStatus(), "undecided");
  assert.equal(values.has(storageKeys.trackingDebug), false);
});

test("une version inconnue, un format invalide ou une échéance incohérente redemandent le choix", (t) => {
  const { values } = fixture(t);
  saveAudienceConsent("granted");
  const valid = JSON.parse(values.get(storageKeys.cookieConsent));
  for (const invalid of [
    "not-json",
    "null",
    JSON.stringify({ ...valid, version: "future" }),
    JSON.stringify({ ...valid, expiresAt: "2099-01-01T12:00:00.000Z" }),
    JSON.stringify({ ...valid, decidedAt: "2090-01-01T12:00:00.000Z" }),
  ]) {
    values.set(storageKeys.cookieConsent, invalid);
    refreshAudienceConsent();
    assert.equal(getConsentStatus(), "undecided");
    assert.equal(canTrack(), false);
  }
});

test("ancien opt-out conservé jusqu’à son échéance et ancien suivi actif sans autorisation", (t) => {
  const { values } = fixture(t);
  const clock = t.mock.method(Date, "now", () => Date.parse("2026-12-10T00:00:00.000Z"));
  const updatedAt = "2026-07-01T00:00:00.000Z";
  for (const oldChoice of [
    { trackingDisabled: false, updatedAt },
    { trackingDisabled: true },
    { trackingDisabled: "true", updatedAt },
  ]) {
    values.set(storageKeys.trackingPreference, JSON.stringify(oldChoice));
    refreshAudienceConsent();
    assert.equal(getConsentStatus(), "undecided");
  }
  values.delete(storageKeys.trackingPreference);
  values.set(legacyStorageKeys.trackingPreference, JSON.stringify({ trackingDisabled: true, updatedAt }));
  refreshAudienceConsent();
  assert.equal(getConsentStatus(), "denied");
  assert.equal(values.has(storageKeys.cookieConsent), false);
  clock.mock.mockImplementation(() => Date.parse("2027-01-01T00:00:00.000Z"));
  refreshAudienceConsent();
  assert.equal(getConsentStatus(), "undecided");
});

test("stockage illisible ou écriture non persistée : aucun accord, refus gardé en mémoire", (t) => {
  fixture(t);
  window.localStorage = {
    getItem() { throw new Error("blocked"); },
    setItem() { throw new Error("blocked"); },
  };
  refreshAudienceConsent();
  assert.equal(getConsentStatus(), "undecided");
  assert.equal(saveAudienceConsent("granted"), false);
  assert.equal(getConsentStatus(), "undecided");
  assert.equal(saveAudienceConsent("denied"), false);
  assert.equal(getConsentStatus(), "denied");
  assert.equal(canTrack(), false);

  window.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  assert.equal(saveAudienceConsent("granted"), false);
  assert.equal(getConsentStatus(), "undecided");
  assert.equal(canTrack(), false);
});

test("sans accord, aucun accès aux clés de mesure, avant ou après un refus", (t) => {
  const { values, reads, writes } = fixture(t);
  refreshAudienceConsent();
  const purchase = { transaction_id: "cs_live_a1b2c3", value: 19, currency: "EUR" };
  for (const status of ["undecided", "denied"]) {
    if (status === "denied") assert.equal(saveAudienceConsent("denied"), true);
    assert.equal(getConsentStatus(), status);
    reads.length = 0;
    writes.length = 0;
    assert.equal(trackEvent("click_offer"), false);
    assert.deepEqual(getStoredUtmEventParams(), {});
    assert.equal(initializeQaTracking(true), false);
    assert.equal(trackVerifiedPurchase(purchase), false);
    captureUtmContext();
    assert.deepEqual(window.dataLayer, []);
    assert.deepEqual(reads, []);
    assert.deepEqual(writes, []);
  }
  assert.equal(saveAudienceConsent("granted"), true);
  captureUtmContext();
  assert.deepEqual(getStoredUtmEventParams().utm_source, "email");
  assert.doesNotMatch(values.get(storageKeys.utmContext), /gclid|fbclid|snapclid/);
  process.env.NEXT_PUBLIC_TRACKING_MODE = "off";
  assert.equal(canTrack(), false);
  assert.equal(trackEvent("click_offer"), false);
});
