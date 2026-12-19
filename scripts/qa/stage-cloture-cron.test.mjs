// Clôture automatique du stage (cron /api/cron/stage-cloture) :
// auth CRON_SECRET, échéance, désactivation Payment Link Stripe, envoi des liens Meet,
// compte rendu unique, rejeu idempotent, 0 inscrit, erreur Stripe, mode dégradé sans migration.
//
//   npm run test:stage-cloture
import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { store } from "./store.mjs";

const { GET, POST } = await import("@/app/api/cron/stage-cloture/route");
const { GET: emailSequenceGet } = await import("@/app/api/cron/email-sequence/route");
const {
  runStageClosure,
  STAGE_CLOSURE_DEADLINE_BUFFER_MS,
  STAGE_CLOSURE_EARLY_WINDOW_MS,
  STAGE_MEET_EMAIL_PACE_MS,
} = await import("@/lib/stageClosure");
const { stripe } = await import("@/lib/stripe");
const {
  STAGE_OFFER_ID,
  COPIE_OFFER_ID,
  STAGE_REGISTRATION_DEADLINE,
  STAGE_END_ISO,
} = await import("@/lib/teacherOffers");

const STAGE_PLINK_ID = "plink_1UmtH6JEQ8e94pSZU6DHLttK";
const CRON_SECRET = "qa_cron_secret_stage_cloture_2027";
const CUTOFF_MS = Date.parse(STAGE_REGISTRATION_DEADLINE.iso);
const STAGE_END_MS = Date.parse(STAGE_END_ISO);

function resetStore() {
  const s = store();
  s.leads.length = 0;
  s.sequenceSends.length = 0;
  s.accessCodes.length = 0;
  s.teacherOfferOrders.length = 0;
  s.emails.length = 0;
  s.internalEmails.length = 0;
  s.resendSendCalls.length = 0;
  s.resendIdempotencyCache.clear();
  s.resendAttempts = [];
  s.teacherOfferOrdersMissingTable = false;
  s.teacherOfferOrdersNoMeetColumn = false;
  s.teacherOfferOrdersError = null;
  s.emailsSendError = null;
  s.emailsSendErrorWhen = null;
  s.emailsSendThrow = null;
  s.emailsSendThrowWhen = null;
}

async function withEnv(overrides, fn) {
  const previous = {};
  for (const [key, value] of Object.entries(overrides)) {
    previous[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    return await fn();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

function cronRequest({ method = "GET", token = CRON_SECRET } = {}) {
  const headers = {};
  if (token !== null) {
    headers.authorization = `Bearer ${token}`;
  }
  return new Request("http://localhost:3000/api/cron/stage-cloture", { method, headers });
}

function mockPaymentLink(t, { initialActive = true, retrieveError = null, updateError = null } = {}) {
  let active = initialActive;
  const retrieve = t.mock.method(stripe.paymentLinks, "retrieve", async (id) => {
    assert.equal(id, STAGE_PLINK_ID);
    if (retrieveError) throw retrieveError;
    return { id, object: "payment_link", active };
  });
  const update = t.mock.method(stripe.paymentLinks, "update", async (id, params) => {
    assert.equal(id, STAGE_PLINK_ID);
    if (updateError) throw updateError;
    if (typeof params?.active === "boolean") active = params.active;
    return { id, object: "payment_link", active };
  });
  return { retrieve, update, isActive: () => active };
}

test("1. sans CRON_SECRET ou mauvais jeton → 401 et aucune action", async (t) => {
  resetStore();
  t.mock.method(Date, "now", () => CUTOFF_MS + 60_000);
  const plink = mockPaymentLink(t);

  await withEnv({ CRON_SECRET: undefined }, async () => {
    const res = await GET(cronRequest({ token: CRON_SECRET }));
    assert.equal(res.status, 401);
  });

  await withEnv({ CRON_SECRET }, async () => {
    const missing = await GET(cronRequest({ token: null }));
    assert.equal(missing.status, 401);

    const wrong = await POST(cronRequest({ method: "POST", token: "mauvais-jeton" }));
    assert.equal(wrong.status, 401);
  });

  assert.equal(plink.retrieve.mock.callCount(), 0);
  assert.equal(plink.update.mock.callCount(), 0);
  assert.equal(store().emails.length, 0);
  assert.equal(store().internalEmails.length, 0);
});

test("2. au-delà de 50 s avant l'échéance → { skipped: 'before_deadline' } et aucune action", async (t) => {
  resetStore();
  let nowMs = CUTOFF_MS - STAGE_CLOSURE_EARLY_WINDOW_MS;
  t.mock.method(Date, "now", () => nowMs);
  const plink = mockPaymentLink(t);
  store().teacherOfferOrders.push({
    id: "to_before_1",
    created_at: "2026-12-20T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_before_1",
    customer_email: "parent.avant@sprintmaths.test",
    custom_field_value: "Léa",
    status: "paid",
    meet_links_sent_at: null,
  });

  await withEnv({ CRON_SECRET }, async () => {
    const atBoundary = await GET(cronRequest());
    assert.equal(atBoundary.status, 200);
    assert.deepEqual(await atBoundary.json(), { skipped: "before_deadline" });

    nowMs = CUTOFF_MS - 120_000;
    const farBefore = await GET(cronRequest());
    assert.equal(farBefore.status, 200);
    assert.deepEqual(await farBefore.json(), { skipped: "before_deadline" });
  });

  assert.equal(plink.retrieve.mock.callCount(), 0);
  assert.equal(plink.update.mock.callCount(), 0);
  assert.equal(plink.isActive(), true);
  assert.equal(store().emails.length, 0);
  assert.equal(store().internalEmails.length, 0);
});

test("3. après l'échéance : lien désactivé 1 fois, 1 e-mail par payé, 0 remboursé, compte rendu unique, rejeu → rien de plus", async (t) => {
  resetStore();
  t.mock.method(Date, "now", () => CUTOFF_MS + 10_000);
  const plink = mockPaymentLink(t, { initialActive: true });

  store().teacherOfferOrders.push(
    {
      id: "to_paid_1",
      created_at: "2026-12-20T10:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_paid_1",
      customer_email: "famille.lea@sprintmaths.test",
      custom_field_value: "Léa",
      status: "paid",
      meet_links_sent_at: null,
    },
    {
      id: "to_paid_2",
      created_at: "2026-12-22T15:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_paid_2",
      customer_email: "famille.sansprenom@sprintmaths.test",
      custom_field_value: null,
      status: "paid",
      meet_links_sent_at: null,
    },
    {
      id: "to_refunded_1",
      created_at: "2026-12-21T12:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_refunded_1",
      customer_email: "rembourse@sprintmaths.test",
      custom_field_value: "Hugo",
      status: "refunded",
      meet_links_sent_at: null,
    },
    {
      id: "to_copie_1",
      created_at: "2026-12-21T13:00:00.000Z",
      offer_id: COPIE_OFFER_ID,
      stripe_session_id: "cs_live_copie_1",
      customer_email: "copie@sprintmaths.test",
      custom_field_value: "Terminale",
      status: "paid",
      meet_links_sent_at: null,
    },
  );

  const secretOperatorEmail = "operateur.secret.test@example.invalid";

  await withEnv(
    { CRON_SECRET, STAGE_SUMMARY_EMAIL_TO: secretOperatorEmail },
    async () => {
      const res1 = await GET(cronRequest());
      assert.equal(res1.status, 200);
      const body1 = await res1.json();
      assert.equal(body1.ok, true);
      assert.equal(body1.stripeLinkStatus, "deactivated");
      assert.equal(body1.paidOrders, 2);
      assert.equal(body1.meetEmailsSent, 2);
      assert.equal(body1.meetEmailsFailed, 0);
      assert.equal(body1.summaryStatus, "sent");
      assert.equal(body1.summaryRecipientCount, 2);
      // L'adresse personnelle de l'opérateur ne fuit jamais dans la réponse.
      assert.equal(JSON.stringify(body1).includes(secretOperatorEmail), false);

      assert.equal(plink.update.mock.callCount(), 1);
      assert.equal(plink.isActive(), false);

      // Exactement 2 e-mails acheteur (les 2 payés du stage, ni le remboursé ni la copie).
      assert.equal(store().emails.length, 2);
      const mail1 = store().emails.find((m) => m.to === "famille.lea@sprintmaths.test");
      const mail2 = store().emails.find((m) => m.to === "famille.sansprenom@sprintmaths.test");
      assert.ok(mail1);
      assert.ok(mail2);
      assert.equal(mail1.idempotencyKey, "stage-meet/cs_live_paid_1");
      assert.equal(mail2.idempotencyKey, "stage-meet/cs_live_paid_2");
      assert.equal(mail1.replyTo, "contact@sprintmaths.com");
      assert.equal(mail1.subject, "Stage Bac blanc des 2 et 3 janvier : vos liens de visio");
      assert.match(mail1.text, /Bonjour, voici les liens du stage Bac blanc Maths de Léa\./);
      assert.match(mail2.text, /Bonjour, voici les liens du stage Bac blanc Maths\./);
      for (const m of [mail1, mail2]) {
        assert.match(m.text, /https:\/\/meet\.google\.com\/tee-hpjx-wfp/);
        assert.match(m.text, /https:\/\/meet\.google\.com\/mow-zhpr-xaa/);
        assert.match(m.text, /Demander à participer/);
        assert.match(m.text, /calculatrice du lycée/);
        assert.match(
          m.text,
          /http:\/\/localhost:3000\/stage\/fiche-eleve-stage-bac-blanc-2027-01\.pdf/,
        );
        assert.match(m.text, /SprintMaths — conçu par un professeur de mathématiques/);
        assert.match(m.html, /https:\/\/meet\.google\.com\/tee-hpjx-wfp/);
        assert.match(m.html, /https:\/\/meet\.google\.com\/mow-zhpr-xaa/);
      }

      // Trace en base posée sur les 2 commandes payées, nulle sur le remboursé.
      assert.ok(store().teacherOfferOrders[0].meet_links_sent_at);
      assert.ok(store().teacherOfferOrders[1].meet_links_sent_at);
      assert.equal(store().teacherOfferOrders[2].meet_links_sent_at, null);

      // 1 compte rendu envoyé aux deux adresses (contact@ + STAGE_SUMMARY_EMAIL_TO).
      assert.equal(store().internalEmails.length, 1);
      const summary = store().internalEmails[0];
      assert.deepEqual(summary.to, ["contact@sprintmaths.com", secretOperatorEmail]);
      assert.equal(summary.idempotencyKey, "stage-summary/2027-01/2-2-0-inactive");
      assert.equal(summary.subject, "Stage des 2 et 3 janvier : 2 inscrits");
      assert.match(summary.text, /Inscrits payés : 2 \/ 12/);
      assert.match(summary.text, /Prénoms des élèves : Léa, non renseigné/);
      assert.match(summary.text, /Lien de paiement Stripe : désactivé \(inactif\)/);
      assert.match(summary.text, /E-mails de liens de visio : 2 envoyés sur 2, 0 en échec/);
      assert.match(summary.text, /https:\/\/meet\.google\.com\/tee-hpjx-wfp/);
      assert.match(summary.text, /https:\/\/meet\.google\.com\/mow-zhpr-xaa/);
      assert.match(
        summary.text,
        /Le stage est maintenu dès le premier inscrit\. Avec 0 inscrit, il n’a pas lieu et il n’y a rien à faire\./,
      );

      // Rejeu (passe de rattrapage 19 h UTC) : rien de plus !
      const res2 = await GET(cronRequest());
      assert.equal(res2.status, 200);
      const body2 = await res2.json();
      assert.equal(body2.stripeLinkStatus, "already_inactive");
      assert.equal(body2.meetEmailsAlreadySent, 2);
      assert.equal(body2.meetEmailsSent, 0);
      assert.equal(body2.meetEmailsFailed, 0);
      assert.equal(plink.update.mock.callCount(), 1, "Stripe update non rappelé au rejeu");
      assert.equal(store().emails.length, 2, "aucun second e-mail acheteur");
      assert.equal(store().internalEmails.length, 1, "compte rendu unique (dédupliqué par Resend)");
    },
  );
});

test("4. 0 inscrit payé → compte rendu « 0 inscrit » à contact@ seul si env absente, aucun e-mail acheteur", async (t) => {
  resetStore();
  t.mock.method(Date, "now", () => CUTOFF_MS + 1000);
  const plink = mockPaymentLink(t, { initialActive: true });

  // Une commande remboursée ne compte pas.
  store().teacherOfferOrders.push({
    id: "to_ref_only",
    created_at: "2026-12-20T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_ref_only",
    customer_email: "annule@sprintmaths.test",
    custom_field_value: "Emma",
    status: "refunded",
    meet_links_sent_at: null,
  });

  await withEnv({ CRON_SECRET, STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    const res = await GET(cronRequest());
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.paidOrders, 0);
    assert.equal(body.meetEmailsSent, 0);
    assert.equal(body.summaryRecipientCount, 1);

    assert.equal(plink.update.mock.callCount(), 1);
    assert.equal(store().emails.length, 0);
    assert.equal(store().internalEmails.length, 1);
    const summary = store().internalEmails[0];
    assert.equal(summary.to, "contact@sprintmaths.com");
    assert.equal(summary.subject, "Stage des 2 et 3 janvier : 0 inscrit");
    assert.match(summary.text, /Inscrits payés : 0 \/ 12/);
    assert.match(summary.text, /Prénoms des élèves : aucun/);
    assert.match(
      summary.text,
      /Le stage est maintenu dès le premier inscrit\. Avec 0 inscrit, il n’a pas lieu et il n’y a rien à faire\./,
    );
  });
});

test("5. erreur Stripe → les e-mails de liens et le compte rendu partent quand même (erreur mentionnée)", async (t) => {
  resetStore();
  t.mock.method(Date, "now", () => CUTOFF_MS + 1000);
  const stripeErr = Object.assign(new Error("Stripe unavailable"), {
    name: "StripeAPIError",
    code: "api_connection_error",
    statusCode: 503,
  });
  mockPaymentLink(t, { initialActive: true, updateError: stripeErr });

  store().teacherOfferOrders.push({
    id: "to_paid_err",
    created_at: "2026-12-23T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_paid_stripe_err",
    customer_email: "parent.err@sprintmaths.test",
    custom_field_value: "Camille",
    status: "paid",
    meet_links_sent_at: null,
  });

  await withEnv({ CRON_SECRET, STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    const res = await GET(cronRequest());
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.stripeLinkStatus, "error");
    assert.equal(body.meetEmailsSent, 1);
    assert.equal(body.summaryStatus, "sent");

    assert.equal(store().emails.length, 1);
    assert.equal(store().emails[0].to, "parent.err@sprintmaths.test");
    assert.equal(store().internalEmails.length, 1);
    const summary = store().internalEmails[0];
    assert.equal(summary.subject, "Stage des 2 et 3 janvier : 1 inscrit");
    assert.match(summary.text, /Lien de paiement Stripe : échec de désactivation/);
    assert.match(summary.text, /StripeAPIError/);
  });
});

test("6. mode dégradé sans colonne meet_links_sent_at (42703) → fonctionne et rejeu protégé par Resend", async (t) => {
  resetStore();
  t.mock.method(Date, "now", () => CUTOFF_MS + 5_000);
  store().teacherOfferOrdersNoMeetColumn = true;
  const plink = mockPaymentLink(t, { initialActive: true });

  store().teacherOfferOrders.push({
    id: "to_degraded_1",
    created_at: "2026-12-24T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_degraded_1",
    customer_email: "degrade@sprintmaths.test",
    custom_field_value: "Noah",
    status: "paid",
  });

  await withEnv({ CRON_SECRET, STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    const r1 = await GET(cronRequest());
    assert.equal(r1.status, 200);
    const b1 = await r1.json();
    assert.equal(b1.meetColumnAvailable, false);
    assert.equal(b1.meetEmailsSent, 1);
    assert.equal(store().emails.length, 1);
    assert.equal(store().internalEmails.length, 1);

    const r2 = await GET(cronRequest());
    assert.equal(r2.status, 200);
    assert.equal(plink.update.mock.callCount(), 1);
    assert.equal(store().emails.length, 1, "dédupliqué par clé Resend stage-meet/<session_id>");
    assert.equal(store().internalEmails.length, 1, "dédupliqué par clé Resend stage-summary/2027-01");
  });
});

test("7. configuration vercel.json (2 crons max), PDF public et confidentialité des liens Meet", async () => {
  const vercelRaw = await readFile("vercel.json", "utf8");
  const vercel = JSON.parse(vercelRaw);
  const crons = vercel.crons ?? [];
  assert.equal(crons.length, 2, "vercel.json ne doit pas dépasser 2 crons au total");
  assert.deepEqual(crons, [
    { path: "/api/cron/email-sequence", schedule: "0 8 * * *" },
    { path: "/api/cron/stage-cloture", schedule: "0 17 1 1 *" },
  ]);

  await access("public/stage/fiche-eleve-stage-bac-blanc-2027-01.pdf");

  const meetModule = await readFile("src/lib/stageMeet.ts", "utf8");
  assert.ok(meetModule.includes('import "server-only"'));

  for (const publicFile of [
    "src/app/stage-bac-blanc-maths-terminale/page.tsx",
    "src/lib/teacherOffers.ts",
    "src/components/marketing/TeacherOffersBlock.tsx",
  ]) {
    const src = await readFile(publicFile, "utf8");
    assert.equal(src.includes("tee-hpjx-wfp"), false, `${publicFile} ne doit pas exposer Meet`);
    assert.equal(src.includes("mow-zhpr-xaa"), false, `${publicFile} ne doit pas exposer Meet`);
  }
});

test("8. rattrapage via /api/cron/email-sequence : actif entre l'échéance et STAGE_END_ISO, inerte avant et après", async (t) => {
  resetStore();
  const plink = mockPaymentLink(t, { initialActive: true });

  store().teacherOfferOrders.push({
    id: "to_catchup_1",
    created_at: "2026-12-28T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_catchup_1",
    customer_email: "rattrapage@sprintmaths.test",
    custom_field_value: "Inès",
    status: "paid",
    meet_links_sent_at: null,
  });

  const seqReq = () =>
    new Request("http://localhost:3000/api/cron/email-sequence", {
      headers: { authorization: `Bearer ${CRON_SECRET}` },
    });

  await withEnv({ CRON_SECRET, STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    // (a) Avant l'échéance (31 déc 08:00 UTC) : aucune action stage.
    let nowMs = Date.parse("2026-12-31T08:00:00.000Z");
    t.mock.method(Date, "now", () => nowMs);

    const beforeRes = await emailSequenceGet(seqReq());
    assert.equal(beforeRes.status, 200);
    const beforeBody = await beforeRes.json();
    assert.equal(beforeBody.ok, true);
    assert.equal(beforeBody.stageClosure, undefined);
    assert.equal(plink.retrieve.mock.callCount(), 0);
    assert.equal(store().emails.length, 0);

    // (b) Le 2 janvier à 08:00 UTC (9 h Paris, 1 h avant la séance 1) : rattrapage exécuté.
    nowMs = Date.parse("2027-01-02T08:00:00.000Z");
    const duringRes = await emailSequenceGet(seqReq());
    assert.equal(duringRes.status, 200);
    const duringBody = await duringRes.json();
    assert.equal(duringBody.ok, true);
    assert.equal(duringBody.stageClosure?.ok, true);
    assert.equal(duringBody.stageClosure?.meetEmailsSent, 1);
    assert.equal(plink.update.mock.callCount(), 1);
    assert.equal(store().emails.length, 1);
    assert.equal(store().emails[0].to, "rattrapage@sprintmaths.test");

    // (c) Après STAGE_END_ISO (3 janvier 12:00 Paris) : plus aucun appel stage.
    const retrieveCallsBefore = plink.retrieve.mock.callCount();
    nowMs = STAGE_END_MS;
    const afterRes = await emailSequenceGet(seqReq());
    assert.equal(afterRes.status, 200);
    const afterBody = await afterRes.json();
    assert.equal(afterBody.ok, true);
    assert.equal(afterBody.stageClosure, undefined);
    assert.equal(plink.retrieve.mock.callCount(), retrieveCallsBefore);
  });
});

test("9. rattrapage via /api/cron/email-sequence : une erreur de clôture ne bloque jamais la séquence nurture", async (t) => {
  resetStore();
  const jan2MorningMs = Date.parse("2027-01-02T08:00:00.000Z");
  t.mock.method(Date, "now", () => jan2MorningMs);
  mockPaymentLink(t, { initialActive: false });

  // Un lead nurture éligible (inscrit il y a 5 jours par rapport à l'horloge courante).
  store().leads.push({
    id: "lead_nurture_safe",
    parent_email: "nurture.safe@sprintmaths.test",
    created_at: new Date(new Date().getTime() - 5 * 86_400_000).toISOString(),
    marketing_consent: true,
    marketing_unsubscribed_at: null,
    unsubscribe_token: "a".repeat(64),
  });
  // Erreur Supabase forcée sur teacher_offer_orders pendant le rattrapage stage.
  store().teacherOfferOrdersError = { code: "57014", message: "statement timeout" };

  await withEnv({ CRON_SECRET }, async () => {
    const res = await emailSequenceGet(
      new Request("http://localhost:3000/api/cron/email-sequence", {
        headers: { authorization: `Bearer ${CRON_SECRET}` },
      }),
    );
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.sent, 2, "la séquence nurture a bien envoyé ses 2 étapes dues");
    assert.equal(body.stageClosure?.ok, false);
    assert.equal(body.stageClosure?.error, "orders_read_failed");
  });
});

test("10. déclenchement moins de 50 s avant l'échéance → attend jusqu'à l'échéance + 1 s puis agit", async (t) => {
  resetStore();
  const plink = mockPaymentLink(t, { initialActive: true });
  store().teacherOfferOrders.push({
    id: "to_early_1",
    created_at: "2026-12-26T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_early_1",
    customer_email: "avance@sprintmaths.test",
    custom_field_value: "Lucas",
    status: "paid",
    meet_links_sent_at: null,
  });

  // (a) 20 s avant l'échéance : attente de 20 s + 1 s = 21 000 ms puis exécution.
  const sleptMs = [];
  t.mock.method(Date, "now", () => CUTOFF_MS - 20_000);
  const result = await runStageClosure({
    siteUrl: "http://localhost:3000",
    allowEarlyWait: true,
    sleep: async (ms) => {
      sleptMs.push(ms);
    },
  });
  assert.equal(result.ok, true);
  assert.equal("skipped" in result, false);
  assert.deepEqual(sleptMs, [
    20_000 + STAGE_CLOSURE_DEADLINE_BUFFER_MS,
    STAGE_MEET_EMAIL_PACE_MS,
  ]);
  assert.equal(plink.update.mock.callCount(), 1);
  assert.equal(store().emails.length, 1);
  assert.equal(store().internalEmails.length, 1);

  // (b) Route HTTP réelle appelée 20 ms avant l'échéance : attend réellement ~1 020 ms et agit.
  resetStore();
  const plink2 = mockPaymentLink(t, { initialActive: true });
  store().teacherOfferOrders.push({
    id: "to_early_http",
    created_at: "2026-12-26T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_early_http",
    customer_email: "avance.http@sprintmaths.test",
    custom_field_value: "Zoé",
    status: "paid",
    meet_links_sent_at: null,
  });

  t.mock.method(Date, "now", () => CUTOFF_MS - 20);
  await withEnv({ CRON_SECRET, STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    const startNs = process.hrtime.bigint();
    const res = await GET(cronRequest());
    const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.stripeLinkStatus, "deactivated");
    assert.equal(body.meetEmailsSent, 1);
    assert.ok(elapsedMs >= 950, `devait attendre au moins ~1 s, observé ${Math.round(elapsedMs)} ms`);
    assert.equal(plink2.update.mock.callCount(), 1);
  });
});

test("11. cadence Resend : 600 ms entre deux envois de la boucle des liens de visio", async (t) => {
  resetStore();
  t.mock.method(Date, "now", () => CUTOFF_MS + 60_000);
  mockPaymentLink(t, { initialActive: false });

  store().teacherOfferOrders.push(
    {
      id: "to_pace_1",
      created_at: "2026-12-20T10:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_pace_1",
      customer_email: "pace1@sprintmaths.test",
      custom_field_value: "Alice",
      status: "paid",
      meet_links_sent_at: null,
    },
    {
      id: "to_pace_already",
      created_at: "2026-12-21T10:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_pace_already",
      customer_email: "pace.already@sprintmaths.test",
      custom_field_value: "Bob",
      status: "paid",
      meet_links_sent_at: "2027-01-01T17:01:00.000Z",
    },
    {
      id: "to_pace_2",
      created_at: "2026-12-22T10:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_pace_2",
      customer_email: "pace2@sprintmaths.test",
      custom_field_value: "Chloé",
      status: "paid",
      meet_links_sent_at: null,
    },
    {
      id: "to_pace_3",
      created_at: "2026-12-23T10:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_pace_3",
      customer_email: "pace3@sprintmaths.test",
      custom_field_value: "David",
      status: "paid",
      meet_links_sent_at: null,
    },
  );

  const sleptMs = [];
  await withEnv({ STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    const result = await runStageClosure({
      siteUrl: "http://localhost:3000",
      sleep: async (ms) => {
        sleptMs.push(ms);
      },
    });
    assert.equal(result.ok, true);
    assert.equal(result.meetEmailsAlreadySent, 1);
    assert.equal(result.meetEmailsSent, 3);
    assert.equal(result.meetEmailsFailed, 0);
  });

  // 3 envois de liens => 2 pauses de 600 ms entre les 3 envois + 1 pause de 600 ms avant le compte rendu.
  assert.deepEqual(sleptMs, [600, 600, 600]);
  assert.equal(STAGE_MEET_EMAIL_PACE_MS, 600);
});

test("12. conflit 409 Resend sur stage-meet/<session> → traité comme déjà envoyé, marqué en base, 0 échec", async (t) => {
  resetStore();
  t.mock.method(Date, "now", () => CUTOFF_MS + 60_000);
  mockPaymentLink(t, { initialActive: false });

  store().teacherOfferOrders.push({
    id: "to_conflict_1",
    created_at: "2026-12-24T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_conflict_1",
    customer_email: "conflit@sprintmaths.test",
    custom_field_value: "Théo",
    status: "paid",
    meet_links_sent_at: null,
  });

  // Simuler une clé stage-meet/cs_live_conflict_1 déjà consommée dans Resend avec un payload différent → 409.
  store().resendIdempotencyCache.set("stage-meet/cs_live_conflict_1", {
    id: "re_existing_meet_1",
    payloadJson: JSON.stringify({ to: "conflit@sprintmaths.test", subject: "payload precedent" }),
    createdAtMs: CUTOFF_MS + 30_000,
  });

  await withEnv({ STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    const result = await runStageClosure({
      siteUrl: "http://localhost:3000",
      paceDelayMs: 0,
    });
    assert.equal(result.ok, true);
    assert.equal(result.meetEmailsAlreadySent, 1);
    assert.equal(result.meetEmailsSent, 0);
    assert.equal(result.meetEmailsFailed, 0);
    assert.ok(
      store().teacherOfferOrders[0].meet_links_sent_at,
      "meet_links_sent_at doit être posé en base après un 409 d'idempotence",
    );
    assert.equal(store().internalEmails.length, 1);
    assert.equal(
      store().internalEmails[0].idempotencyKey,
      "stage-summary/2027-01/1-1-0-inactive",
    );
    assert.match(store().internalEmails[0].text, /1 envoyé sur 1, 0 en échec/);
  });

  // Même chose en mode dégradé (sans colonne meet_links_sent_at) : 0 échec et pas d'exception.
  resetStore();
  store().teacherOfferOrdersNoMeetColumn = true;
  store().teacherOfferOrders.push({
    id: "to_conflict_degraded",
    created_at: "2026-12-24T10:00:00.000Z",
    offer_id: STAGE_OFFER_ID,
    stripe_session_id: "cs_live_conflict_degraded",
    customer_email: "conflit.degrade@sprintmaths.test",
    custom_field_value: "Milo",
    status: "paid",
  });
  store().resendIdempotencyCache.set("stage-meet/cs_live_conflict_degraded", {
    id: "re_existing_meet_deg",
    payloadJson: JSON.stringify({ to: "conflit.degrade@sprintmaths.test", subject: "autre" }),
    createdAtMs: CUTOFF_MS + 30_000,
  });

  await withEnv({ STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    const degradedRes = await runStageClosure({
      siteUrl: "http://localhost:3000",
      paceDelayMs: 0,
    });
    assert.equal(degradedRes.ok, true);
    assert.equal(degradedRes.meetColumnAvailable, false);
    assert.equal(degradedRes.meetEmailsAlreadySent, 1);
    assert.equal(degradedRes.meetEmailsFailed, 0);
  });
});

test("13. clé dynamique du compte rendu : bilan changé → nouvel envoi ; bilan identique → rien de plus", async (t) => {
  resetStore();
  t.mock.method(Date, "now", () => CUTOFF_MS + 60_000);
  mockPaymentLink(t, { initialActive: true });

  store().teacherOfferOrders.push(
    {
      id: "to_sum_1",
      created_at: "2026-12-20T10:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_sum_1",
      customer_email: "sum1@sprintmaths.test",
      custom_field_value: "Clara",
      status: "paid",
      meet_links_sent_at: null,
    },
    {
      id: "to_sum_2",
      created_at: "2026-12-21T10:00:00.000Z",
      offer_id: STAGE_OFFER_ID,
      stripe_session_id: "cs_live_sum_2",
      customer_email: "sum2@sprintmaths.test",
      custom_field_value: "Hugo",
      status: "paid",
      meet_links_sent_at: null,
    },
  );

  await withEnv({ STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    // Passage 1 : le 2e e-mail échoue → bilan 2-1-1-inactive.
    store().emailsSendError = { name: "rate_limit_exceeded", statusCode: 429, message: "rate limit" };
    store().emailsSendErrorWhen = (payload) => payload.to === "sum2@sprintmaths.test";

    const pass1 = await runStageClosure({ siteUrl: "http://localhost:3000", paceDelayMs: 0 });
    assert.equal(pass1.ok, true);
    assert.equal(pass1.meetEmailsSent, 1);
    assert.equal(pass1.meetEmailsFailed, 1);
    assert.equal(store().internalEmails.length, 1);
    assert.equal(
      store().internalEmails[0].idempotencyKey,
      "stage-summary/2027-01/2-1-1-inactive",
    );
    assert.match(store().internalEmails[0].text, /1 envoyé sur 2, 1 en échec/);

    // Passage 2 : reprise réussie → bilan 2-2-0-inactive → compte rendu mis à jour envoyé !
    store().emailsSendError = null;
    store().emailsSendErrorWhen = null;

    const pass2 = await runStageClosure({ siteUrl: "http://localhost:3000", paceDelayMs: 0 });
    assert.equal(pass2.ok, true);
    assert.equal(pass2.meetEmailsAlreadySent, 1);
    assert.equal(pass2.meetEmailsSent, 1);
    assert.equal(pass2.meetEmailsFailed, 0);
    assert.equal(store().internalEmails.length, 2);
    assert.equal(
      store().internalEmails[1].idempotencyKey,
      "stage-summary/2027-01/2-2-0-inactive",
    );
    assert.match(store().internalEmails[1].text, /2 envoyés sur 2, 0 en échec/);

    // Passage 3 : bilan strictement identique (2-2-0-inactive) → aucun 3e compte rendu.
    const pass3 = await runStageClosure({ siteUrl: "http://localhost:3000", paceDelayMs: 0 });
    assert.equal(pass3.ok, true);
    assert.equal(store().internalEmails.length, 2);
  });

  // Vérification également sur le changement d'état du lien Stripe (error → inactive).
  resetStore();
  let failStripe = true;
  t.mock.method(stripe.paymentLinks, "retrieve", async (id) => ({
    id,
    object: "payment_link",
    active: failStripe,
  }));
  t.mock.method(stripe.paymentLinks, "update", async (id) => {
    if (failStripe) {
      throw Object.assign(new Error("Stripe down"), { name: "StripeAPIError", statusCode: 503 });
    }
    return { id, object: "payment_link", active: false };
  });

  await withEnv({ STAGE_SUMMARY_EMAIL_TO: undefined }, async () => {
    const errPass = await runStageClosure({ siteUrl: "http://localhost:3000", paceDelayMs: 0 });
    assert.equal(errPass.ok, true);
    assert.equal(errPass.stripeLinkStatus, "error");
    assert.equal(store().internalEmails.length, 1);
    assert.equal(store().internalEmails[0].idempotencyKey, "stage-summary/2027-01/0-0-0-error");

    failStripe = false;
    const okPass = await runStageClosure({ siteUrl: "http://localhost:3000", paceDelayMs: 0 });
    assert.equal(okPass.ok, true);
    assert.equal(okPass.stripeLinkStatus, "already_inactive");
    assert.equal(store().internalEmails.length, 2);
    assert.equal(store().internalEmails[1].idempotencyKey, "stage-summary/2027-01/0-0-0-inactive");

    const samePass = await runStageClosure({ siteUrl: "http://localhost:3000", paceDelayMs: 0 });
    assert.equal(samePass.ok, true);
    assert.equal(store().internalEmails.length, 2);
  });
});
