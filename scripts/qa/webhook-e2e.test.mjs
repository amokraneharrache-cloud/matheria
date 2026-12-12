// QA e2e du webhook Stripe SANS infra réelle :
//  - vraie vérification de signature (stripe.webhooks.constructEvent)
//  - vrai code métier (route.ts, stripeOffers.ts, accessCodes.ts, resend.ts)
//  - API Stripe checkout.sessions.retrieve, Supabase et Resend simulés en mémoire
import test from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";
import { store } from "./store.mjs";

const SECRET = "whsec_qa_dummy_secret";
const TERMINALE = "pack_revision_express_bac_2027";
const PREMIERE = "pack_premiere_maths_2027";
const TERMINALE_LABEL = "Pack Révision Express Bac Maths 2027";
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
  paymentLinkId: "plink_QaWebhookTerminale",
  priceId: "price_QaWebhookTerminale",
  productId: "prod_QaWebhookTerminale",
};
const PREMIERE_TEST = {
  paymentLinkId: "plink_QaWebhookPremiere",
  priceId: "price_QaWebhookPremiere",
  productId: "prod_QaWebhookPremiere",
};

const stripeSigner = new Stripe("sk_test_dummy");

// Vrais handlers et helpers, via les hooks ESM.
const { POST } = await import("@/app/api/stripe/webhook/route");
const { createAccessCodeForEmail } = await import("@/lib/accessCodes");
const { stripe } = await import("@/lib/stripe");

function resetStore() {
  const s = store();
  s.accessCodes.length = 0;
  s.emails.length = 0;
  s.accessCodesSelectError = null;
  s.accessCodesInsertError = null;
  s.emailsSendError = null;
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

const TEST_CATALOG_ENV = {
  VERCEL_ENV: "preview",
  STRIPE_SECRET_KEY: "sk_test_dummy",
  STRIPE_TEST_TERMINALE_PAYMENT_LINK_ID: TERMINALE_TEST.paymentLinkId,
  STRIPE_TEST_TERMINALE_PRICE_ID: TERMINALE_TEST.priceId,
  STRIPE_TEST_TERMINALE_PRODUCT_ID: TERMINALE_TEST.productId,
  STRIPE_TEST_PREMIERE_PAYMENT_LINK_ID: PREMIERE_TEST.paymentLinkId,
  STRIPE_TEST_PREMIERE_PRICE_ID: PREMIERE_TEST.priceId,
  STRIPE_TEST_PREMIERE_PRODUCT_ID: PREMIERE_TEST.productId,
};

function makeRequest(eventObj, { tamper = false, omitSig = false } = {}) {
  const payload = JSON.stringify(eventObj);
  const headers = { "content-type": "application/json" };
  if (!omitSig) {
    let header = stripeSigner.webhooks.generateTestHeaderString({ payload, secret: SECRET });
    if (tamper) header = header.replace(/v1=[a-f0-9]+/, "v1=deadbeefdeadbeefdeadbeef");
    headers["stripe-signature"] = header;
  }
  return new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers,
    body: payload,
  });
}

function checkoutSession({
  sessionId,
  identity,
  email = "qa+buyer@sprintmaths.test",
  paymentStatus = "paid",
  status = "complete",
  mode = "payment",
  amount = 1900,
  currency = "eur",
  livemode = true,
  pi = "pi_test_1",
  overrides = {},
}) {
  return {
    id: sessionId,
    object: "checkout.session",
    livemode,
    mode,
    status,
    payment_status: paymentStatus,
    customer_details: email ? { email } : null,
    customer_email: null,
    payment_intent: pi,
    amount_total: amount,
    currency,
    payment_link: identity?.paymentLinkId ?? null,
    line_items: {
      has_more: false,
      data: identity
        ? [{ quantity: 1, price: { id: identity.priceId, product: identity.productId } }]
        : [],
    },
    ...overrides,
  };
}

function checkoutEvent(sessionObj, type = "checkout.session.completed") {
  // Le payload webhook Stripe n'inclut pas line_items par défaut.
  const payloadSession = { ...sessionObj };
  delete payloadSession.line_items;
  return {
    id: `evt_${type}_${sessionObj.id}`,
    type,
    livemode: sessionObj.livemode,
    created: Math.floor(Date.now() / 1000),
    data: { object: payloadSession },
  };
}

test("1. achat Terminale live (19 € et historique 39 €) -> code associé à Terminale + email libellé Terminale", async (t) => {
  resetStore();
  await withEnv({ VERCEL_ENV: "production", STRIPE_SECRET_KEY: "sk_live_qa_dummy" }, async () => {
    const live19 = checkoutSession({
      sessionId: "cs_live_Terminale19",
      identity: TERMINALE_LIVE,
      amount: 1900,
      livemode: true,
    });
    const live39 = checkoutSession({
      sessionId: "cs_live_Terminale39",
      identity: TERMINALE_HISTORICAL,
      amount: 3900,
      livemode: true,
    });
    const byId = new Map([
      [live19.id, live19],
      [live39.id, live39],
    ]);
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => byId.get(id));

    const res19 = await POST(makeRequest(checkoutEvent(live19)));
    const body19 = await res19.json();
    assert.equal(res19.status, 200);
    assert.deepEqual(body19, {
      received: true,
      accessCodeCreated: true,
      duplicate: false,
      emailSent: true,
    });
    assert.deepEqual(retrieve.mock.calls[0].arguments, [live19.id, { expand: ["line_items"] }]);

    const res39 = await POST(makeRequest(checkoutEvent(live39)));
    assert.equal(res39.status, 200);

    assert.equal(store().accessCodes.length, 2);
    for (const row of store().accessCodes) {
      assert.equal(row.source, "stripe");
      assert.equal(row.status, "unused");
      assert.equal(row.offer_id, TERMINALE);
      assert.match(row.code, /^MATH-[A-Z0-9]{4}$/);
    }
    assert.equal(store().emails.length, 2);
    for (const mail of store().emails) {
      assert.equal(mail.subject, "Votre accès au Pack Révision Express SprintMaths");
      assert.ok(mail.text.includes(TERMINALE_LABEL) && mail.html.includes(TERMINALE_LABEL));
    }
  });
});

test("2. deux achats légitimes à 19 € (Terminale et Première) par le même parent -> 2 codes et 2 emails distincts", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const parentEmail = "qa+deuxpacks@sprintmaths.test";
    const termSession = checkoutSession({
      sessionId: "cs_test_Terminale19",
      identity: TERMINALE_TEST,
      email: parentEmail,
      amount: 1900,
      livemode: false,
    });
    const premSession = checkoutSession({
      sessionId: "cs_test_Premiere19",
      identity: PREMIERE_TEST,
      email: parentEmail,
      amount: 1900,
      livemode: false,
    });
    const byId = new Map([
      [termSession.id, termSession],
      [premSession.id, premSession],
    ]);
    t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => byId.get(id));

    const r1 = await POST(makeRequest(checkoutEvent(termSession)));
    const r2 = await POST(makeRequest(checkoutEvent(premSession)));
    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);

    assert.equal(store().accessCodes.length, 2);
    const termRow = store().accessCodes.find((r) => r.stripe_session_id === termSession.id);
    const premRow = store().accessCodes.find((r) => r.stripe_session_id === premSession.id);
    assert.equal(termRow.offer_id, TERMINALE);
    assert.equal(premRow.offer_id, PREMIERE);
    assert.notEqual(termRow.code, premRow.code);

    assert.equal(store().emails.length, 2);
    const termMail = store().emails.find((m) => m.text.includes(termRow.code));
    const premMail = store().emails.find((m) => m.text.includes(premRow.code));
    assert.ok(termMail.text.includes(TERMINALE_LABEL) && termMail.html.includes(TERMINALE_LABEL));
    assert.equal(termMail.subject, "Votre accès au Pack Révision Express SprintMaths");
    assert.ok(premMail.text.includes(PREMIERE_LABEL) && premMail.html.includes(PREMIERE_LABEL));
    assert.ok(premMail.subject.includes(PREMIERE_LABEL));
  });
});

test("3. Première sans configuration live et produit inconnu (même à 19 € avec metadata) -> 200 ignoré, 0 code, 0 email", async (t) => {
  resetStore();
  await withEnv({ VERCEL_ENV: "production", STRIPE_SECRET_KEY: "sk_live_qa_dummy" }, async () => {
    const unconfiguredPremiereLive = checkoutSession({
      sessionId: "cs_live_PremiereNonConfig",
      identity: {
        paymentLinkId: "plink_PremiereFutureLive",
        priceId: "price_PremiereFutureLive",
        productId: "prod_PremiereFutureLive",
      },
      amount: 1900,
      livemode: true,
      overrides: { metadata: { offer_id: PREMIERE } },
    });
    const unknownProduct = checkoutSession({
      sessionId: "cs_live_AutreActivite",
      identity: {
        paymentLinkId: "plink_OtherBiz",
        priceId: "price_OtherBiz",
        productId: "prod_OtherBiz",
      },
      amount: 1900,
      livemode: true,
      overrides: { metadata: { offer_id: TERMINALE } },
    });
    const byId = new Map([
      [unconfiguredPremiereLive.id, unconfiguredPremiereLive],
      [unknownProduct.id, unknownProduct],
    ]);
    t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => byId.get(id));

    for (const session of [unconfiguredPremiereLive, unknownProduct]) {
      const res = await POST(makeRequest(checkoutEvent(session)));
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.deepEqual(body, { received: true, ignored: true, reason: "unrecognized_offer" });
    }
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 0);
  });
});

test("4. contradictions d'identifiants (lien/prix/produit) -> 500, 0 code, 0 email", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const crossOfferMismatch = checkoutSession({
      sessionId: "cs_test_Contradiction",
      identity: {
        paymentLinkId: TERMINALE_TEST.paymentLinkId,
        priceId: PREMIERE_TEST.priceId,
        productId: PREMIERE_TEST.productId,
      },
      livemode: false,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => crossOfferMismatch);

    const res = await POST(makeRequest(checkoutEvent(crossOfferMismatch)));
    const body = await res.json();
    assert.equal(res.status, 500);
    assert.equal(body.reason, "offer_mismatch");
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 0);
  });

  await withEnv({ VERCEL_ENV: "production", STRIPE_SECRET_KEY: "sk_live_qa_dummy" }, async () => {
    const terminaleTariffMismatch = checkoutSession({
      sessionId: "cs_live_TarifContradictoire",
      identity: {
        paymentLinkId: TERMINALE_LIVE.paymentLinkId,
        priceId: TERMINALE_HISTORICAL.priceId,
        productId: TERMINALE_LIVE.productId,
      },
      livemode: true,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => terminaleTariffMismatch);

    const res = await POST(makeRequest(checkoutEvent(terminaleTariffMismatch)));
    assert.equal(res.status, 500);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 0);
  });
});

test("5. isolation live/test : session test en production et session live en test -> 200 ignoré (wrong_mode)", async (t) => {
  resetStore();
  await withEnv({
    ...TEST_CATALOG_ENV,
    VERCEL_ENV: "production",
  }, async () => {
    const testSessionInProd = checkoutSession({
      sessionId: "cs_test_EnProd",
      identity: TERMINALE_TEST,
      livemode: false,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => testSessionInProd);

    const res = await POST(makeRequest(checkoutEvent(testSessionInProd)));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { received: true, ignored: true, reason: "wrong_mode" });
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 0);
  });

  await withEnv(TEST_CATALOG_ENV, async () => {
    const liveSessionInTest = checkoutSession({
      sessionId: "cs_live_EnTest",
      identity: TERMINALE_LIVE,
      livemode: true,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => liveSessionInTest);

    const res = await POST(makeRequest(checkoutEvent(liveSessionInTest)));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { received: true, ignored: true, reason: "wrong_mode" });
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 0);
  });
});

test("6. rejeu séquentiel et doublons simultanés -> idempotent (1 seul code, 1 seul email)", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const session = checkoutSession({
      sessionId: "cs_test_ConcurrentRace",
      identity: PREMIERE_TEST,
      livemode: false,
    });
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => {
      // Laisse les deux appels concurrents franchir le pré-contrôle avant l'insert unique.
      await new Promise((resolve) => setTimeout(resolve, 15));
      return session;
    });

    const event = checkoutEvent(session);
    const [r1, r2] = await Promise.all([POST(makeRequest(event)), POST(makeRequest(event))]);
    const bodies = [await r1.json(), await r2.json()];

    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(bodies.filter((b) => b.accessCodeCreated === true && b.duplicate === false).length, 1);
    assert.equal(bodies.filter((b) => b.duplicate === true).length, 1);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].offer_id, PREMIERE);
    assert.equal(store().emails.length, 1);

    // Rejeu séquentiel ultérieur : court-circuité AVANT tout appel Stripe.
    const callsBeforeReplay = retrieve.mock.callCount();
    const replay = await POST(makeRequest(event));
    assert.equal(replay.status, 200);
    assert.deepEqual(await replay.json(), { received: true, duplicate: true });
    assert.equal(retrieve.mock.callCount(), callsBeforeReplay);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 1);
  });
});

test("7. paiement asynchrone : completed non payé ignoré, puis async_payment_succeeded crée 1 code, puis rejeu idempotent", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const unpaid = checkoutSession({
      sessionId: "cs_test_AsyncSepa",
      identity: PREMIERE_TEST,
      paymentStatus: "unpaid",
      livemode: false,
    });
    const paid = checkoutSession({
      sessionId: "cs_test_AsyncSepa",
      identity: PREMIERE_TEST,
      paymentStatus: "paid",
      livemode: false,
    });
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => paid);

    const rPending = await POST(makeRequest(checkoutEvent(unpaid, "checkout.session.completed")));
    assert.equal(rPending.status, 200);
    assert.equal((await rPending.json()).ignored, true);
    assert.equal(retrieve.mock.callCount(), 0);
    assert.equal(store().accessCodes.length, 0);

    const rPaid = await POST(
      makeRequest(checkoutEvent(paid, "checkout.session.async_payment_succeeded")),
    );
    assert.equal(rPaid.status, 200);
    assert.deepEqual(await rPaid.json(), {
      received: true,
      accessCodeCreated: true,
      duplicate: false,
      emailSent: true,
    });
    assert.equal(retrieve.mock.callCount(), 1);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].offer_id, PREMIERE);
    assert.equal(store().emails.length, 1);

    const rReplay = await POST(
      makeRequest(checkoutEvent(paid, "checkout.session.async_payment_succeeded")),
    );
    assert.equal(rReplay.status, 200);
    assert.deepEqual(await rReplay.json(), { received: true, duplicate: true });
    assert.equal(retrieve.mock.callCount(), 1);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 1);
  });
});

test("8. erreurs temporaires Stripe ou Supabase -> 500 sans code ni email, puis retry réussi", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const session = checkoutSession({
      sessionId: "cs_test_TempFailure",
      identity: PREMIERE_TEST,
      livemode: false,
    });

    // 1) Erreur réseau Stripe transitoire
    const retrieveMock = t.mock.method(stripe.checkout.sessions, "retrieve", async () => {
      throw new Error("Stripe 503 temporary outage");
    });
    const rStripeErr = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(rStripeErr.status, 500);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 0);
    retrieveMock.mock.restore();

    // 2) Erreur Supabase transitoire à l'insertion
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);
    store().accessCodesInsertError = { code: "08006", message: "connection failure" };
    const rDbErr = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(rDbErr.status, 500);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 0);

    // 3) Retry Stripe une fois l'incident résolu -> 200
    store().accessCodesInsertError = null;
    const rRetry = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(rRetry.status, 200);
    assert.equal((await rRetry.json()).accessCodeCreated, true);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].offer_id, PREMIERE);
    assert.equal(store().emails.length, 1);
  });
});

test("9. échec d'envoi Resend -> code conservé avec offer_id, 200 emailSent:false, journal sans PII ni code", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const logs = [];
    for (const level of ["info", "warn", "error"]) {
      t.mock.method(console, level, (...args) => logs.push(JSON.stringify(args)));
    }
    const email = "qa+echecresend@sprintmaths.test";
    const session = checkoutSession({
      sessionId: "cs_test_ResendDown",
      identity: PREMIERE_TEST,
      email,
      livemode: false,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);
    store().emailsSendError = { name: "ResendError", message: "API unavailable", statusCode: 503 };

    const res = await POST(makeRequest(checkoutEvent(session)));
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, {
      received: true,
      accessCodeCreated: true,
      duplicate: false,
      emailSent: false,
    });
    assert.equal(store().accessCodes.length, 1);
    const createdCode = store().accessCodes[0];
    assert.equal(createdCode.offer_id, PREMIERE);
    assert.equal(store().emails.length, 0);
    assert.ok(logs.some((l) => l.includes("access_code_email_failed")));
    assert.ok(
      logs.every((l) => !l.includes(email) && !l.includes(createdCode.code)),
      "aucune PII ni code d'accès dans les journaux",
    );
  });
});

test("10. compatibilité historique : écriture manuelle sans offre préserve NULL et rejeu d'un code NULL reste valide", async (t) => {
  resetStore();

  // Écriture manuelle (comme src/actions/adminCodes.ts) sans offerId -> offer_id reste NULL.
  const manual = await createAccessCodeForEmail({
    parentEmail: "qa+manual@sprintmaths.test",
    source: "manual",
  });
  assert.equal(manual.offerId, null);
  assert.equal(store().accessCodes[0].offer_id, null);

  // Code Stripe historique sans offer_id (antérieur à la migration).
  store().accessCodes.push({
    id: "ac_legacy_1",
    code: "MATH-LGCY",
    parent_email: "qa+legacy@sprintmaths.test",
    source: "stripe",
    offer_id: null,
    stripe_session_id: "cs_live_LegacyNullOffer",
    status: "unused",
  });

  const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => {
    throw new Error("ne doit pas être appelé sur un rejeu déjà présent en base");
  });

  const legacyEvent = checkoutEvent(
    checkoutSession({
      sessionId: "cs_live_LegacyNullOffer",
      identity: TERMINALE_HISTORICAL,
      email: "qa+legacy@sprintmaths.test",
      amount: 3900,
      livemode: true,
    }),
  );

  // Rejeu par défaut -> duplicate sans renvoi ni appel Stripe.
  const r1 = await POST(makeRequest(legacyEvent));
  assert.equal(r1.status, 200);
  assert.deepEqual(await r1.json(), { received: true, duplicate: true });
  assert.equal(retrieve.mock.callCount(), 0);
  assert.equal(store().emails.length, 0);

  // Rejeu avec RESEND_ACCESS_CODE_ON_DUPLICATE=true -> renvoi avec libellé Terminale de secours.
  await withEnv({ RESEND_ACCESS_CODE_ON_DUPLICATE: "true" }, async () => {
    const r2 = await POST(makeRequest(legacyEvent));
    const body2 = await r2.json();
    assert.equal(r2.status, 200);
    assert.deepEqual(body2, {
      received: true,
      accessCodeCreated: false,
      duplicate: true,
      emailSent: true,
    });
    assert.equal(retrieve.mock.callCount(), 0);
    assert.equal(store().emails.length, 1);
    assert.ok(store().emails[0].text.includes("MATH-LGCY"));
    assert.ok(store().emails[0].text.includes(TERMINALE_LABEL));
  });
});

test("11. signature falsifiée, signature absente et statut absent -> refusés sans appel Stripe", async (t) => {
  resetStore();
  const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => {
    throw new Error("ne doit pas être appelé");
  });
  const baseEvent = checkoutEvent(
    checkoutSession({
      sessionId: "cs_live_BadSig",
      identity: TERMINALE_LIVE,
      livemode: true,
    }),
  );

  const tampered = await POST(makeRequest(baseEvent, { tamper: true }));
  assert.equal(tampered.status, 400);
  assert.match((await tampered.json()).error, /Invalid Stripe signature/);

  const missing = await POST(makeRequest(baseEvent, { omitSig: true }));
  assert.equal(missing.status, 400);
  assert.match((await missing.json()).error, /Missing Stripe signature/);

  const noStatus = structuredClone(baseEvent);
  delete noStatus.data.object.payment_status;
  const rNoStatus = await POST(makeRequest(noStatus));
  assert.equal(rNoStatus.status, 200);
  assert.equal((await rNoStatus.json()).ignored, true);

  assert.equal(retrieve.mock.callCount(), 0);
  assert.equal(store().accessCodes.length, 0);
  assert.equal(store().emails.length, 0);
});
