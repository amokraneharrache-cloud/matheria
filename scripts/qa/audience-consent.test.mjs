import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import {
  AUDIENCE_CONSENT_VERSION,
  canTrack,
  getConsentStatus,
  getStoredConsentStatus,
  observeAudienceConsent,
  refreshAudienceConsent,
  saveAudienceConsent,
} from "@/lib/audienceConsent";
import { GOOGLE_CONSENT_BOOTSTRAP } from "@/lib/googleTag";
import { canTrackPageView, loadGoogleTagManager } from "@/lib/googleTagManager";
import { readPurchaseReturn } from "@/lib/purchaseReturn";
import { initializeQaTracking } from "@/lib/qaTracking";
import { trackVerifiedPurchase } from "@/lib/purchaseTracking";
import { storageKeys, legacyStorageKeys } from "@/lib/storageKeys";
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
    // Seule la clé d’exclusion interne (non liée à la mesure) peut être lue.
    assert.deepEqual(reads.filter((key) => key !== storageKeys.internalDevice), []);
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

test("un léger recul de l’horloge ne retire pas un accord valide", (t) => {
  fixture(t);
  const now = Date.parse("2026-12-10T12:00:00.000Z");
  const clock = t.mock.method(Date, "now", () => now);
  assert.equal(saveAudienceConsent("granted"), true);

  clock.mock.mockImplementation(() => now - 15_000);
  refreshAudienceConsent();
  assert.equal(getConsentStatus(), "granted");
  assert.equal(canTrack(), true);

  clock.mock.mockImplementation(() => now - 300_001);
  refreshAudienceConsent();
  assert.equal(getConsentStatus(), "undecided");
  assert.equal(canTrack(), false);
});

test("l’effacement touche les cookies _ga du domaine, de l’hôte et des chemins courants", (t) => {
  const { cookies, cookieWrites, seedCookie } = fixture(t);
  window.location.pathname = "/app/plan";
  seedCookie("_ga", "/", "sprintmaths.com");
  seedCookie("_ga_761C7Z47JG", "/app", "www.sprintmaths.com");
  seedCookie("_ga_extra", "/app/plan/");
  seedCookie("service_profile");

  refreshAudienceConsent();

  assert.deepEqual([...cookies.values()], ["service_profile"]);
  assert.ok(cookieWrites.includes("_ga=; Max-Age=0; Path=/; Domain=sprintmaths.com"));
  assert.ok(cookieWrites.includes("_ga_761C7Z47JG=; Max-Age=0; Path=/app; Domain=www.sprintmaths.com"));
  assert.ok(cookieWrites.includes("_ga_extra=; Max-Age=0; Path=/app/plan/"));
});

test("le retour d’achat nettoie seulement session_id et conserve l’entrée d’historique", (t) => {
  fixture(t);
  const state = { __NA: true, __PRIVATE_NEXTJS_INTERNALS_TREE: ["fixture"], custom: 1 };
  window.location.href = "https://www.sprintmaths.com/merci?session_id=cs_live_Fixture&keep=service&session_id=other#activation";
  window.history = {
    state,
    replaceState: t.mock.fn((nextState, _unused, url) => {
      window.history.state = nextState;
      window.location.href = String(url);
    }),
  };

  assert.equal(readPurchaseReturn(), "cs_live_Fixture");
  assert.equal(window.history.state, state);
  assert.equal(window.location.href, "https://www.sprintmaths.com/merci?keep=service#activation");
  assert.equal(readPurchaseReturn(), "cs_live_Fixture");
  assert.equal(window.history.replaceState.mock.callCount(), 1);
  window.location.href = "https://www.sprintmaths.com/connexion";
  assert.equal(readPurchaseReturn(), null);
  window.location.href = "https://www.sprintmaths.com/merci?keep=service#activation";
  assert.equal(readPurchaseReturn(), null);
});

test("gtm-ready : démarrage unique malgré une entrée tierce, retrait et un seul rechargement", (t) => {
  const { values, cookies, seedCookie, scripts, reload } = fixture(t);
  process.env.NEXT_PUBLIC_TRACKING_MODE = "gtm-ready";
  process.env.NEXT_PUBLIC_GTM_ID = "GTM-FIXTURE";
  refreshAudienceConsent();
  window.dataLayer.push({ extension_init: true });
  runInNewContext(GOOGLE_CONSENT_BOOTSTRAP, { window });

  loadGoogleTagManager();
  assert.equal(scripts.length, 0);
  assert.equal(saveAudienceConsent("granted"), true);
  assert.equal(canTrack(), false);
  process.env.NEXT_PUBLIC_TRACKING_MODE = "off";
  loadGoogleTagManager();
  assert.equal(scripts.length, 0);

  process.env.NEXT_PUBLIC_TRACKING_MODE = "gtm-ready";
  loadGoogleTagManager();
  loadGoogleTagManager();
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, "https://www.googletagmanager.com/gtm.js?id=GTM-FIXTURE");
  assert.deepEqual(window.dataLayer[0], { extension_init: true });
  const commands = window.dataLayer.slice(1).map((entry) => entry.event ?? Array.from(entry));
  assert.deepEqual(JSON.parse(JSON.stringify(commands)), [
    ["consent", "default", {
      analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    }],
    ["consent", "update", { analytics_storage: "granted" }],
    "gtm.js",
  ]);
  assert.equal(canTrack(), true);
  assert.equal(trackEvent("click_offer"), true);
  seedCookie("_ga", "/", "sprintmaths.com");

  const setItem = t.mock.method(window.localStorage, "setItem", () => {});
  const removeItem = t.mock.method(window.localStorage, "removeItem", () => {});
  assert.equal(saveAudienceConsent("denied"), false);
  assert.equal(getConsentStatus(), "denied");
  assert.equal(getStoredConsentStatus(), "granted");
  assert.equal(canTrack(), false);
  assert.equal(window["ga-disable-G-761C7Z47JG"], true);
  assert.equal(scripts[0].remove.mock.callCount(), 1);
  assert.equal(cookies.size, 0);
  assert.deepEqual(window.dataLayer, []);
  assert.equal(reload.mock.callCount(), 0);

  setItem.mock.restore();
  removeItem.mock.restore();
  const record = JSON.parse(values.get(storageKeys.cookieConsent));
  values.set(storageKeys.cookieConsent, JSON.stringify({ ...record, status: "denied" }));
  window.dispatchEvent(Object.assign(new Event("storage"), { key: storageKeys.cookieConsent }));
  window.dispatchEvent(new Event("focus"));
  assert.equal(getStoredConsentStatus(), "denied");
  assert.equal(reload.mock.callCount(), 1);
});

test("canTrackPageView exclut toutes les routes privées dont /app/premiere/entrainement* et autorise les pages publiques", () => {
  for (const excluded of [
    "/app",
    "/app/plan",
    "/app/premiere",
    "/app/premiere/entrainement",
    "/app/premiere/entrainement/ex-second-degre-signe",
    "/app/premiere/entrainement/sujet-blanc-2",
    "/app/premiere/entrainement/sujet-blanc-3",
    "/merci",
    "/connexion",
    "/acces",
    "/admin",
    "/admin/codes",
    "/api",
    "/api/stripe/purchase",
    "/desinscription",
  ]) {
    assert.equal(canTrackPageView(excluded), false, `${excluded} doit être exclu`);
  }

  for (const allowed of [
    "/",
    "/bac-maths-2027",
    "/pack-epreuve-anticipee-maths-premiere",
    "/automatismes-maths-premiere",
    "/maitrise-langue-epreuve-anticipee-maths-premiere",
    "/sujet-blanc-epreuve-anticipee-maths-premiere-2027",
    "/diagnostic",
    "/politique-confidentialite",
  ]) {
    assert.equal(canTrackPageView(allowed), true, `${allowed} doit rester mesurable après accord`);
  }
});

test("la politique de confidentialité mentionne la conservation GA4 de 14 mois", () => {
  const page = readFileSync(new URL("../../src/app/politique-confidentialite/page.tsx", import.meta.url), "utf8");
  assert.match(page, /14 mois/);
  assert.match(page, /updatedAt="14 décembre 2026"/);
});
