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
const { GET: cronStageCloture } = await import("@/app/api/cron/stage-cloture/route");
const { STAGE_REGISTRATION_DEADLINE } = await import("@/lib/teacherOffers");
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
    assert.doesNotMatch(stageMail.text, /dans un second e-mail/);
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

function chargeObj(chargeId, pi, { amount = 5900, refunded = amount, livemode = true } = {}) {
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

function mockRefundStripe(t, { charges = [], sessions = [] } = {}) {
  const chargeById = new Map(charges.map((c) => [c.id, c]));
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  t.mock.method(stripe.charges, "retrieve", async (id) => {
    if (!chargeById.has(id)) throw new Error("resource_missing");
    return chargeById.get(id);
  });
  t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => {
    if (!sessionById.has(id)) throw new Error("resource_missing");
    return sessionById.get(id);
  });
  t.mock.method(stripe.checkout.sessions, "list", async (params) => {
    if ((params?.expand ?? []).some((p) => /line_items/.test(p))) {
      throw new Error("This property cannot be expanded (data.line_items).");
    }
    const found = sessions
      .filter((s) => s.payment_intent === params.payment_intent)
      .slice(0, 1)
      .map((s) => {
        const copy = { ...s };
        delete copy.line_items;
        return copy;
      });
    return { data: found };
  });
}

test("10. remboursement intégral du stage → révoque le code Terminale créé par ce paiement et met à jour le statut", async (t) => {
  resetStore();
  await withLive(async () => {
    const stageSession = stageCheckoutSession("cs_live_StageRefund1", {
      email: "remb.stage@sprintmaths.test",
      studentFirstName: "Emma",
      pi: "pi_stage_refund_1",
    });
    mockRefundStripe(t, {
      charges: [chargeObj("ch_stage_ref_1", "pi_stage_refund_1", { amount: 5900 })],
      sessions: [stageSession],
    });

    assert.equal((await POST(completedEvent(stageSession))).status, 200);
    assert.equal(store().accessCodes.length, 1);
    store().accessCodes[0].status = "used";
    assert.equal(store().teacherOfferOrders[0].status, "paid");

    // Remboursement intégral : révoque le code Terminale et marque la commande stage remboursée.
    const refRes = await POST(
      signedEvent("charge.refunded", chargeObj("ch_stage_ref_1", "pi_stage_refund_1", { amount: 5900 })),
    );
    assert.equal(refRes.status, 200);
    assert.deepEqual(await refRes.json(), { received: true, revoked: true, duplicate: false });
    assert.equal(store().accessCodes[0].status, "revoked");
    assert.equal(store().teacherOfferOrders[0].status, "refunded");

    // Rejeu par refund.updated : idempotent.
    const replay = await POST(
      signedEvent("refund.updated", {
        id: "re_stage_1",
        object: "refund",
        status: "succeeded",
        amount: 5900,
        charge: "ch_stage_ref_1",
        payment_intent: "pi_stage_refund_1",
      }),
    );
    assert.equal(replay.status, 200);
    assert.deepEqual(await replay.json(), { received: true, revoked: true, duplicate: true });
  });
});

test("11. remboursement stage quand l'acheteur avait DÉJÀ un pack Terminale antérieur → ne révoque PAS le pack antérieur", async (t) => {
  resetStore();
  await withLive(async () => {
    store().accessCodes.push({
      id: "ac_prior_pack",
      code: "MATH-PRIO",
      offer_id: TERMINALE,
      parent_email: "pack.puis.stage@sprintmaths.test",
      status: "used",
      source: "stripe",
      stripe_session_id: "cs_live_PriorPack1",
      stripe_payment_intent_id: "pi_prior_pack",
      email_delivery_status: "sent",
      email_sent_at: new Date().toISOString(),
    });
    const stageSession = stageCheckoutSession("cs_live_StageAfterPack1", {
      email: "pack.puis.stage@sprintmaths.test",
      studentFirstName: "Noah",
      pi: "pi_stage_after_pack",
    });
    mockRefundStripe(t, {
      charges: [chargeObj("ch_stage_after", "pi_stage_after_pack", { amount: 5900 })],
      sessions: [stageSession],
    });

    assert.equal((await POST(completedEvent(stageSession))).status, 200);
    assert.equal(store().accessCodes.length, 1);

    const refRes = await POST(
      signedEvent("charge.refunded", chargeObj("ch_stage_after", "pi_stage_after_pack", { amount: 5900 })),
    );
    assert.equal(refRes.status, 200);
    assert.deepEqual(await refRes.json(), {
      received: true,
      refunded: true,
      offerId: STAGE,
      revoked: false,
      duplicate: false,
    });
    assert.equal(store().accessCodes[0].status, "used", "le pack Terminale acheté séparément reste actif");
    assert.equal(store().teacherOfferOrders[0].status, "refunded");
  });
});

test("12. remboursement stage AVANT checkout → pierre tombale révoquée, le checkout tardif n'envoie rien", async (t) => {
  resetStore();
  await withLive(async () => {
    const stageSession = stageCheckoutSession("cs_live_StageRefFirst", {
      email: "early.ref@sprintmaths.test",
      studentFirstName: "Sami",
      pi: "pi_stage_early_ref",
    });
    mockRefundStripe(t, {
      charges: [chargeObj("ch_stage_early", "pi_stage_early_ref", { amount: 5900 })],
      sessions: [stageSession],
    });

    const refRes = await POST(
      signedEvent("charge.refunded", chargeObj("ch_stage_early", "pi_stage_early_ref", { amount: 5900 })),
    );
    assert.equal(refRes.status, 200);
    assert.equal(store().accessCodes[0].status, "revoked");
    assert.equal(store().accessCodes[0].offer_id, TERMINALE);
    assert.equal(store().teacherOfferOrders[0].status, "refunded");

    const lateCheckout = await POST(completedEvent(stageSession));
    assert.equal(lateCheckout.status, 200);
    assert.deepEqual(await lateCheckout.json(), {
      received: true,
      ignored: true,
      reason: "order_refunded",
    });
    assert.equal(store().emails.length, 0);
    assert.equal(internalAlerts().length, 0);
  });
});

test("13. remboursement de la copie → aucune révocation, alerte interne « Copie remboursée », rejeu idempotent", async (t) => {
  resetStore();
  await withLive(async () => {
    // Un code Terminale appartenant au même élève ne doit jamais être touché par le remboursement d'une copie.
    store().accessCodes.push({
      id: "ac_unrelated_pack",
      code: "MATH-KEEP",
      offer_id: TERMINALE,
      parent_email: "copie.remb@sprintmaths.test",
      status: "used",
      source: "stripe",
      stripe_session_id: "cs_live_UnrelatedPack",
      stripe_payment_intent_id: "pi_unrelated_pack",
      email_delivery_status: "sent",
      email_sent_at: new Date().toISOString(),
    });
    const copieSession = copieCheckoutSession("cs_live_CopieRefund1", {
      email: "copie.remb@sprintmaths.test",
      declaredClass: "Terminale",
      pi: "pi_copie_refund_1",
    });
    mockRefundStripe(t, {
      charges: [chargeObj("ch_copie_ref_1", "pi_copie_refund_1", { amount: 1900 })],
      sessions: [copieSession],
    });

    assert.equal((await POST(completedEvent(copieSession))).status, 200);
    assert.equal(store().accessCodes.length, 1);

    const fixedCreated = Math.floor(Date.parse("2026-12-15T17:00:00.000Z") / 1000);
    const refRes = await POST(
      signedEvent(
        "charge.refunded",
        chargeObj("ch_copie_ref_1", "pi_copie_refund_1", { amount: 1900 }),
        { created: fixedCreated },
      ),
    );
    assert.equal(refRes.status, 200);
    assert.deepEqual(await refRes.json(), {
      received: true,
      refunded: true,
      offerId: COPIE,
      revoked: false,
      duplicate: false,
    });
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].status, "used", "aucune révocation de code");
    assert.equal(store().teacherOfferOrders[0].status, "refunded");

    const refundAlerts = internalAlerts().filter((a) => a.subject.includes("Copie remboursée"));
    assert.equal(refundAlerts.length, 1);
    assert.equal(refundAlerts[0].subject.includes("copie.remb"), false, "pas de PII dans le sujet");
    assert.match(refundAlerts[0].text, /Copie remboursée/);
    assert.match(refundAlerts[0].text, /Classe déclarée : Terminale/);
    assert.match(refundAlerts[0].text, /Acheteur : copie\.remb@sprintmaths\.test/);
    assert.match(refundAlerts[0].text, /pi_copie_refund_1/);

    // Rejeu via refund.updated : aucune seconde alerte.
    const replay = await POST(
      signedEvent(
        "refund.updated",
        {
          id: "re_copie_1",
          object: "refund",
          status: "succeeded",
          amount: 1900,
          charge: "ch_copie_ref_1",
          payment_intent: "pi_copie_refund_1",
        },
        { created: fixedCreated },
      ),
    );
    assert.equal(replay.status, 200);
    assert.deepEqual(await replay.json(), {
      received: true,
      refunded: true,
      offerId: COPIE,
      revoked: false,
      duplicate: true,
    });
    assert.equal(
      internalAlerts().filter((a) => a.subject.includes("Copie remboursée")).length,
      1,
    );
  });
});

test("14. remboursement d'une copie sans table teacher_offer_orders (42P01) + remboursement d'offre inconnue jamais 500", async (t) => {
  resetStore();
  await withLive(async () => {
    store().teacherOfferOrdersMissingTable = true;
    const copieSession = copieCheckoutSession("cs_live_CopieRefNoTable", {
      email: "copie.notable@sprintmaths.test",
      declaredClass: "Première",
      pi: "pi_copie_notable",
    });
    const unknownSession = {
      id: "cs_live_UnknownRefund1",
      object: "checkout.session",
      livemode: true,
      mode: "payment",
      status: "complete",
      payment_status: "paid",
      customer_details: { email: "autre@example.test" },
      payment_intent: "pi_unknown_refund_1",
      amount_total: 4200,
      currency: "eur",
      payment_link: "plink_other_activity",
      line_items: {
        has_more: false,
        data: [{ quantity: 1, price: { id: "price_other_activity", product: "prod_other_activity" } }],
      },
    };
    mockRefundStripe(t, {
      charges: [
        chargeObj("ch_copie_nt", "pi_copie_notable", { amount: 1900 }),
        chargeObj("ch_unknown_1", "pi_unknown_refund_1", { amount: 4200 }),
      ],
      sessions: [copieSession, unknownSession],
    });

    const copieRef = await POST(
      signedEvent("charge.refunded", chargeObj("ch_copie_nt", "pi_copie_notable", { amount: 1900 })),
    );
    assert.equal(copieRef.status, 200);
    assert.equal((await copieRef.json()).offerId, COPIE);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(
      internalAlerts().filter((a) => a.subject.includes("Copie remboursée")).length,
      1,
    );

    const unknownRef = await POST(
      signedEvent("charge.refunded", chargeObj("ch_unknown_1", "pi_unknown_refund_1", { amount: 4200 })),
    );
    assert.equal(unknownRef.status, 200, "une offre inconnue remboursée ne répond jamais 500");
    assert.deepEqual(await unknownRef.json(), {
      received: true,
      ignored: true,
      reason: "not_a_known_offer",
    });
    assert.equal(store().accessCodes.length, 0);
    assert.equal(
      internalAlerts().filter((a) => a.subject.includes("Copie remboursée")).length,
      1,
      "aucune alerte copie pour une offre inconnue",
    );
  });
});

test("15. paiement tardif du stage (après l'échéance) → liens de visio envoyés immédiatement, rejeu et cron idempotents", async (t) => {
  resetStore();
  const cutoffMs = Date.parse(STAGE_REGISTRATION_DEADLINE.iso);
  t.mock.method(Date, "now", () => cutoffMs + 5 * 60_000);

  await withLive(async () => {
    const session = stageCheckoutSession("cs_live_StageLate001", {
      email: "tardif@sprintmaths.test",
      studentFirstName: "Lina",
      pi: "pi_stage_late_1",
    });
    const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);
    t.mock.method(stripe.paymentLinks, "retrieve", async (id) => ({
      id,
      object: "payment_link",
      active: false,
    }));

    const res = await POST(completedEvent(session));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.received, true);
    assert.equal(body.offerId, STAGE);
    assert.equal(body.stageConfirmationSent, true);
    assert.equal(body.stageMeetLinksSent, true);

    // 3 e-mails acheteur : code Terminale + confirmation stage + liens de visio.
    assert.equal(store().emails.length, 3);
    const confirmMail = store().emails.find((m) =>
      m.subject.includes("Confirmation de votre inscription — Stage Bac blanc Maths"),
    );
    assert.ok(confirmMail, "e-mail de confirmation du stage envoyé");
    assert.match(
      confirmMail.text,
      /vous recevez les liens de visio dans un second e-mail/,
    );
    assert.match(
      confirmMail.html,
      /vous recevez les liens de visio dans un second e-mail/,
    );
    assert.doesNotMatch(confirmMail.text, /au plus tard le 1er janvier/);
    assert.doesNotMatch(confirmMail.html, /au plus tard le 1er janvier/);

    const meetMail = store().emails.find(
      (m) => m.subject === "Stage Bac blanc des 2 et 3 janvier : vos liens de visio",
    );
    assert.ok(meetMail, "e-mail des liens de visio envoyé immédiatement");
    assert.equal(meetMail.to, "tardif@sprintmaths.test");
    assert.equal(meetMail.replyTo, "contact@sprintmaths.com");
    assert.equal(meetMail.idempotencyKey, "stage-meet/cs_live_StageLate001");
    assert.match(meetMail.text, /Lina/);
    assert.match(meetMail.text, /https:\/\/meet\.google\.com\/tee-hpjx-wfp/);
    assert.match(meetMail.text, /https:\/\/meet\.google\.com\/mow-zhpr-xaa/);
    assert.ok(store().teacherOfferOrders[0].meet_links_sent_at);

    // Rejeu webhook : aucun e-mail supplémentaire ni nouvel appel Stripe.
    const callsBefore = retrieve.mock.callCount();
    const replay = await POST(completedEvent(session));
    assert.equal(replay.status, 200);
    assert.deepEqual(await replay.json(), { received: true, duplicate: true });
    assert.equal(retrieve.mock.callCount(), callsBefore);
    assert.equal(store().emails.length, 3);

    // Passe de rattrapage du cron ensuite : ne renvoie pas les liens de visio.
    const prevSecret = process.env.CRON_SECRET;
    process.env.CRON_SECRET = "qa_late_cron_secret";
    try {
      const cronRes = await cronStageCloture(
        new Request("http://localhost:3000/api/cron/stage-cloture", {
          headers: { authorization: "Bearer qa_late_cron_secret" },
        }),
      );
      assert.equal(cronRes.status, 200);
      const cronBody = await cronRes.json();
      assert.equal(cronBody.meetEmailsAlreadySent, 1);
      assert.equal(cronBody.meetEmailsSent, 0);
      assert.equal(store().emails.length, 3);
    } finally {
      if (prevSecret === undefined) delete process.env.CRON_SECRET;
      else process.env.CRON_SECRET = prevSecret;
    }
  });
});

test("16. paiement tardif : échec transitoire sur l'e-mail des liens de visio → 503 puis reprise sans doublon", async (t) => {
  resetStore();
  const cutoffMs = Date.parse(STAGE_REGISTRATION_DEADLINE.iso);
  t.mock.method(Date, "now", () => cutoffMs + 10 * 60_000);

  await withLive(async () => {
    const session = stageCheckoutSession("cs_live_StageLateRetry1", {
      email: "tardif.retry@sprintmaths.test",
      studentFirstName: "Maël",
      pi: "pi_stage_late_retry_1",
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    store().emailsSendError = { name: "application_error", statusCode: 500, message: "transient" };
    store().emailsSendErrorWhen = (payload) =>
      payload.to === "tardif.retry@sprintmaths.test" && payload.subject.includes("liens de visio");

    const first = await POST(completedEvent(session));
    assert.equal(first.status, 503);
    assert.equal(store().emails.length, 2, "code + confirmation partis, liens en échec");
    assert.equal(store().teacherOfferOrders[0].meet_links_sent_at, null);

    store().emailsSendError = null;
    store().emailsSendErrorWhen = null;

    const retry = await POST(completedEvent(session));
    assert.equal(retry.status, 200);
    const retryBody = await retry.json();
    assert.equal(retryBody.stageMeetLinksSent, true);
    assert.equal(retryBody.stageConfirmationSent, false);
    assert.equal(store().emails.length, 3, "seul l'e-mail des liens de visio repart");
    assert.ok(store().teacherOfferOrders[0].meet_links_sent_at);
  });
});

test("17. paiement tardif : conflit 409 Resend sur stage-meet/<session> → 200, marqué envoyé, aucune alerte d'échec", async (t) => {
  resetStore();
  const cutoffMs = Date.parse(STAGE_REGISTRATION_DEADLINE.iso);
  t.mock.method(Date, "now", () => cutoffMs + 15 * 60_000);

  await withLive(async () => {
    const session = stageCheckoutSession("cs_live_StageLate409", {
      email: "tardif.409@sprintmaths.test",
      studentFirstName: "Jade",
      pi: "pi_stage_late_409",
    });
    t.mock.method(stripe.checkout.sessions, "retrieve", async () => session);

    // Clé déjà consommée dans Resend avec un payload différent → 409 invalid_idempotent_request.
    store().resendIdempotencyCache.set("stage-meet/cs_live_StageLate409", {
      id: "re_already_sent_409",
      payloadJson: JSON.stringify({ to: "tardif.409@sprintmaths.test", subject: "diff" }),
      createdAtMs: cutoffMs + 10 * 60_000,
    });

    const res = await POST(completedEvent(session));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.received, true);
    assert.equal(body.stageConfirmationSent, true);
    assert.equal(body.stageMeetLinksSent, false);
    assert.ok(store().teacherOfferOrders[0].meet_links_sent_at);
    const failureAlerts = internalAlerts().filter((a) => a.text.includes("refusé l'envoi immédiat"));
    assert.equal(failureAlerts.length, 0);
  });
});
