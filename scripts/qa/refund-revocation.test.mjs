// Remboursement Stripe → révocation du droit d'accès (webhook réel, signature réelle, Stripe/Supabase/Resend simulés).
//
//   node --import ./scripts/qa/register.mjs ./scripts/qa/refund-revocation.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";
import { store } from "./store.mjs";

const SECRET = "whsec_qa_dummy_secret";
const TERMINALE = "pack_revision_express_bac_2027";
const PREMIERE = "pack_premiere_maths_2027";
const IDENTITY = {
  [TERMINALE]: { paymentLinkId: "plink_1Ul7jGJEQ8e94pSZpbnFfhQI", priceId: "price_1Ul7hMJEQ8e94pSZWKaP9YSo", productId: "prod_UPl8z5rVXSZCUM" },
  [PREMIERE]: { paymentLinkId: "plink_1Um7DnJEQ8e94pSZieVpfgdd", priceId: "price_1Um7CJJEQ8e94pSZb3Hrk5Eh", productId: "prod_Vnid94KT4TzPfb" },
};
const signer = new Stripe("sk_test_dummy");

const { POST } = await import("@/app/api/stripe/webhook/route");
const { stripe } = await import("@/lib/stripe");
const accessCodes = await import("@/lib/accessCodes");
const recovery = await import("@/lib/purchaseRecovery");
const admin = await import("@/actions/adminCodes");

function resetStore() {
  const s = store();
  s.accessCodes.length = 0;
  s.emails.length = 0;
  s.resendSendCalls.length = 0;
  s.resendIdempotencyCache.clear();
  s.resendAttempts = [];
  s.accessCodesSelectError = null;
  s.accessCodesInsertError = null;
  s.accessCodesUpdateError = null;
  s.emailsSendError = null;
  s.emailsSendErrorWhen = null;
  s.emailsSendThrow = null;
}

async function withLive(fn) {
  const previous = { VERCEL_ENV: process.env.VERCEL_ENV, STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY };
  process.env.VERCEL_ENV = "production";
  process.env.STRIPE_SECRET_KEY = "sk_live_qa_dummy";
  try {
    return await fn();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

function checkout(sessionId, offerId, { pi, email = "acheteur.qa@sprintmaths.test", overrides = {} } = {}) {
  const id = IDENTITY[offerId];
  return {
    id: sessionId,
    object: "checkout.session",
    livemode: true,
    mode: "payment",
    status: "complete",
    payment_status: "paid",
    customer_details: { email },
    customer_email: null,
    payment_intent: pi,
    amount_total: 1900,
    currency: "eur",
    payment_link: id.paymentLinkId,
    line_items: { has_more: false, data: [{ quantity: 1, price: { id: id.priceId, product: id.productId } }] },
    ...overrides,
  };
}

function charge(chargeId, pi, { amount = 1900, refunded = 1900, livemode = true } = {}) {
  return {
    id: chargeId,
    object: "charge",
    livemode,
    amount,
    amount_refunded: refunded,
    refunded: refunded >= amount,
    payment_intent: pi,
  };
}

function signedEvent(type, object, { livemode = true, tamper = false } = {}) {
  const payload = JSON.stringify({
    id: `evt_${type}_${object.id}_${Math.random().toString(36).slice(2, 7)}`,
    type,
    livemode,
    created: Math.floor(Date.now() / 1000),
    data: { object },
  });
  let header = signer.webhooks.generateTestHeaderString({ payload, secret: SECRET });
  if (tamper) header = header.replace(/v1=[a-f0-9]+/, "v1=deadbeefdeadbeefdeadbeef");
  return new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "content-type": "application/json", "stripe-signature": header },
    body: payload,
  });
}

function completedEvent(sessionObj) {
  const object = { ...sessionObj };
  delete object.line_items;
  return signedEvent("checkout.session.completed", object);
}

// Comme l'API Stripe réelle : `line_items` ne s'étend pas sur `list` (HTTP 400), et une liste n'en porte pas.
function refuseRealApiListExpand(params) {
  if ((params?.expand ?? []).some((path) => /line_items/.test(path))) {
    throw new Error("This property cannot be expanded (data.line_items).");
  }
}
function withoutLineItems(session) {
  const rest = { ...session };
  delete rest.line_items;
  return rest;
}

// Stripe simulé : charges, intentions de paiement, sessions (retrieve + list).
function mockStripe(t, { charges = [], sessions = [] } = {}) {
  const chargeById = new Map(charges.map((entry) => [entry.id, entry]));
  const calls = { charges: 0, list: 0 };
  t.mock.method(stripe.charges, "retrieve", async (id) => {
    calls.charges += 1;
    if (!chargeById.has(id)) throw new Error("resource_missing");
    return chargeById.get(id);
  });
  t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => {
    const found = sessions.find((entry) => entry.id === id);
    if (!found) throw new Error("resource_missing");
    return found;
  });
  const list = t.mock.method(stripe.checkout.sessions, "list", async (params) => {
    calls.list += 1;
    refuseRealApiListExpand(params);
    return { data: sessions.filter((entry) => entry.payment_intent === params.payment_intent).slice(0, 1).map(withoutLineItems) };
  });
  return { calls, list, chargeById };
}

async function buy(sessionObj) {
  const response = await POST(completedEvent(sessionObj));
  assert.equal(response.status, 200);
}

test("1. remboursement intégral (charge.refunded) d'un code ACTIVÉ → révoqué, pour les deux packs ; rejeu idempotent", async (t) => {
  resetStore();
  await withLive(async () => {
    const terminale = checkout("cs_live_RefundT00001", TERMINALE, { pi: "pi_T1" });
    const premiere = checkout("cs_live_RefundP00001", PREMIERE, { pi: "pi_P1", email: "autre.qa@sprintmaths.test" });
    mockStripe(t, {
      charges: [charge("ch_T1", "pi_T1"), charge("ch_P1", "pi_P1")],
      sessions: [terminale, premiere],
    });
    await buy(terminale);
    await buy(premiere);
    for (const row of store().accessCodes) row.status = "used"; // espaces élèves créés
    assert.deepEqual(store().accessCodes.map((row) => row.status), ["used", "used"]);

    for (const [chargeId, pi] of [["ch_T1", "pi_T1"], ["ch_P1", "pi_P1"]]) {
      const response = await POST(signedEvent("charge.refunded", charge(chargeId, pi)));
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { received: true, revoked: true, duplicate: false });
    }
    assert.deepEqual(store().accessCodes.map((row) => row.status), ["revoked", "revoked"]);

    const replay = await POST(signedEvent("charge.refunded", charge("ch_T1", "pi_T1")));
    assert.deepEqual(await replay.json(), { received: true, revoked: true, duplicate: true });
    assert.equal(store().accessCodes.length, 2, "aucun code créé par le rejeu");
  });
});

test("2. refund.created / refund.updated / charge.refund.updated : même résultat, le montant est relu côté Stripe", async (t) => {
  resetStore();
  await withLive(async () => {
    const session = checkout("cs_live_RefundEvt0001", PREMIERE, { pi: "pi_E1" });
    mockStripe(t, { charges: [charge("ch_E1", "pi_E1")], sessions: [session] });
    await buy(session);
    store().accessCodes[0].status = "used";

    const refund = { id: "re_E1", object: "refund", status: "succeeded", amount: 1900, charge: "ch_E1", payment_intent: "pi_E1" };
    const response = await POST(signedEvent("refund.created", refund));
    assert.equal(response.status, 200);
    assert.equal(store().accessCodes[0].status, "revoked");

    for (const type of ["refund.updated", "charge.refund.updated"]) {
      const again = await POST(signedEvent(type, refund));
      assert.deepEqual(await again.json(), { received: true, revoked: true, duplicate: true }, type);
    }
  });
});

test("3. remboursement PARTIEL, remboursement échoué, ou événement d'un autre mode → rien n'est révoqué", async (t) => {
  resetStore();
  await withLive(async () => {
    const session = checkout("cs_live_Partial00001", TERMINALE, { pi: "pi_PT1" });
    mockStripe(t, {
      charges: [charge("ch_PT1", "pi_PT1", { refunded: 500 }), charge("ch_TEST", "pi_PT1", { livemode: false })],
      sessions: [session],
    });
    await buy(session);
    store().accessCodes[0].status = "used";

    const partial = await POST(signedEvent("charge.refunded", charge("ch_PT1", "pi_PT1", { refunded: 500 })));
    assert.deepEqual(await partial.json(), { received: true, ignored: true, reason: "partial_refund" });

    const partialRefund = await POST(signedEvent("refund.created", { id: "re_PT1", status: "succeeded", amount: 500, charge: "ch_PT1", payment_intent: "pi_PT1" }));
    assert.equal((await partialRefund.json()).reason, "partial_refund");

    const failed = await POST(signedEvent("refund.updated", { id: "re_F", status: "failed", amount: 1900, charge: "ch_PT1", payment_intent: "pi_PT1" }));
    assert.equal((await failed.json()).reason, "refund_not_effective");

    const testMode = await POST(signedEvent("charge.refunded", charge("ch_TEST", "pi_PT1", { livemode: false }), { livemode: false }));
    assert.equal((await testMode.json()).reason, "wrong_mode");

    assert.equal(store().accessCodes[0].status, "used");
  });
});

test("4. remboursement AVANT la création du code → pierre tombale révoquée ; le webhook d'achat suivant n'envoie rien ni n'ouvre d'accès", async (t) => {
  resetStore();
  await withLive(async () => {
    const session = checkout("cs_live_RefundFirst001", PREMIERE, { pi: "pi_FIRST1" });
    const { list } = mockStripe(t, { charges: [charge("ch_FIRST1", "pi_FIRST1")], sessions: [session] });

    const refundResponse = await POST(signedEvent("charge.refunded", charge("ch_FIRST1", "pi_FIRST1")));
    assert.deepEqual(await refundResponse.json(), { received: true, revoked: true, duplicate: false });
    assert.equal(list.mock.calls.length, 1);
    assert.equal(store().accessCodes.length, 1);
    const tombstone = store().accessCodes[0];
    assert.equal(tombstone.status, "revoked");
    assert.equal(tombstone.offer_id, PREMIERE);
    assert.equal(tombstone.stripe_session_id, session.id);
    assert.equal(tombstone.stripe_payment_intent_id, "pi_FIRST1");

    const purchase = await POST(completedEvent(session));
    assert.equal(purchase.status, 200);
    assert.deepEqual(await purchase.json(), { received: true, ignored: true, reason: "access_revoked" });
    assert.equal(store().accessCodes.length, 1, "aucun second code");
    assert.equal(store().emails.length, 0, "aucun e-mail d'accès pour un achat déjà remboursé");

    assert.deepEqual(await recovery.recoverPurchase(session.id), { status: "unverified" }, "/merci n'affiche pas le code d'un achat remboursé");
    assert.deepEqual(await recovery.resendPurchaseEmail(session.id), { status: "unverified" });
  });
});

test("5. course : le code est créé entre la recherche et la pierre tombale → le code créé est révoqué", async (t) => {
  resetStore();
  await withLive(async () => {
    const session = checkout("cs_live_RefundRace0001", TERMINALE, { pi: "pi_RACE1" });
    mockStripe(t, { charges: [charge("ch_RACE1", "pi_RACE1")], sessions: [session] });
    // La liste des sessions est lue APRÈS la recherche par paiement : on y insère le code d'achat.
    t.mock.method(stripe.checkout.sessions, "list", async (params) => {
      refuseRealApiListExpand(params);
      await accessCodes.createAccessCodeForEmail({
        parentEmail: "acheteur.qa@sprintmaths.test",
        source: "stripe",
        offerId: TERMINALE,
        stripeSessionId: session.id,
        stripePaymentIntentId: "pi_RACE1",
        emailDeliveryStatus: "pending",
      });
      return { data: [withoutLineItems(session)] };
    });
    const response = await POST(signedEvent("charge.refunded", charge("ch_RACE1", "pi_RACE1")));
    assert.equal(response.status, 200);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].status, "revoked");
  });
});

test("6. paiement d'un article inconnu ou sans session : ignoré, aucune pierre tombale ; signature falsifiée : 400", async (t) => {
  resetStore();
  await withLive(async () => {
    const other = checkout("cs_live_Foreign00001", TERMINALE, { pi: "pi_OTHER", overrides: { line_items: { has_more: false, data: [{ quantity: 1, price: { id: "price_x", product: "prod_x" } }] }, payment_link: "plink_x" } });
    mockStripe(t, { charges: [charge("ch_OTHER", "pi_OTHER"), charge("ch_NOSESSION", "pi_NOSESSION")], sessions: [other] });
    const foreign = await POST(signedEvent("charge.refunded", charge("ch_OTHER", "pi_OTHER")));
    assert.equal((await foreign.json()).reason, "not_a_known_offer");
    const orphan = await POST(signedEvent("charge.refunded", charge("ch_NOSESSION", "pi_NOSESSION")));
    assert.equal((await orphan.json()).reason, "no_checkout_session");
    assert.equal(store().accessCodes.length, 0);

    const forged = await POST(signedEvent("charge.refunded", charge("ch_OTHER", "pi_OTHER"), { tamper: true }));
    assert.equal(forged.status, 400);
  });
});

test("6b. remboursement d'une autre activité du compte (liste sans expansion) : acquitté 200, rien créé ni révoqué ; l'API refusant `expand` sur list n'est jamais appelée avec", async (t) => {
  resetStore();
  await withLive(async () => {
    const known = checkout("cs_live_Known0000001", TERMINALE, { pi: "pi_KNOWN" });
    const foreign = checkout("cs_live_Foreign00002", TERMINALE, { pi: "pi_FOREIGN2", overrides: { line_items: { has_more: false, data: [{ quantity: 1, price: { id: "price_other", product: "prod_other" } }] }, payment_link: "plink_other" } });
    const { list } = mockStripe(t, { charges: [charge("ch_FOREIGN2", "pi_FOREIGN2"), charge("ch_KNOWN", "pi_KNOWN")], sessions: [known, foreign] });
    store().accessCodes.push({ id: "ac_known", code: "MATH-KNWN", status: "used", source: "stripe", offer_id: TERMINALE, stripe_payment_intent_id: "pi_KNOWN", stripe_session_id: known.id, email_delivery_status: null });

    const response = await POST(signedEvent("charge.refunded", charge("ch_FOREIGN2", "pi_FOREIGN2")));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { received: true, ignored: true, reason: "not_a_known_offer" });
    assert.equal(list.mock.calls.length, 1);
    assert.equal(list.mock.calls[0].arguments[0].expand, undefined, "list sans expand");
    assert.equal(store().accessCodes.length, 1, "aucune pierre tombale");
    assert.equal(store().accessCodes[0].status, "used", "le code d'une autre vente n'est pas touché");

    // Remboursement d'une offre connue arrivé avant le code : la pierre tombale se pose bien avec l'API réaliste.
    const first = checkout("cs_live_KnownFirst001", PREMIERE, { pi: "pi_KFIRST" });
    mockStripe(t, { charges: [charge("ch_KFIRST", "pi_KFIRST")], sessions: [first] });
    const tomb = await POST(signedEvent("charge.refunded", charge("ch_KFIRST", "pi_KFIRST")));
    assert.equal(tomb.status, 200);
    assert.equal(store().accessCodes.find((row) => row.stripe_session_id === first.id)?.status, "revoked");
  });
});

test("7. API Stripe ou base indisponible pendant un remboursement → 500 (Stripe réessaie), puis révocation au rejeu", async (t) => {
  resetStore();
  await withLive(async () => {
    const session = checkout("cs_live_RefundRetry001", TERMINALE, { pi: "pi_RETRY1" });
    mockStripe(t, { charges: [charge("ch_RETRY1", "pi_RETRY1")], sessions: [session] });
    await buy(session);
    store().accessCodes[0].status = "used";

    store().accessCodesUpdateError = { code: "XX000", message: "db down" };
    const failed = await POST(signedEvent("charge.refunded", charge("ch_RETRY1", "pi_RETRY1")));
    assert.equal(failed.status, 500);
    assert.equal(store().accessCodes[0].status, "used");
    store().accessCodesUpdateError = null;
    const retried = await POST(signedEvent("charge.refunded", charge("ch_RETRY1", "pi_RETRY1")));
    assert.equal(retried.status, 200);
    assert.equal(store().accessCodes[0].status, "revoked");

    stripe.charges.retrieve.mock.restore();
    t.mock.method(stripe.charges, "retrieve", async () => {
      throw new Error("stripe down");
    });
    const apiDown = await POST(signedEvent("charge.refunded", charge("ch_RETRY1", "pi_RETRY1")));
    assert.equal(apiDown.status, 500);
  });
});

test("8. code révoqué à la main puis rejeu du webhook d'achat : aucun e-mail d'accès", async (t) => {
  resetStore();
  await withLive(async () => {
    const session = checkout("cs_live_ManualRevoke01", TERMINALE, { pi: "pi_MAN1" });
    mockStripe(t, { sessions: [session] });
    store().emailsSendError = { name: "application_error", statusCode: 500, message: "down" };
    store().emailsSendErrorWhen = (payload) => payload.to !== "contact@sprintmaths.com";
    assert.equal((await POST(completedEvent(session))).status, 503);
    store().accessCodes[0].status = "revoked";
    store().emailsSendError = null;
    const replay = await POST(completedEvent(session));
    assert.deepEqual(await replay.json(), { received: true, ignored: true, reason: "access_revoked" });
    assert.equal(store().emails.filter((mail) => mail.to === "acheteur.qa@sprintmaths.test").length, 0);
  });
});

test("9. commande d'administration : révoque un code déjà ACTIVÉ ; idempotente ; mot de passe exigé", async () => {
  resetStore();
  const previous = process.env.SPRINTMATHS_ADMIN_PASSWORD;
  process.env.SPRINTMATHS_ADMIN_PASSWORD = "mot-de-passe-qa";
  try {
    store().accessCodes.push(
      { id: "ac_used", code: "MATH-USED", status: "used", source: "stripe", offer_id: TERMINALE, email_delivery_status: null },
      { id: "ac_unused", code: "MATH-NEW1", status: "unused", source: "manual", offer_id: null, email_delivery_status: null },
    );
    assert.equal((await admin.revokeAccessCode({ adminPassword: "mauvais", code: "MATH-USED" })).success, false);
    assert.equal(store().accessCodes[0].status, "used");

    assert.deepEqual(await admin.revokeAccessCode({ adminPassword: "mot-de-passe-qa", code: " math-used " }), { success: true });
    assert.equal(store().accessCodes[0].status, "revoked");
    assert.deepEqual(await admin.revokeAccessCode({ adminPassword: "mot-de-passe-qa", code: "MATH-USED" }), { success: true });
    assert.deepEqual(await admin.revokeAccessCode({ adminPassword: "mot-de-passe-qa", code: "MATH-NEW1" }), { success: true });
    assert.equal(store().accessCodes[1].status, "revoked");
    assert.equal((await admin.revokeAccessCode({ adminPassword: "mot-de-passe-qa", code: "MATH-NOPE" })).success, false);
  } finally {
    if (previous === undefined) delete process.env.SPRINTMATHS_ADMIN_PASSWORD;
    else process.env.SPRINTMATHS_ADMIN_PASSWORD = previous;
  }
});
