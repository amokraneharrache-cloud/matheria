import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_OFFER_ID,
} from "@/lib/offers";
import { verifiedPurchaseFromResolvedSession } from "@/lib/purchase";
import { stripe } from "@/lib/stripe";
import { POST } from "@/app/api/stripe/purchase/route";
import { purchaseTransactionId } from "@/lib/purchaseFingerprint";
import { trackEvent } from "@/lib/tracking";
import { trackVerifiedPurchase } from "@/lib/purchaseTracking";
import { isQaSearch, initializeQaTracking } from "@/lib/qaTracking";
import { GA4_MEASUREMENT_ID } from "@/lib/googleTag";
import { refreshAudienceConsent, saveAudienceConsent } from "@/lib/audienceConsent";
import { store } from "./store.mjs";

const TERMINALE = PACK_REVISION_EXPRESS_OFFER_ID;
const PREMIERE = "pack_premiere_maths_2027";
const PREMIERE_LABEL = "Pack Première spécialité maths 2027";

const TERMINALE_LIVE = {
  paymentLinkId: "plink_1Ul7jGJEQ8e94pSZpbnFfhQI",
  priceId: "price_1Ul7hMJEQ8e94pSZWKaP9YSo",
  productId: "prod_UPl8z5rVXSZCUM",
};
const TERMINALE_HISTORICAL = {
  paymentLinkId: "plink_1TQw1TJEQ8e94pSZr5s4uIsH",
  priceId: "price_1TQvc9JEQ8e94pSZi0z12dEU",
  productId: "prod_UPl8z5rVXSZCUM",
};
const TERMINALE_TEST = {
  paymentLinkId: "plink_QaPurchaseTerminale",
  priceId: "price_QaPurchaseTerminale",
  productId: "prod_QaPurchaseTerminale",
};
const PREMIERE_TEST = {
  paymentLinkId: "plink_QaPurchasePremiere",
  priceId: "price_QaPurchasePremiere",
  productId: "prod_QaPurchasePremiere",
};

function makeSession({
  id = "cs_live_J66fixture123",
  identity = TERMINALE_LIVE,
  livemode = true,
  amount = 1900,
  currency = "eur",
  overrides = {},
} = {}) {
  return {
    id,
    mode: "payment",
    status: "complete",
    payment_status: "paid",
    livemode,
    amount_total: amount,
    currency,
    payment_link: identity.paymentLinkId,
    line_items: {
      has_more: false,
      data: [{ quantity: 1, price: { id: identity.priceId, product: identity.productId } }],
    },
    ...overrides,
  };
}

function withEnv(overrides, fn) {
  const keys = Object.keys(overrides);
  const previous = new Map();
  for (const key of keys) {
    previous.set(key, process.env[key]);
    if (overrides[key] === undefined) delete process.env[key];
    else process.env[key] = overrides[key];
  }
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const [key, value] of previous.entries()) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    });
}

const LIVE_ENV = {
  VERCEL_ENV: "production",
  STRIPE_SECRET_KEY: "sk_live_qa_dummy",
};
const TEST_ENV = {
  VERCEL_ENV: "preview",
  STRIPE_SECRET_KEY: "sk_test_dummy",
  STRIPE_TEST_TERMINALE_PAYMENT_LINK_ID: TERMINALE_TEST.paymentLinkId,
  STRIPE_TEST_TERMINALE_PRICE_ID: TERMINALE_TEST.priceId,
  STRIPE_TEST_TERMINALE_PRODUCT_ID: TERMINALE_TEST.productId,
  STRIPE_TEST_PREMIERE_PAYMENT_LINK_ID: PREMIERE_TEST.paymentLinkId,
  STRIPE_TEST_PREMIERE_PRICE_ID: PREMIERE_TEST.priceId,
  STRIPE_TEST_PREMIERE_PRODUCT_ID: PREMIERE_TEST.productId,
};

const fixture = makeSession({ amount: 1900 });

test("purchase helper: builds strict non-PII purchase from resolved session and offer", () => {
  assert.deepEqual(
    verifiedPurchaseFromResolvedSession(fixture, {
      id: TERMINALE,
      label: PACK_REVISION_EXPRESS_LABEL,
    }),
    {
      transaction_id: fixture.id,
      value: 19,
      currency: "EUR",
      offer: TERMINALE,
      item_id: TERMINALE,
      item_name: PACK_REVISION_EXPRESS_LABEL,
    },
  );
  for (const patch of [
    { id: "bad_id" },
    { amount_total: null },
    { amount_total: 0 },
    { amount_total: -1 },
    { currency: null },
  ]) {
    assert.equal(
      verifiedPurchaseFromResolvedSession(
        { ...fixture, ...patch },
        { id: TERMINALE, label: PACK_REVISION_EXPRESS_LABEL },
      ),
      null,
    );
  }
  assert.equal(
    verifiedPurchaseFromResolvedSession(
      { ...fixture, amount_total: 1500 },
      { id: TERMINALE, label: PACK_REVISION_EXPRESS_LABEL },
    ).value,
    15,
  );
  assert.equal(
    verifiedPurchaseFromResolvedSession(
      { ...fixture, currency: "jpy", amount_total: 1900 },
      { id: TERMINALE, label: PACK_REVISION_EXPRESS_LABEL },
    ).value,
    1900,
  );
  const testPurchase = verifiedPurchaseFromResolvedSession(
    { ...fixture, livemode: false, id: "cs_test_J66fixture123" },
    { id: PREMIERE, label: PREMIERE_LABEL },
  );
  assert.equal(testPurchase.traffic_type, "internal");
  assert.equal(testPurchase.item_id, PREMIERE);
  assert.equal(testPurchase.item_name, PREMIERE_LABEL);
});

function request(body, origin = "https://www.sprintmaths.com") {
  return new Request("https://www.sprintmaths.com/api/stripe/purchase", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("purchase endpoint: URL/input is no proof, and invalid/cross-origin requests never reach Stripe", async (t) => {
  await withEnv(LIVE_ENV, async () => {
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => fixture);
    for (const body of [{}, { sessionId: "paid" }, { sessionId: "cs_live_x", value: 19, paid: true }]) {
      assert.equal((await POST(request(body))).status, 400);
    }
    assert.equal((await POST(request({ sessionId: fixture.id }, "https://other.example"))).status, 403);
    // Session test en mode live -> refusé sans appeler l'API Stripe.
    const testPrefixRes = await POST(request({ sessionId: "cs_test_ShouldNotCallStripe" }));
    assert.equal(testPrefixRes.status, 200);
    assert.deepEqual(await testPrefixRes.json(), { verified: false });
    assert.equal(retrieve.mock.callCount(), 0);
  });
});

test("purchase endpoint: retrieves Stripe, exposes only verified non-PII parameters (zero code, zero email), no caching", async (t) => {
  await withEnv(LIVE_ENV, async () => {
    // Même si un code d'accès existe en base pour cette session, /api/stripe/purchase ne le lit ni ne le renvoie.
    store().accessCodes.push({
      id: "ac_secret_1",
      code: "MATH-9999",
      parent_email: "private@example.test",
      stripe_session_id: fixture.id,
      offer_id: TERMINALE,
      status: "unused",
    });

    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => ({
      ...fixture,
      customer: "cus_Private123",
      payment_intent: "pi_Private123",
      customer_email: "private@example.test",
      customer_details: { email: "private@example.test", name: "Parent Secret" },
    }));

    const response = await POST(request({ sessionId: fixture.id, value: 1, currency: "USD" }));
    assert.equal(response.headers.get("cache-control"), "no-store");
    const raw = await response.text();
    const body = JSON.parse(raw);

    assert.deepEqual(body, {
      verified: true,
      purchase: {
        transaction_id: purchaseTransactionId(fixture.id),
        value: 19,
        currency: "EUR",
        offer: TERMINALE,
        item_id: TERMINALE,
        item_name: PACK_REVISION_EXPRESS_LABEL,
      },
    });
    assert.deepEqual(retrieve.mock.calls[0].arguments, [fixture.id, { expand: ["line_items"] }]);

    for (const forbidden of [
      "MATH-9999",
      "private@example.test",
      "Parent Secret",
      "cus_Private123",
      "pi_Private123",
      "accessCode",
      "email",
      "@",
    ]) {
      assert.ok(!raw.includes(forbidden), `la réponse ne doit jamais contenir ${forbidden}`);
    }
  });
});

test("purchase endpoint: validates Terminale historical live and both packs at 19 € in test mode, blocks Premiere live", async (t) => {
  await withEnv(LIVE_ENV, async () => {
    const histSession = makeSession({
      id: "cs_live_TerminaleHist39",
      identity: TERMINALE_HISTORICAL,
      amount: 3900,
    });
    const unconfiguredPremiere = makeSession({
      id: "cs_live_PremiereUnconfigured",
      identity: {
        paymentLinkId: "plink_PremiereFuture",
        priceId: "price_PremiereFuture",
        productId: "prod_PremiereFuture",
      },
      amount: 1900,
    });
    const byId = new Map([
      [histSession.id, histSession],
      [unconfiguredPremiere.id, unconfiguredPremiere],
    ]);
    t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => byId.get(id));

    const rHist = await (await POST(request({ sessionId: histSession.id }))).json();
    assert.equal(rHist.verified, true);
    assert.equal(rHist.purchase.value, 39);
    assert.equal(rHist.purchase.item_id, TERMINALE);

    const rPremLive = await (await POST(request({ sessionId: unconfiguredPremiere.id }))).json();
    assert.deepEqual(rPremLive, { verified: false });
  });

  await withEnv(TEST_ENV, async () => {
    const termTest = makeSession({
      id: "cs_test_TerminalePack19",
      identity: TERMINALE_TEST,
      livemode: false,
      amount: 1900,
    });
    const premTest = makeSession({
      id: "cs_test_PremierePack19",
      identity: PREMIERE_TEST,
      livemode: false,
      amount: 1900,
    });
    const mismatchTest = makeSession({
      id: "cs_test_MismatchPack19",
      identity: {
        paymentLinkId: TERMINALE_TEST.paymentLinkId,
        priceId: PREMIERE_TEST.priceId,
        productId: PREMIERE_TEST.productId,
      },
      livemode: false,
      amount: 1900,
    });
    const byId = new Map([
      [termTest.id, termTest],
      [premTest.id, premTest],
      [mismatchTest.id, mismatchTest],
    ]);
    t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => byId.get(id));

    const rTerm = await (await POST(request({ sessionId: termTest.id }))).json();
    assert.deepEqual(rTerm, {
      verified: true,
      purchase: {
        transaction_id: purchaseTransactionId(termTest.id),
        value: 19,
        currency: "EUR",
        offer: TERMINALE,
        item_id: TERMINALE,
        item_name: PACK_REVISION_EXPRESS_LABEL,
        traffic_type: "internal",
      },
    });

    const rPrem = await (await POST(request({ sessionId: premTest.id }))).json();
    assert.deepEqual(rPrem, {
      verified: true,
      purchase: {
        transaction_id: purchaseTransactionId(premTest.id),
        value: 19,
        currency: "EUR",
        offer: PREMIERE,
        item_id: PREMIERE,
        item_name: PREMIERE_LABEL,
        traffic_type: "internal",
      },
    });

    const rMismatch = await (await POST(request({ sessionId: mismatchTest.id }))).json();
    assert.deepEqual(rMismatch, { verified: false });
  });
});

test("purchase endpoint: server offer catalog cannot be overridden by NEXT_PUBLIC_STRIPE_PAYMENT_LINK", async (t) => {
  await withEnv(
    {
      ...LIVE_ENV,
      NEXT_PUBLIC_STRIPE_PAYMENT_LINK: "https://buy.stripe.com/env-override",
    },
    async () => {
      t.mock.method(stripe.checkout.sessions, "retrieve", async () =>
        makeSession({
          identity: {
            paymentLinkId: "plink_EnvOverride",
            priceId: "price_EnvOverride",
            productId: "prod_EnvOverride",
          },
          overrides: {
            payment_link: { id: "plink_EnvOverride", url: "https://buy.stripe.com/env-override" },
          },
        }),
      );
      const response = await POST(request({ sessionId: fixture.id }));
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { verified: false });
    },
  );
});

test("purchase endpoint: missing Stripe credentials fail closed without contacting Stripe", async (t) => {
  await withEnv({ ...LIVE_ENV, STRIPE_SECRET_KEY: undefined }, async () => {
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => fixture);
    const response = await POST(request({ sessionId: fixture.id }));
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { verified: false });
    assert.equal(retrieve.mock.callCount(), 0);
  });
});

test("purchase endpoint: unpaid sessions and Stripe errors never produce purchase", async (t) => {
  await withEnv(LIVE_ENV, async () => {
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => ({
      ...fixture,
      payment_status: "unpaid",
    }));
    assert.deepEqual(await (await POST(request({ sessionId: fixture.id }))).json(), {
      verified: false,
    });
    t.mock.restoreAll();
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => {
      throw new Error("private stripe detail");
    });
    const response = await POST(request({ sessionId: fixture.id }));
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { verified: false });
  });
});

function storage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}
globalThis.window = {
  localStorage: storage(),
  sessionStorage: storage(),
  location: { search: "", pathname: "/merci" },
  dataLayer: [],
};
process.env.NEXT_PUBLIC_TRACKING_MODE = "internal";

test.after(() => {
  window.localStorage.removeItem("sprintmaths_cookie_consent");
  refreshAudienceConsent();
});

test("purchase: refresh/remount deduplication and device tracking preference", () => {
  const purchase = {
    ...verifiedPurchaseFromResolvedSession(fixture, {
      id: TERMINALE,
      label: PACK_REVISION_EXPRESS_LABEL,
    }),
    transaction_id: purchaseTransactionId(fixture.id),
  };
  window.dataLayer.length = 0;
  assert.equal(trackVerifiedPurchase(purchase), false);
  assert.equal(saveAudienceConsent("granted"), true);
  assert.equal(trackVerifiedPurchase(purchase), true);
  assert.equal(trackVerifiedPurchase(purchase), false);
  const calls = window.dataLayer.map((entry) => Array.from(entry));
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "event");
  assert.equal(calls[0][1], "purchase");
  assert.equal(calls[0][2].transaction_id, purchaseTransactionId(fixture.id));
  assert.equal(JSON.stringify(window.dataLayer).includes(fixture.id), false, "l'identifiant de session n'est jamais envoyé à la mesure");
  assert.equal(window.localStorage.getItem("sprintmaths_verified_purchases").includes(fixture.id), false, "ni stocké en clair");
  assert.equal(trackVerifiedPurchase({ ...purchase, transaction_id: fixture.id }), false, "un identifiant de session brut est refusé");
  assert.equal(calls[0][2].value, 19);
  assert.equal(calls[0][2].currency, "EUR");
  assert.equal(calls[0][2].offer, TERMINALE);
  window.localStorage.setItem("sprintmaths_verified_purchases", JSON.stringify(["0123456789abcdef"]));
  assert.equal(trackVerifiedPurchase({ ...purchase, transaction_id: "0123456789abcdef" }), false);
  assert.equal(saveAudienceConsent("denied"), true);
  assert.equal(trackVerifiedPurchase({ ...purchase, transaction_id: "fedcba9876543210" }), false);
  assert.equal(saveAudienceConsent("granted"), true);
});

test("diagnostic CTA: one event, source_page and placement survive the GA command, PII does not", () => {
  window.dataLayer.length = 0;
  trackEvent("diagnostic_cta_click", {
    source_page: "/exercices-maths-terminale/suites",
    placement: "after_exercise",
    email: "private@example.test",
  });
  assert.equal(window.dataLayer.length, 1);
  const [command, event, params] = Array.from(window.dataLayer[0]);
  assert.equal(command, "event");
  assert.equal(event, "diagnostic_cta_click");
  assert.equal(params.source_page, "/exercices-maths-terminale/suites");
  assert.equal(params.placement, "after_exercise");
  assert.equal(params.send_to, GA4_MEASUREMENT_ID);
  assert.equal(params.email, undefined);
});

test("CTA placement preserves the annales list and first suites exercise", async () => {
  const hub = await readFile("src/app/annales-bac-maths-terminale/page.tsx", "utf8");
  assert.ok(hub.indexOf("<AnnalesFilters") < hub.indexOf("<DiagnosticCta"));
  const suites = await readFile("src/app/exercices-maths-terminale/suites/page.tsx", "utf8");
  assert.ok(suites.indexOf("<ExerciseSection exercise=") < suites.indexOf("<DiagnosticCta"));
  const cta = await readFile("src/components/marketing/DiagnosticCta.tsx", "utf8");
  assert.ok(cta.includes('href="/diagnostic"'));
  assert.ok(cta.includes("Résultat et corrections immédiats. Aucun email obligatoire."));
  for (const route of ["programme-maths-terminale", "automatismes-maths-premiere", "annales/bac-maths-2026/[slug]"]) {
    assert.ok((await readFile(`src/app/${route}/page.tsx`, "utf8")).includes("<DiagnosticCta"));
  }
});

test("QA: explicit source OR medium, never substring matching or ordinary traffic", () => {
  assert.equal(initializeQaTracking(), false);
  assert.equal(window[`ga-disable-${GA4_MEASUREMENT_ID}`], undefined);
  for (const query of ["?utm_source=qa", "?utm_medium=qa", "?utm_source=QA&utm_medium=social", "?utm_source=qa&utm_medium=qa"]) {
    assert.equal(isQaSearch(query), true);
  }
  for (const query of ["", "?utm_source=qwant", "?utm_campaign=qa", "?utm_source=notqa", "?utm_medium=social"]) {
    assert.equal(isQaSearch(query), false);
  }
});

test("QA: signal queued before GTM and persists across clean navigation, collection fails closed", () => {
  window.location.search = "?utm_source=qa&utm_medium=qa";
  window.dataLayer.length = 0;
  assert.equal(initializeQaTracking(), true);
  assert.equal(window[`ga-disable-${GA4_MEASUREMENT_ID}`], true);
  assert.deepEqual(Array.from(window.dataLayer[0]), ["set", { traffic_type: "internal" }]);
  window.location.search = "";
  window.location.pathname = "/diagnostic";
  trackEvent("diagnostic_start");
  assert.equal(window.dataLayer.at(-1).traffic_type, "internal");
  assert.ok(Number(window.sessionStorage.getItem("sprintmaths_qa_session")) > Date.now());
});

test("purchase: test receipts cannot collect a fake production sale even without QA UTM", () => {
  window.location.search = "";
  window[`ga-disable-${GA4_MEASUREMENT_ID}`] = false;
  window.dataLayer.length = 0;
  assert.equal(
    trackVerifiedPurchase({
      transaction_id: purchaseTransactionId("cs_test_J66isolated123"),
      value: 19,
      currency: "EUR",
      offer: PREMIERE,
    }),
    true,
  );
  assert.equal(window[`ga-disable-${GA4_MEASUREMENT_ID}`], true);
  const [command, event, params] = Array.from(window.dataLayer.at(-1));
  assert.equal(command, "event");
  assert.equal(event, "purchase");
  assert.equal(params.traffic_type, "internal");
  assert.equal(params.offer, PREMIERE);
});

test("empreinte d'achat : stable, 16 hexadécimaux, sans l'identifiant de session, distincte par session", () => {
  const first = purchaseTransactionId("cs_live_J66fixture123");
  assert.match(first, /^[a-f0-9]{16}$/);
  assert.equal(first, purchaseTransactionId("cs_live_J66fixture123"));
  assert.notEqual(first, purchaseTransactionId("cs_live_J66fixture124"));
  assert.equal(first.includes("cs_live"), false);
});
