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
const PREMIERE_LIVE = {
  paymentLinkId: "plink_1Um7DnJEQ8e94pSZieVpfgdd",
  priceId: "price_1Um7CJJEQ8e94pSZb3Hrk5Eh",
  productId: "prod_Vnid94KT4TzPfb",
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
  s.resendSendCalls.length = 0;
  s.resendIdempotencyCache.clear();
  s.accessCodesSelectError = null;
  s.accessCodesInsertError = null;
  s.accessCodesUpdateError = null;
  s.emailsSendError = null;
  s.emailsSendDelayMs = 0;
  s.emailsSendThrow = null;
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
      assert.equal(row.email_delivery_status, "sent");
      assert.ok(row.email_sent_at);
      assert.match(row.email_provider_id, /^re_fake_/);
      assert.match(row.code, /^MATH-[A-Z0-9]{4}$/);
    }
    assert.equal(store().emails.length, 2);
    for (const mail of store().emails) {
      assert.equal(mail.subject, "Votre accès au Pack Révision Express SprintMaths");
      assert.ok(mail.text.includes(TERMINALE_LABEL) && mail.html.includes(TERMINALE_LABEL));
      assert.match(mail.idempotencyKey, /^access-code\/ac_/);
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

test("3. identités live Première inconnues ou d’une autre activité (même à 19 € avec metadata) -> 200 ignoré, 0 code, 0 email", async (t) => {
  resetStore();
  await withEnv({ VERCEL_ENV: "production", STRIPE_SECRET_KEY: "sk_live_qa_dummy" }, async () => {
    const unconfiguredPremiereLive = checkoutSession({
      sessionId: "cs_live_PremiereInconnue",
      identity: {
        paymentLinkId: "plink_PremiereInconnueLive",
        priceId: "price_PremiereInconnueLive",
        productId: "prod_PremiereInconnueLive",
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

test("3b. achat Première LIVE à 19 € (lien Live distinct de Terminale) -> code Première + email Première ; contradictions live -> 500", async (t) => {
  resetStore();
  await withEnv({ VERCEL_ENV: "production", STRIPE_SECRET_KEY: "sk_live_qa_dummy" }, async () => {
    const parentEmail = "qa+livepremiere@sprintmaths.test";
    const premiereLive = checkoutSession({
      sessionId: "cs_live_Premiere19",
      identity: PREMIERE_LIVE,
      email: parentEmail,
      amount: 1900,
      livemode: true,
    });
    const terminaleLive = checkoutSession({
      sessionId: "cs_live_Terminale19bis",
      identity: TERMINALE_LIVE,
      email: parentEmail,
      amount: 1900,
      livemode: true,
    });
    const byId = new Map([
      [premiereLive.id, premiereLive],
      [terminaleLive.id, terminaleLive],
    ]);
    t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => byId.get(id));

    const rPrem = await POST(makeRequest(checkoutEvent(premiereLive)));
    const rTerm = await POST(makeRequest(checkoutEvent(terminaleLive)));
    assert.equal(rPrem.status, 200);
    assert.equal(rTerm.status, 200);
    assert.equal(store().accessCodes.length, 2);
    const premRow = store().accessCodes.find((r) => r.stripe_session_id === premiereLive.id);
    const termRow = store().accessCodes.find((r) => r.stripe_session_id === terminaleLive.id);
    assert.equal(premRow.offer_id, PREMIERE);
    assert.equal(termRow.offer_id, TERMINALE);
    assert.notEqual(premRow.code, termRow.code);
    assert.equal(premRow.email_delivery_status, "sent");
    assert.equal(store().emails.length, 2);
    const premMail = store().emails.find((m) => m.text.includes(premRow.code));
    assert.ok(premMail.text.includes(PREMIERE_LABEL) && premMail.html.includes(PREMIERE_LABEL));
    assert.equal(premMail.text.includes(TERMINALE_LABEL), false);

    // Contradictions entre identités live : aucune attribution, 500 offer_mismatch.
    resetStore();
    const mixes = {
      cs_live_LienPremierePrixTerminale: { ...PREMIERE_LIVE, priceId: TERMINALE_LIVE.priceId },
      cs_live_LienTerminalePrixPremiere: { ...TERMINALE_LIVE, priceId: PREMIERE_LIVE.priceId },
      cs_live_ProduitCroise: { ...PREMIERE_LIVE, productId: TERMINALE_LIVE.productId },
    };
    const mixedSessions = new Map(
      Object.entries(mixes).map(([sessionId, identity]) => [
        sessionId,
        checkoutSession({ sessionId, identity, amount: 1900, livemode: true }),
      ]),
    );
    t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => mixedSessions.get(id));
    for (const session of mixedSessions.values()) {
      const res = await POST(makeRequest(checkoutEvent(session)));
      assert.equal(res.status, 500, session.id);
      assert.equal((await res.json()).reason, "offer_mismatch", session.id);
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

test("6. doublons simultanés (création et reprise) + rejeu après succès -> 1 seul code, 1 seul email, pas de boucle", async (t) => {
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
    // Laisse le gagnant en cours d'appel Resend pendant que le concurrent lit le code `pending`.
    store().emailsSendDelayMs = 25;

    const event = checkoutEvent(session);
    const [r1, r2] = await Promise.all([POST(makeRequest(event)), POST(makeRequest(event))]);
    const results = [
      { status: r1.status, body: await r1.json() },
      { status: r2.status, body: await r2.json() },
    ];

    assert.equal(
      results.filter((r) => r.status === 200 && r.body.accessCodeCreated === true && r.body.emailSent === true).length,
      1,
      "un seul appel crée le code et envoie l'email",
    );
    assert.equal(
      results.filter(
        (r) =>
          (r.status === 503 && r.body.retryable === true) ||
          (r.status === 200 && r.body.duplicate === true),
      ).length,
      1,
      "le concurrent n'envoie pas de doublon (503 in_progress ou 200 duplicate si déjà terminé)",
    );
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].offer_id, PREMIERE);
    assert.equal(store().accessCodes[0].email_delivery_status, "sent");
    assert.equal(store().emails.length, 1);
    assert.equal(store().resendSendCalls.length, 1);

    // Rejeu séquentiel ultérieur après succès : court-circuité AVANT tout appel Stripe et Resend.
    const callsBeforeReplay = retrieve.mock.callCount();
    const firstSentAt = store().accessCodes[0].email_sent_at;
    const firstProviderId = store().accessCodes[0].email_provider_id;
    const replay = await POST(makeRequest(event));
    assert.equal(replay.status, 200);
    assert.deepEqual(await replay.json(), { received: true, duplicate: true });
    assert.equal(retrieve.mock.callCount(), callsBeforeReplay);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 1);
    assert.equal(store().resendSendCalls.length, 1);
    assert.equal(store().accessCodes[0].email_sent_at, firstSentAt);
    assert.equal(store().accessCodes[0].email_provider_id, firstProviderId);

    // RESEND_ACCESS_CODE_ON_DUPLICATE=true (renvoi voulu par l'opérateur) renvoie même un code
    // déjà `sent`, comme avant le suivi d'envoi : sans clé d'idempotence, sans toucher à la preuve.
    await withEnv({ RESEND_ACCESS_CODE_ON_DUPLICATE: "true" }, async () => {
      const replayWithFlag = await POST(makeRequest(event));
      assert.equal(replayWithFlag.status, 200);
      assert.deepEqual(await replayWithFlag.json(), {
        received: true,
        accessCodeCreated: false,
        duplicate: true,
        emailSent: true,
      });
      assert.equal(store().accessCodes.length, 1);
      assert.equal(store().emails.length, 2);
      assert.equal(store().resendSendCalls.length, 2);
      assert.equal(store().resendSendCalls[1].idempotencyKey, null);
      assert.equal(store().accessCodes[0].email_sent_at, firstSentAt);
      assert.equal(store().accessCodes[0].email_provider_id, firstProviderId);
      assert.equal(store().accessCodes[0].email_delivery_status, "sent");
    });
  });

  // Deuxième sous-cas : deux reprises concurrentes sur un code déjà en statut `failed`.
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const retrySession = checkoutSession({
      sessionId: "cs_test_ConcurrentRetryFailed",
      identity: PREMIERE_TEST,
      livemode: false,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => retrySession);
    store().emailsSendError = { name: "api_error", message: "transient 503", statusCode: 503 };

    const event = checkoutEvent(retrySession);
    const initial = await POST(makeRequest(event));
    assert.equal(initial.status, 503);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].email_delivery_status, "failed");
    assert.equal(store().emails.length, 0);

    // Resend revient avec une latence ; deux retries arrivent exactement en même temps.
    store().emailsSendError = null;
    store().emailsSendDelayMs = 25;
    const [retry1, retry2] = await Promise.all([POST(makeRequest(event)), POST(makeRequest(event))]);
    const retryResults = [
      { status: retry1.status, body: await retry1.json() },
      { status: retry2.status, body: await retry2.json() },
    ];

    assert.equal(
      retryResults.filter((r) => r.status === 200 && r.body.emailSent === true).length,
      1,
      "un seul retry concurrent acquiert le verrou failed -> pending",
    );
    assert.equal(
      retryResults.filter(
        (r) =>
          (r.status === 503 && r.body.retryable === true) ||
          (r.status === 200 && r.body.duplicate === true && r.body.emailSent !== true),
      ).length,
      1,
      "le second retry attend ou confirme un rejeu sans envoyer d'e-mail",
    );
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].email_delivery_status, "sent");
    assert.equal(store().emails.length, 1);
    // 1 appel initial en échec + 1 seul appel de reprise réussi (le 2e concurrent n'a pas appelé Resend).
    assert.equal(store().resendSendCalls.length, 2);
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

test("9. échec transitoire Resend puis réussite -> 503 visible/réessayable, même clé Resend stable, logs sans PII ni message externe", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const logs = [];
    for (const level of ["info", "warn", "error"]) {
      t.mock.method(console, level, (...args) => logs.push(JSON.stringify(args)));
    }
    const email = "QA+EchecResend@SprintMaths.Test";
    const normalizedEmail = email.toLowerCase();
    const sensitiveExternalMsg = `Upstream failure for ${normalizedEmail} token=secret_xyz_999`;
    const session = checkoutSession({
      sessionId: "cs_test_ResendDown",
      identity: PREMIERE_TEST,
      email,
      livemode: false,
    });
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);
    store().emailsSendError = {
      name: "ResendError",
      message: sensitiveExternalMsg,
      statusCode: 503,
    };

    // 1) Premier passage : code créé une seule fois, Resend échoue -> 503 pour retry Stripe.
    const res1 = await POST(makeRequest(checkoutEvent(session)));
    const body1 = await res1.json();

    assert.equal(res1.status, 503);
    assert.equal(body1.retryable, true);
    assert.equal(store().accessCodes.length, 1);
    const createdCode = store().accessCodes[0];
    assert.equal(createdCode.offer_id, PREMIERE);
    assert.equal(createdCode.email_delivery_status, "failed");
    assert.equal(createdCode.email_sent_at, null);
    assert.equal(createdCode.email_provider_id, null);
    assert.ok(createdCode.email_last_attempt_at);
    assert.equal(store().emails.length, 0);
    assert.equal(store().resendSendCalls.length, 1);
    const firstKey = store().resendSendCalls[0].idempotencyKey;
    assert.equal(firstKey, `access-code/${createdCode.id}`);

    assert.ok(logs.some((l) => l.includes("access_code_email_failed")));
    assert.ok(
      logs.every(
        (l) =>
          !l.includes(email) &&
          !l.includes(normalizedEmail) &&
          !l.includes(createdCode.code) &&
          !l.includes("secret_xyz_999") &&
          !l.includes("Upstream failure"),
      ),
      "aucune PII, aucun code ni chaîne d'erreur externe dans les journaux",
    );

    // 2) Reprise Stripe une fois Resend rétabli -> même code, même clé Resend, 0 appel Stripe supplémentaire.
    store().emailsSendError = null;
    const res2 = await POST(makeRequest(checkoutEvent(session)));
    const body2 = await res2.json();

    assert.equal(res2.status, 200);
    assert.deepEqual(body2, {
      received: true,
      accessCodeCreated: false,
      duplicate: true,
      emailSent: true,
    });
    assert.equal(retrieve.mock.callCount(), 1, "aucun appel Stripe supplémentaire sur la reprise");
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].id, createdCode.id);
    assert.equal(store().accessCodes[0].code, createdCode.code);
    assert.equal(store().accessCodes[0].email_delivery_status, "sent");
    assert.ok(store().accessCodes[0].email_sent_at);
    assert.match(store().accessCodes[0].email_provider_id, /^re_fake_/);
    assert.equal(store().emails.length, 1);
    assert.equal(store().emails[0].to, normalizedEmail);
    assert.equal(store().resendSendCalls.length, 2);
    assert.equal(store().resendSendCalls[1].idempotencyKey, firstKey);

    // 3) Rejeu ultérieur après succès -> 200 duplicate, 0 appel Resend supplémentaire.
    const res3 = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(res3.status, 200);
    assert.deepEqual(await res3.json(), { received: true, duplicate: true });
    assert.equal(store().emails.length, 1);
    assert.equal(store().resendSendCalls.length, 2);
  });
});

test("10. compatibilité historique : écriture manuelle et ancien code sans statut d'envoi préservent NULL + traitement manuel conservé", async (t) => {
  resetStore();

  // Écriture manuelle (comme src/actions/adminCodes.ts) sans offerId ni statut email -> NULL préservés.
  const manual = await createAccessCodeForEmail({
    parentEmail: "qa+manual@sprintmaths.test",
    source: "manual",
  });
  assert.equal(manual.offerId, null);
  assert.equal(manual.emailDeliveryStatus, null);
  assert.equal(store().accessCodes[0].offer_id, null);
  assert.equal(store().accessCodes[0].email_delivery_status, null);
  assert.equal(store().accessCodes[0].email_sent_at, null);

  // Code Stripe historique sans offer_id ni email_delivery_status (antérieur aux migrations).
  store().accessCodes.push({
    id: "ac_legacy_1",
    code: "MATH-LGCY",
    parent_email: "qa+legacy@sprintmaths.test",
    source: "stripe",
    offer_id: null,
    stripe_session_id: "cs_live_LegacyNullOffer",
    status: "unused",
    created_at: "2026-05-10T10:00:00.000Z",
    email_delivery_status: null,
    email_sent_at: null,
    email_provider_id: null,
    email_last_attempt_at: null,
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

  // Rejeu par défaut -> duplicate sans renvoi automatique ni altération du statut inconnu (NULL).
  const r1 = await POST(makeRequest(legacyEvent));
  assert.equal(r1.status, 200);
  assert.deepEqual(await r1.json(), { received: true, duplicate: true });
  assert.equal(retrieve.mock.callCount(), 0);
  assert.equal(store().emails.length, 0);
  const legacyRow = store().accessCodes.find((r) => r.id === "ac_legacy_1");
  assert.equal(legacyRow.email_delivery_status, null);

  // Traitement manuel via RESEND_ACCESS_CODE_ON_DUPLICATE=true -> renvoi Terminale + trace durable `sent`.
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
    assert.equal(legacyRow.email_delivery_status, "sent");
    assert.ok(legacyRow.email_sent_at);

    // Le drapeau reste un renvoi voulu : un nouveau rejeu renvoie encore, preuve `sent` conservée.
    const sentAt = legacyRow.email_sent_at;
    const r3 = await POST(makeRequest(legacyEvent));
    assert.equal(r3.status, 200);
    assert.equal((await r3.json()).emailSent, true);
    assert.equal(store().emails.length, 2);
    assert.equal(legacyRow.email_sent_at, sentAt);
  });

  // Sans drapeau, plus aucun renvoi une fois la preuve écrite.
  const r4 = await POST(makeRequest(legacyEvent));
  assert.deepEqual(await r4.json(), { received: true, duplicate: true });
  assert.equal(store().emails.length, 2);

  // Renvoi manuel d'un autre code historique : l'échec d'écriture de la preuve ne provoque
  // ni 5xx ni doublon d'e-mail au retry Stripe (l'e-mail est déjà parti).
  store().accessCodes.push({
    id: "ac_legacy_2",
    code: "MATH-LGC2",
    parent_email: "qa+legacy2@sprintmaths.test",
    source: "stripe",
    offer_id: null,
    stripe_session_id: "cs_live_LegacyPersistFail",
    status: "unused",
    created_at: "2026-05-11T10:00:00.000Z",
    email_delivery_status: null,
    email_sent_at: null,
    email_provider_id: null,
    email_last_attempt_at: null,
  });
  store().accessCodesUpdateError = { code: "08006", message: "db outage" };
  await withEnv({ RESEND_ACCESS_CODE_ON_DUPLICATE: "true" }, async () => {
    const r5 = await POST(
      makeRequest(
        checkoutEvent(
          checkoutSession({
            sessionId: "cs_live_LegacyPersistFail",
            identity: TERMINALE_HISTORICAL,
            email: "qa+legacy2@sprintmaths.test",
            amount: 3900,
          }),
        ),
      ),
    );
    assert.equal(r5.status, 200);
    assert.equal((await r5.json()).emailSent, true);
  });
  store().accessCodesUpdateError = null;
  assert.equal(store().emails.length, 3);
  assert.equal(store().accessCodes.find((r) => r.id === "ac_legacy_2").email_delivery_status, null);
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

test("12. succès Resend suivi d'une erreur de persistance -> 503, reprise dans la fenêtre 24 h dédupliquée par Resend sans second email", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const logs = [];
    for (const level of ["info", "warn", "error"]) {
      t.mock.method(console, level, (...args) => logs.push(JSON.stringify(args)));
    }
    let nowMs = Date.parse("2026-12-12T12:00:00.000Z");
    t.mock.method(Date, "now", () => nowMs);

    const email = "qa+persistfail@sprintmaths.test";
    const session = checkoutSession({
      sessionId: "cs_test_PersistAfterResend",
      identity: PREMIERE_TEST,
      email,
      livemode: false,
    });
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    // 1) Resend réussit mais l'UPDATE Supabase de confirmation échoue avec un message contenant des données sensibles.
    store().accessCodesUpdateError = {
      code: "08006",
      message: `PG connection lost for ${email} secret_db_detail`,
    };
    const r1 = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(r1.status, 503);
    assert.equal((await r1.json()).retryable, true);
    assert.equal(store().accessCodes.length, 1);
    const row = store().accessCodes[0];
    assert.equal(row.email_delivery_status, "pending", "reste pending sans écraser en failed");
    assert.equal(row.email_sent_at, null);
    assert.equal(store().emails.length, 1, "Resend a bien accepté le premier envoi");
    const firstProviderId = store().emails[0].id;
    const expectedKey = `access-code/${row.id}`;
    assert.equal(store().resendSendCalls.length, 1);
    assert.equal(store().resendSendCalls[0].idempotencyKey, expectedKey);
    assert.ok(logs.some((l) => l.includes("access_code_email_status_persist_failed")));
    assert.ok(
      logs.every(
        (l) =>
          !l.includes(email) &&
          !l.includes(row.code) &&
          !l.includes("secret_db_detail") &&
          !l.includes("PG connection lost"),
      ),
      "aucune PII, aucun code ni erreur Postgres brute dans les journaux",
    );

    // 2) Rejeu immédiat (+10 s, bail pending actif < 60 s) -> 503 sans appel Resend.
    store().accessCodesUpdateError = null;
    nowMs += 10 * 1000;
    const rTooSoon = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(rTooSoon.status, 503);
    assert.equal(store().resendSendCalls.length, 1);

    // 3) Retry Stripe (+5 min, bail expiré mais < 23 h) -> même clé Resend, Resend déduplique, DB passe à `sent`.
    nowMs += 5 * 60 * 1000;
    const r2 = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(r2.status, 200);
    assert.deepEqual(await r2.json(), {
      received: true,
      accessCodeCreated: false,
      duplicate: true,
      emailSent: true,
    });
    assert.equal(retrieve.mock.callCount(), 1, "aucun nouvel appel Stripe");
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 1, "aucun second email envoyé grâce à la clé d'idempotence Resend");
    assert.equal(store().resendSendCalls.length, 2);
    assert.equal(store().resendSendCalls[1].idempotencyKey, expectedKey);
    assert.equal(store().resendSendCalls[1].deduplicated, true);
    assert.equal(row.email_delivery_status, "sent");
    assert.equal(row.email_provider_id, firstProviderId);
    assert.ok(row.email_sent_at);

    // 4) Rejeu ultérieur -> 200 duplicate sans appel Resend.
    const r3 = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(r3.status, 200);
    assert.deepEqual(await r3.json(), { received: true, duplicate: true });
    assert.equal(store().resendSendCalls.length, 2);
  });
});

test("13. reprise au-delà de 24 h (clé Resend expirée) -> jamais bloquée : nouvelle clé de tranche, e-mail envoyé, preuve `sent`", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const logs = [];
    for (const level of ["info", "warn", "error"]) {
      t.mock.method(console, level, (...args) => logs.push(JSON.stringify(args)));
    }
    let nowMs = Date.parse("2026-12-12T12:00:00.000Z");
    t.mock.method(Date, "now", () => nowMs);

    // Cas A : Resend en panne au premier passage (statut failed), Stripe ne réessaie que 3 jours plus tard.
    const emailA = "qa+expired24h-failed@sprintmaths.test";
    const sessionA = checkoutSession({
      sessionId: "cs_test_Expired24hFailed",
      identity: PREMIERE_TEST,
      email: emailA,
      livemode: false,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => sessionA);
    store().emailsSendError = { name: "api_error", message: "down", statusCode: 503 };
    const a1 = await POST(makeRequest(checkoutEvent(sessionA)));
    assert.equal(a1.status, 503);
    const rowA = store().accessCodes[0];
    assert.equal(rowA.email_delivery_status, "failed");
    assert.equal(store().resendSendCalls[0].idempotencyKey, `access-code/${rowA.id}`);

    store().emailsSendError = null;
    nowMs += 3 * 24 * 60 * 60 * 1000;
    const a2 = await POST(makeRequest(checkoutEvent(sessionA)));
    assert.equal(a2.status, 200, "le client qui a payé reçoit enfin son code, même tard");
    assert.equal((await a2.json()).emailSent, true);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(rowA.email_delivery_status, "sent");
    assert.equal(store().emails.length, 1);
    assert.equal(store().emails[0].to, emailA);
    assert.equal(store().resendSendCalls[1].idempotencyKey, `access-code/${rowA.id}/w3`);

    // Cas B : Resend a accepté l'e-mail mais la confirmation n'a pas pu être écrite (pending) ; reprise à +24 h.
    resetStore();
    const emailB = "qa+expired24h-pending@sprintmaths.test";
    const sessionB = checkoutSession({
      sessionId: "cs_test_Expired24hPending",
      identity: PREMIERE_TEST,
      email: emailB,
      livemode: false,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => sessionB);
    store().accessCodesUpdateError = { code: "08006", message: "db outage" };
    const b1 = await POST(makeRequest(checkoutEvent(sessionB)));
    assert.equal(b1.status, 503);
    assert.equal(store().emails.length, 1);

    store().accessCodesUpdateError = null;
    nowMs += 24 * 60 * 60 * 1000;
    const b2 = await POST(makeRequest(checkoutEvent(sessionB)));
    assert.equal(b2.status, 200);
    const rowB = store().accessCodes[0];
    assert.equal(rowB.email_delivery_status, "sent");
    assert.equal(store().resendSendCalls.length, 2);
    assert.equal(store().resendSendCalls[1].idempotencyKey, `access-code/${rowB.id}/w1`);
    assert.equal(store().emails.length, 2, "doublon possible mais inoffensif (même code), jamais un code perdu");
    assert.ok(
      logs.every((l) => !l.includes(emailA) && !l.includes(emailB) && !l.includes(rowB.code)),
      "aucune PII ni code d'accès dans les logs",
    );

    // Rejeu ultérieur : plus rien n'est envoyé.
    const b3 = await POST(makeRequest(checkoutEvent(sessionB)));
    assert.deepEqual(await b3.json(), { received: true, duplicate: true });
    assert.equal(store().resendSendCalls.length, 2);
  });
});

test("14. Resend qui lève (réseau/timeout) -> 503, statut failed, retry Stripe réussi avec la même clé, un seul code", async (t) => {
  resetStore();
  await withEnv(TEST_CATALOG_ENV, async () => {
    const logs = [];
    for (const level of ["info", "warn", "error"]) {
      t.mock.method(console, level, (...args) => logs.push(JSON.stringify(args)));
    }
    const email = "qa+throw@sprintmaths.test";
    const session = checkoutSession({
      sessionId: "cs_test_ResendThrows",
      identity: TERMINALE_TEST,
      email,
      livemode: false,
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    // 1) Erreur réseau levée par le SDK.
    store().emailsSendThrow = new Error(`fetch failed for ${email} secret_net_detail`);
    const r1 = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(r1.status, 503);
    assert.equal((await r1.json()).retryable, true);
    const row = store().accessCodes[0];
    assert.equal(store().accessCodes.length, 1);
    assert.equal(row.email_delivery_status, "failed");
    assert.equal(store().emails.length, 0);

    // 2) La panne DB sur le marquage `failed` ne change pas la réponse : reste pending, 503, reprise après le bail.
    // La panne DB survient après la réservation de la tentative, pendant l'appel Resend.
    store().emailsSendThrow = () => {
      store().accessCodesUpdateError = { code: "08006", message: "db outage secret_db_detail" };
      return new Error("ETIMEDOUT");
    };
    const r2 = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(r2.status, 503);
    assert.equal(row.email_delivery_status, "pending", "claim réussi avant la panne ; marquage failed impossible");
    store().accessCodesUpdateError = null;

    // 3) Bail pending expiré (+2 min) et Resend rétabli -> envoi avec la même clé, un seul code.
    store().emailsSendThrow = null;
    const realNow = Date.now;
    t.mock.method(Date, "now", () => realNow() + 2 * 60 * 1000);
    const r3 = await POST(makeRequest(checkoutEvent(session)));
    assert.equal(r3.status, 200);
    assert.equal((await r3.json()).emailSent, true);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(row.email_delivery_status, "sent");
    assert.equal(store().emails.length, 1);
    assert.equal(store().emails[0].idempotencyKey, `access-code/${row.id}`);
    assert.ok(store().emails[0].text.includes(TERMINALE_LABEL));

    assert.ok(
      logs.every(
        (l) =>
          !l.includes(email) &&
          !l.includes(row.code) &&
          !l.includes("secret_net_detail") &&
          !l.includes("secret_db_detail"),
      ),
      "aucune PII, aucun code ni message externe dans les journaux",
    );
  });
});

test("15. unitaire : clé d'idempotence Resend stable par code et par tranche de 24 h, vide refusée", async () => {
  const { buildAccessCodeEmailIdempotencyKey } = await import("@/lib/email/resend");
  assert.equal(buildAccessCodeEmailIdempotencyKey("ac_1"), "access-code/ac_1");
  assert.equal(buildAccessCodeEmailIdempotencyKey(" ac_1 ", 0), "access-code/ac_1");
  assert.equal(buildAccessCodeEmailIdempotencyKey("ac_1", 2), "access-code/ac_1/w2");
  assert.notEqual(
    buildAccessCodeEmailIdempotencyKey("ac_1"),
    buildAccessCodeEmailIdempotencyKey("ac_2"),
    "deux codes (Terminale et Première du même parent) ne partagent jamais de clé",
  );
  assert.throws(() => buildAccessCodeEmailIdempotencyKey("  "));
});
