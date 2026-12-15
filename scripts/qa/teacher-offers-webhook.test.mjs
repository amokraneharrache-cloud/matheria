// Offres avec le professeur (stage Bac blanc, copie corrigée) : webhook Stripe réel,
// signature réelle, Stripe/Supabase/Resend simulés en mémoire (aucun appel réseau réel).
//
//   npm run test:teacher-webhook
import test from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";
import { store } from "./store.mjs";

const SECRET = "whsec_qa_dummy_secret";
const TERMINALE = "pack_revision_express_bac_2027";
const PREMIERE = "pack_premiere_maths_2027";
const STAGE = "stage_bac_blanc_terminale_2027_01";
const COPIE = "copie_corrigee_maths";

const STAGE_LIVE = {
  paymentLinkId: "plink_1UmtH6JEQ8e94pSZU6DHLttK",
  priceId: "price_1UmtF7JEQ8e94pSZcOuR48iq",
  productId: "prod_VoWHP8trjI0P6x",
};
const COPIE_LIVE = {
  paymentLinkId: "plink_1UmtIaJEQ8e94pSZmCxhTGGz",
  priceId: "price_1UmtHrJEQ8e94pSZ6r231KVx",
  productId: "prod_VoWK8xD2j6Ss8g",
};
const TERMINALE_LIVE = {
  paymentLinkId: "plink_1Ul7jGJEQ8e94pSZpbnFfhQI",
  priceId: "price_1Ul7hMJEQ8e94pSZWKaP9YSo",
  productId: "prod_UPl8z5rVXSZCUM",
};
const signer = new Stripe("sk_test_dummy");

const { POST } = await import("@/app/api/stripe/webhook/route");
const { stripe } = await import("@/lib/stripe");

function resetStore() {
  const s = store();
  s.accessCodes.length = 0;
  s.teacherOfferOrders.length = 0;
  s.emails.length = 0;
  s.resendSendCalls.length = 0;
  s.resendIdempotencyCache.clear();
  s.resendAttempts = [];
  s.accessCodesSelectError = null;
  s.accessCodesInsertError = null;
  s.accessCodesUpdateError = null;
  s.teacherOfferOrdersMissingTable = false;
  s.teacherOfferOrdersError = null;
  s.emailsSendError = null;
  s.emailsSendErrorWhen = null;
  s.emailsSendThrow = null;
  s.emailsSendThrowWhen = null;
}

async function withLive(fn) {
  const previous = {
    VERCEL_ENV: process.env.VERCEL_ENV,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  };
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

function stageCheckoutSession(
  sessionId,
  {
    email = "parent.stage@sprintmaths.test",
    studentFirstName = "Léa",
    pi = `pi_${sessionId}`,
    identity = STAGE_LIVE,
    overrides = {},
  } = {},
) {
  return {
    id: sessionId,
    object: "checkout.session",
    livemode: true,
    mode: "payment",
    status: "complete",
    payment_status: "paid",
    customer_details: email ? { email } : null,
    customer_email: null,
    payment_intent: pi,
    amount_total: 5900,
    currency: "eur",
    payment_link: identity.paymentLinkId,
    custom_fields: studentFirstName
      ? [
          {
            key: "prenomdeleleve",
            label: { type: "custom", custom: "Prénom de l'élève" },
            type: "text",
            optional: false,
            text: { value: studentFirstName },
          },
        ]
      : [],
    line_items: {
      has_more: false,
      data: [{ quantity: 1, price: { id: identity.priceId, product: identity.productId } }],
    },
    ...overrides,
  };
}

function copieCheckoutSession(
  sessionId,
  {
    email = "eleve.copie@sprintmaths.test",
    declaredClass = "Première",
    pi = `pi_${sessionId}`,
    identity = COPIE_LIVE,
    overrides = {},
  } = {},
) {
  return {
    id: sessionId,
    object: "checkout.session",
    livemode: true,
    mode: "payment",
    status: "complete",
    payment_status: "paid",
    customer_details: email ? { email } : null,
    customer_email: null,
    payment_intent: pi,
    amount_total: 1900,
    currency: "eur",
    payment_link: identity.paymentLinkId,
    custom_fields: declaredClass
      ? [
          {
            key: "classepremiereouterminale",
            label: { type: "custom", custom: "Classe (Première ou Terminale)" },
            type: "text",
            optional: false,
            text: { value: declaredClass },
          },
        ]
      : [],
    line_items: {
      has_more: false,
      data: [{ quantity: 1, price: { id: identity.priceId, product: identity.productId } }],
    },
    ...overrides,
  };
}

function signedEvent(type, object, { created = Math.floor(Date.now() / 1000) } = {}) {
  const payload = JSON.stringify({
    id: `evt_${type}_${object.id}_${Math.random().toString(36).slice(2, 7)}`,
    type,
    livemode: true,
    created,
    data: { object },
  });
  const header = signer.webhooks.generateTestHeaderString({ payload, secret: SECRET });
  return new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "content-type": "application/json", "stripe-signature": header },
    body: payload,
  });
}

function completedEvent(sessionObj, opts) {
  const object = { ...sessionObj };
  delete object.line_items;
  return signedEvent("checkout.session.completed", object, opts);
}

function internalAlerts() {
  return (store().resendAttempts ?? []).filter((entry) => entry.to === "contact@sprintmaths.com");
}

test("1. paiement stage → 1 code Terminale + 2 e-mails acheteur + 1 alerte interne ; rejeu → rien de plus", async (t) => {
  resetStore();
  await withLive(async () => {
    const session = stageCheckoutSession("cs_live_Stage00001", {
      email: "famille.lea@sprintmaths.test",
      studentFirstName: "Léa",
      pi: "pi_stage_1",
    });
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    const res = await POST(completedEvent(session));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.received, true);
    assert.equal(body.offerId, STAGE);
    assert.equal(body.accessCodeCreated, true);
    assert.equal(body.accessCodeEmailSent, true);
    assert.equal(body.stageConfirmationSent, true);

    // 1 code d'accès Pack Terminale créé et lié au paiement du stage.
    assert.equal(store().accessCodes.length, 1);
    const codeRow = store().accessCodes[0];
    assert.equal(codeRow.offer_id, TERMINALE);
    assert.equal(codeRow.parent_email, "famille.lea@sprintmaths.test");
    assert.equal(codeRow.stripe_session_id, session.id);
    assert.equal(codeRow.stripe_payment_intent_id, "pi_stage_1");
    assert.equal(codeRow.email_delivery_status, "sent");

    // 2 e-mails acheteur : accès Pack Terminale + confirmation stage.
    assert.equal(store().emails.length, 2);
    const accessMail = store().emails.find((m) => m.text.includes(codeRow.code));
    const stageMail = store().emails.find((m) => m.subject.includes("Stage Bac blanc Maths"));
    assert.ok(accessMail, "e-mail du code d'accès Terminale envoyé");
    assert.equal(accessMail.subject, "Votre accès au Pack Révision Express SprintMaths");
    assert.ok(stageMail, "e-mail de confirmation du stage envoyé");
    assert.equal(stageMail.to, "famille.lea@sprintmaths.test");
    assert.equal(stageMail.replyTo, "contact@sprintmaths.com");
    assert.match(stageMail.text, /samedi 2 et dimanche 3 janvier 2027, de 10 h à 12 h/);
    assert.match(
      stageMail.text,
      /le lien de la visio et les consignes vous seront envoyés par e-mail au plus tard le 1er janvier/,
    );
    assert.match(stageMail.text, /ordinateur ou une tablette.*de quoi écrire/);
    assert.match(
      stageMail.text,
      /remboursement intégral sur simple demande à contact@sprintmaths\.com jusqu'au début de la première séance/,
    );
    assert.match(stageMail.text, /contact@sprintmaths\.com/);

    // 1 alerte interne à contact@sprintmaths.com (sans PII dans le sujet).
    const alerts = internalAlerts();
    assert.equal(alerts.length, 1);
    assert.match(alerts[0].subject, /Nouvelle inscription au stage du 2–3 janvier/);
    assert.equal(alerts[0].subject.includes("famille.lea"), false, "pas d'e-mail client dans le sujet");
    assert.equal(alerts[0].subject.includes("Léa"), false, "pas de prénom dans le sujet");
    assert.match(alerts[0].text, /Nouvelle inscription au stage du 2–3 janvier/);
    assert.match(alerts[0].text, /Prénom de l'élève : Léa/);
    assert.match(alerts[0].text, /Acheteur : famille\.lea@sprintmaths\.test/);
    assert.match(alerts[0].text, /Inscrits payés connus : 1 \/ 12/);

    // Rejeu du même événement : 0 second code, 0 second e-mail, 0 seconde alerte, 0 appel Stripe.
    const retrieveCallsBefore = retrieve.mock.callCount();
    const replay = await POST(completedEvent(session));
    assert.equal(replay.status, 200);
    assert.deepEqual(await replay.json(), { received: true, duplicate: true });
    assert.equal(retrieve.mock.callCount(), retrieveCallsBefore);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 2);
    assert.equal(internalAlerts().length, 1);
  });
});

test("2. paiement stage d'un acheteur qui a DÉJÀ un accès Terminale actif → 0 nouveau code, 1 seul e-mail (stage) + 1 alerte", async (t) => {
  resetStore();
  await withLive(async () => {
    store().accessCodes.push({
      id: "ac_existing_term",
      code: "MATH-EXST",
      offer_id: TERMINALE,
      parent_email: "deja.client@sprintmaths.test",
      status: "used",
      source: "stripe",
      stripe_session_id: "cs_live_OldTerminale1",
      stripe_payment_intent_id: "pi_old_term",
      email_delivery_status: "sent",
      email_sent_at: new Date().toISOString(),
    });
    const session = stageCheckoutSession("cs_live_StageExisting1", {
      email: "Deja.Client@sprintmaths.test",
      studentFirstName: "Chloé",
      pi: "pi_stage_existing",
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    const res = await POST(completedEvent(session));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.accessCodeCreated, false);
    assert.equal(body.accessCodeSkippedExisting, true);
    assert.equal(body.stageConfirmationSent, true);

    assert.equal(store().accessCodes.length, 1, "aucun second code Terminale créé");
    assert.equal(store().emails.length, 1, "seul l'e-mail de confirmation du stage est envoyé");
    assert.match(store().emails[0].subject, /Stage Bac blanc Maths/);
    assert.match(store().emails[0].text, /déjà actif/);

    const alerts = internalAlerts();
    assert.equal(alerts.length, 1);
    assert.match(alerts[0].text, /Prénom de l'élève : Chloé/);
    assert.match(alerts[0].text, /déjà actif/);

    // Rejeu : aucun e-mail ni aucune alerte de plus.
    const replay = await POST(completedEvent(session));
    assert.equal(replay.status, 200);
    assert.deepEqual(await replay.json(), { received: true, duplicate: true });
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 1);
    assert.equal(internalAlerts().length, 1);
  });
});

test("3. code Terminale révoqué ou accès Première seul ne bloquent PAS la création du code Terminale du stage", async (t) => {
  resetStore();
  await withLive(async () => {
    store().accessCodes.push(
      {
        id: "ac_revoked_term",
        code: "MATH-REV1",
        offer_id: TERMINALE,
        parent_email: "retour@sprintmaths.test",
        status: "revoked",
        source: "stripe",
        stripe_session_id: "cs_live_RevTerm",
        email_delivery_status: "sent",
        email_sent_at: new Date().toISOString(),
      },
      {
        id: "ac_active_prem",
        code: "MATH-PRM1",
        offer_id: PREMIERE,
        parent_email: "retour@sprintmaths.test",
        status: "used",
        source: "stripe",
        stripe_session_id: "cs_live_ActPrem",
        email_delivery_status: "sent",
        email_sent_at: new Date().toISOString(),
      },
    );
    const session = stageCheckoutSession("cs_live_StageRetour1", {
      email: "retour@sprintmaths.test",
      studentFirstName: "Hugo",
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    const res = await POST(completedEvent(session));
    assert.equal(res.status, 200);
    assert.equal((await res.json()).accessCodeCreated, true);
    assert.equal(store().accessCodes.length, 3);
    assert.equal(store().emails.length, 2);
  });
});

test("4. stage reconnu par produit, par prix ou par lien seul ; contradiction inter-offres → 500 offer_mismatch", async (t) => {
  resetStore();
  await withLive(async () => {
    const byProduct = stageCheckoutSession("cs_live_StageByProd", {
      email: "p1@sprintmaths.test",
      identity: { paymentLinkId: null, priceId: "price_other_stage", productId: STAGE_LIVE.productId },
    });
    const byPrice = stageCheckoutSession("cs_live_StageByPrice", {
      email: "p2@sprintmaths.test",
      identity: { paymentLinkId: "plink_other_stage", priceId: STAGE_LIVE.priceId, productId: "prod_other_stage" },
    });
    const byLink = stageCheckoutSession("cs_live_StageByLink", {
      email: "p3@sprintmaths.test",
      identity: { paymentLinkId: STAGE_LIVE.paymentLinkId, priceId: "price_new_stage", productId: "prod_new_stage" },
    });
    const conflict = stageCheckoutSession("cs_live_StageConflict", {
      email: "p4@sprintmaths.test",
      identity: { paymentLinkId: STAGE_LIVE.paymentLinkId, priceId: TERMINALE_LIVE.priceId, productId: STAGE_LIVE.productId },
    });
    const byId = new Map([byProduct, byPrice, byLink, conflict].map((s) => [s.id, s]));
    t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => byId.get(id));

    for (const s of [byProduct, byPrice, byLink]) {
      const res = await POST(completedEvent(s));
      assert.equal(res.status, 200, s.id);
      assert.equal((await res.json()).offerId, STAGE, s.id);
    }
    assert.equal(store().teacherOfferOrders.length, 3);
    assert.match(internalAlerts()[2].text, /Inscrits payés connus : 3 \/ 12/);

    const bad = await POST(completedEvent(conflict));
    assert.equal(bad.status, 500);
    assert.equal((await bad.json()).reason, "offer_mismatch");
  });
});

test("5. échec partiel sur l'e-mail de confirmation du stage → 503 puis reprise sans doubler code ni alerte", async (t) => {
  resetStore();
  await withLive(async () => {
    const session = stageCheckoutSession("cs_live_StageRetry1", {
      email: "retry.stage@sprintmaths.test",
      studentFirstName: "Inès",
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    // Fait échouer UNIQUEMENT l'e-mail de confirmation stage au 1er essai.
    store().emailsSendError = { name: "application_error", statusCode: 500, message: "transient" };
    store().emailsSendErrorWhen = (payload) =>
      payload.to === "retry.stage@sprintmaths.test" && payload.subject.includes("Stage Bac blanc Maths");

    const first = await POST(completedEvent(session));
    assert.equal(first.status, 503);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].email_delivery_status, "sent");
    assert.equal(store().emails.length, 1, "seul l'e-mail du code Terminale est parti");
    const regAlertsAfterFirst = internalAlerts().filter((a) =>
      a.subject.includes("Nouvelle inscription au stage"),
    );
    assert.equal(regAlertsAfterFirst.length, 1);

    // Reprise : l'e-mail stage part, aucun doublon de code, d'e-mail code ni d'alerte inscription.
    store().emailsSendError = null;
    store().emailsSendErrorWhen = null;
    const retry = await POST(completedEvent(session));
    assert.equal(retry.status, 200);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 2);
    const regAlertsAfterRetry = internalAlerts().filter((a) =>
      a.subject.includes("Nouvelle inscription au stage"),
    );
    assert.equal(regAlertsAfterRetry.length, 1);
  });
});

test("6. mode dégradé avant migration teacher_offer_orders (42P01) : fonctionne, omet le compteur, rejeu protégé", async (t) => {
  resetStore();
  await withLive(async () => {
    store().teacherOfferOrdersMissingTable = true;
    const session = stageCheckoutSession("cs_live_StageNoTable1", {
      email: "notable@sprintmaths.test",
      studentFirstName: "Lucas",
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    const res = await POST(completedEvent(session));
    assert.equal(res.status, 200);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 2);
    const alerts = internalAlerts();
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].text.includes("Inscrits payés connus"), false, "compteur omis sans table");

    const replay = await POST(completedEvent(session));
    assert.equal(replay.status, 200);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().emails.length, 2);
    assert.equal(internalAlerts().length, 1);
  });
});

test("7. paiement copie → 0 code d'accès + 1 e-mail acheteur (Reply-To contact@) + 1 alerte interne ; rejeu → rien de plus", async (t) => {
  resetStore();
  await withLive(async () => {
    const fixedCreated = Math.floor(Date.parse("2026-12-15T15:30:00.000Z") / 1000);
    const session = copieCheckoutSession("cs_live_Copie00001", {
      email: "eleve.premiere@sprintmaths.test",
      declaredClass: "Première",
      pi: "pi_copie_1",
    });
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    const res = await POST(completedEvent(session, { created: fixedCreated }));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.received, true);
    assert.equal(body.offerId, COPIE);
    assert.equal(body.accessCodeCreated, false);
    assert.equal(body.copieConfirmationSent, true);

    // AUCUN code d'accès créé.
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().teacherOfferOrders.length, 1);
    assert.equal(store().teacherOfferOrders[0].offer_id, COPIE);
    assert.equal(store().teacherOfferOrders[0].custom_field_value, "Première");

    // 1 seul e-mail acheteur, avec texte exact et Reply-To: contact@sprintmaths.com.
    assert.equal(store().emails.length, 1);
    const mail = store().emails[0];
    assert.equal(mail.to, "eleve.premiere@sprintmaths.test");
    assert.equal(mail.replyTo, "contact@sprintmaths.com");
    assert.ok(
      mail.text.includes(
        "Merci ! Envoie maintenant ta copie (photo ou PDF, 8 pages au plus) et son énoncé en répondant à cet e-mail ou à contact@sprintmaths.com. Tu recevras ta copie corrigée sous 3 jours ouvrés.",
      ),
      "texte exact attendu dans l'e-mail copie",
    );

    // 1 alerte interne « Nouvelle copie à corriger » sans PII dans le sujet.
    const alerts = internalAlerts();
    assert.equal(alerts.length, 1);
    assert.match(alerts[0].subject, /Nouvelle copie à corriger/);
    assert.equal(alerts[0].subject.includes("eleve.premiere"), false);
    assert.match(alerts[0].text, /Nouvelle copie à corriger/);
    assert.match(alerts[0].text, /Classe déclarée : Première/);
    assert.match(alerts[0].text, /Acheteur : eleve\.premiere@sprintmaths\.test/);
    assert.match(alerts[0].text, /Heure : 2026-12-15T15:30:00\.000Z/);

    // Rejeu : 0 code, 0 nouvel e-mail, 0 nouvelle alerte, 0 appel Stripe.
    const callsBefore = retrieve.mock.callCount();
    const replay = await POST(completedEvent(session, { created: fixedCreated }));
    assert.equal(replay.status, 200);
    assert.deepEqual(await replay.json(), { received: true, duplicate: true });
    assert.equal(retrieve.mock.callCount(), callsBefore);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 1);
    assert.equal(internalAlerts().length, 1);
  });
});

test("8. copie reconnue par produit, prix ou lien seul ; contradiction avec stage → 500 ; échec partiel → reprise idempotente", async (t) => {
  resetStore();
  await withLive(async () => {
    const byProd = copieCheckoutSession("cs_live_CopieByProd", {
      email: "c1@sprintmaths.test",
      declaredClass: "Terminale",
      identity: { paymentLinkId: null, priceId: "price_other_copie", productId: COPIE_LIVE.productId },
    });
    const byPrice = copieCheckoutSession("cs_live_CopieByPrice", {
      email: "c2@sprintmaths.test",
      declaredClass: "Première",
      identity: { paymentLinkId: "plink_other_copie", priceId: COPIE_LIVE.priceId, productId: "prod_other_copie" },
    });
    const conflict = copieCheckoutSession("cs_live_CopieConflict", {
      email: "c3@sprintmaths.test",
      identity: { paymentLinkId: COPIE_LIVE.paymentLinkId, priceId: STAGE_LIVE.priceId, productId: COPIE_LIVE.productId },
    });
    const byId = new Map([byProd, byPrice, conflict].map((s) => [s.id, s]));
    t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => byId.get(id));

    for (const s of [byProd, byPrice]) {
      const res = await POST(completedEvent(s));
      assert.equal(res.status, 200, s.id);
      assert.equal((await res.json()).offerId, COPIE, s.id);
    }
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 2);

    const bad = await POST(completedEvent(conflict));
    assert.equal(bad.status, 500);
    assert.equal((await bad.json()).reason, "offer_mismatch");

    // Reprise après échec transitoire de l'e-mail copie : pas de double alerte « Nouvelle copie à corriger ».
    const retrySession = copieCheckoutSession("cs_live_CopieRetry1", {
      email: "retry.copie@sprintmaths.test",
      declaredClass: "Terminale",
    });
    byId.set(retrySession.id, retrySession);
    store().emailsSendError = { name: "application_error", statusCode: 500, message: "transient" };
    store().emailsSendErrorWhen = (payload) => payload.to === "retry.copie@sprintmaths.test";

    const failRes = await POST(completedEvent(retrySession));
    assert.equal(failRes.status, 503);
    assert.equal(store().accessCodes.length, 0);

    store().emailsSendError = null;
    store().emailsSendErrorWhen = null;
    const okRes = await POST(completedEvent(retrySession));
    assert.equal(okRes.status, 200);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(
      store().emails.filter((m) => m.to === "retry.copie@sprintmaths.test").length,
      1,
    );
    assert.equal(
      internalAlerts().filter(
        (a) => a.subject.includes("Nouvelle copie à corriger") && a.text.includes("retry.copie@sprintmaths.test"),
      ).length,
      1,
    );
  });
});

test("9. copie avant migration teacher_offer_orders (42P01) : 0 code, clé d'idempotence Resend évite tout double envoi", async (t) => {
  resetStore();
  await withLive(async () => {
    store().teacherOfferOrdersMissingTable = true;
    const fixedCreated = Math.floor(Date.parse("2026-12-15T16:00:00.000Z") / 1000);
    const session = copieCheckoutSession("cs_live_CopieNoTable1", {
      email: "notable.copie@sprintmaths.test",
      declaredClass: "Terminale",
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    const r1 = await POST(completedEvent(session, { created: fixedCreated }));
    assert.equal(r1.status, 200);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 1);

    const r2 = await POST(completedEvent(session, { created: fixedCreated }));
    assert.equal(r2.status, 200);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().emails.length, 1, "dédupliqué par la clé d'idempotence Resend");
    assert.equal(store().resendSendCalls.at(-1)?.deduplicated, true);
  });
});
