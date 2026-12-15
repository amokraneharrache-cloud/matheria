// Récupération d'un achat payé : /merci?session_id (lib purchaseRecovery), liens de paiement
// inconnus, alertes internes, renvoi d'e-mail limité. Hors ligne : Stripe, Supabase et Resend
// sont simulés ; le webhook est celui de production, signé avec la vraie bibliothèque Stripe.
//
//   node --import ./scripts/qa/register.mjs ./scripts/qa/purchase-recovery.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Stripe from "stripe";
import { store } from "./store.mjs";

const SECRET = "whsec_qa_dummy_secret";
const PREMIERE = "pack_premiere_maths_2027";
const TERMINALE = "pack_revision_express_bac_2027";
const PREMIERE_LIVE = {
  paymentLinkId: "plink_1Um7DnJEQ8e94pSZieVpfgdd",
  priceId: "price_1Um7CJJEQ8e94pSZb3Hrk5Eh",
  productId: "prod_Vnid94KT4TzPfb",
};
const TERMINALE_LIVE = {
  paymentLinkId: "plink_1Ul7jGJEQ8e94pSZpbnFfhQI",
  priceId: "price_1Ul7hMJEQ8e94pSZWKaP9YSo",
  productId: "prod_UPl8z5rVXSZCUM",
};
const signer = new Stripe("sk_test_dummy");

const { POST } = await import("@/app/api/stripe/webhook/route");
const recovery = await import("@/lib/purchaseRecovery");
const { stripe } = await import("@/lib/stripe");
const { resolveOfferFromStripeSession } = await import("@/lib/stripeOffers");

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
  s.accessCodesNoResendCountColumn = false;
  s.emailsSendError = null;
  s.emailsSendErrorWhen = null;
  s.emailsSendThrow = null;
  s.emailsSendThrowWhen = null;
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

function session({ id, identity, email = "parent.qa@sprintmaths.test", price, product, link, overrides = {} }) {
  const priceId = price ?? identity?.priceId;
  const productId = product ?? identity?.productId;
  return {
    id,
    object: "checkout.session",
    created: Math.floor(Date.now() / 1000),
    livemode: true,
    mode: "payment",
    status: "complete",
    payment_status: "paid",
    customer_details: email ? { email } : null,
    customer_email: null,
    payment_intent: "pi_qa_1",
    amount_total: 1900,
    currency: "eur",
    payment_link: link === undefined ? identity?.paymentLinkId ?? null : link,
    line_items: { has_more: false, data: [{ quantity: 1, price: { id: priceId, product: productId } }] },
    ...overrides,
  };
}

function eventFor(sessionObj, type = "checkout.session.completed") {
  const object = { ...sessionObj };
  delete object.line_items;
  return { id: `evt_${sessionObj.id}`, type, livemode: true, created: Math.floor(Date.now() / 1000), data: { object } };
}

function signed(eventObj) {
  const payload = JSON.stringify(eventObj);
  return new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "stripe-signature": signer.webhooks.generateTestHeaderString({ payload, secret: SECRET }),
    },
    body: payload,
  });
}

function mockStripe(t, sessions) {
  const byId = new Map(sessions.map((entry) => [entry.id, entry]));
  const retrieve = t.mock.method(stripe.checkout.sessions, "retrieve", async (id) => {
    const found = byId.get(id);
    if (!found) throw new Error("resource_missing");
    return found;
  });
  return retrieve;
}

function captureConsole(t) {
  const lines = [];
  for (const level of ["log", "info", "warn", "error"]) {
    t.mock.method(console, level, (...args) => {
      lines.push(args.map((arg) => (typeof arg === "string" ? arg : JSON.stringify(arg))).join(" "));
    });
  }
  return lines;
}

const isAlert = (attempt) => attempt.to === "contact@sprintmaths.com";

test("1. /merci : achat payé sans code → code créé depuis la session Stripe vérifiée, idempotent, e-mail rattrapé par le webhook", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_RecoverA0001", identity: PREMIERE_LIVE });
    mockStripe(t, [paid]);
    const logs = captureConsole(t);

    const first = await recovery.recoverPurchase(paid.id);
    assert.equal(first.status, "ready");
    assert.equal(first.offerId, PREMIERE);
    assert.match(first.accessCode, /^MATH-[A-Z0-9]{4}$/);
    assert.equal("alreadyActivated" in first, false);
    assert.equal(first.maskedEmail, "p******@sprintmaths.test");
    assert.equal(JSON.stringify(first).includes("parent.qa"), false, "l'adresse complète ne revient jamais au navigateur");
    assert.equal(JSON.stringify(first).includes(paid.id), false, "l'identifiant de session ne revient jamais au navigateur");

    assert.equal(store().accessCodes.length, 1);
    const row = store().accessCodes[0];
    assert.equal(row.offer_id, PREMIERE);
    assert.equal(row.parent_email, "parent.qa@sprintmaths.test");
    assert.equal(row.email_delivery_status, "failed", "le webhook reprendra l'envoi");

    const second = await recovery.recoverPurchase(paid.id);
    assert.equal(second.accessCode, first.accessCode);
    assert.equal(store().accessCodes.length, 1);

    // Le webhook arrive ensuite : même code, e-mail envoyé une fois.
    const response = await POST(signed(eventFor(paid)));
    assert.equal(response.status, 200);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].code, first.accessCode);
    assert.equal(store().accessCodes[0].email_delivery_status, "sent");
    assert.equal(store().emails.filter((mail) => mail.to === "parent.qa@sprintmaths.test").length, 1);
    assert.match(store().emails.at(-1).text, new RegExp(first.accessCode));

    assert.equal(logs.some((line) => line.includes(paid.id)), false, "aucun journal ne contient l'identifiant de session complet");
  });
});

test("2. /merci : identifiants invalides, session non payée, offre inconnue ou code révoqué → rien n'est créé ni montré", async (t) => {
  resetStore();
  await withLive(async () => {
    const stranger = session({ id: "cs_live_Stranger0001", price: "price_other", product: "prod_other", link: "plink_other" });
    const unpaid = session({ id: "cs_live_Unpaid000001", identity: TERMINALE_LIVE, overrides: { payment_status: "unpaid", status: "open" } });
    const deferred = session({ id: "cs_live_Deferred0001", identity: TERMINALE_LIVE, overrides: { payment_status: "unpaid", status: "complete" } });
    const paid = session({ id: "cs_live_Revoked00001", identity: TERMINALE_LIVE });
    const retrieve = mockStripe(t, [stranger, unpaid, deferred, paid]);

    for (const bad of [undefined, null, 42, "", "nimporte-quoi", "cs_test_Wrongmode0001", "cs_live_x", `cs_live_${"a".repeat(300)}`]) {
      assert.deepEqual(await recovery.recoverPurchase(bad), { status: "unverified" });
    }
    assert.equal(retrieve.mock.calls.length, 0, "un identifiant mal formé n'atteint jamais Stripe");

    assert.deepEqual(await recovery.recoverPurchase(stranger.id), { status: "unverified" });
    assert.deepEqual(await recovery.recoverPurchase(unpaid.id), { status: "unverified" });
    assert.deepEqual(await recovery.recoverPurchase(deferred.id), { status: "pending" });
    assert.deepEqual(await recovery.recoverPurchase("cs_live_NotInStripe001"), { status: "unavailable" });
    assert.equal(store().accessCodes.length, 0);

    const ready = await recovery.recoverPurchase(paid.id);
    assert.equal(ready.status, "ready");
    store().accessCodes[0].status = "revoked";
    assert.deepEqual(await recovery.recoverPurchase(paid.id), { status: "unverified" });
    assert.deepEqual(await recovery.resendPurchaseEmail(paid.id), { status: "unverified" });
  });
});

test("3. /merci : espace déjà activé ou achat de plus de 48 h → le code n'est PAS rendu en clair, sans création", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_Activated0001", identity: TERMINALE_LIVE });
    mockStripe(t, [paid]);
    const first = await recovery.recoverPurchase(paid.id);
    assert.equal(first.status, "ready");
    store().accessCodes[0].status = "used";
    const again = await recovery.recoverPurchase(paid.id);
    assert.equal(again.status, "hidden");
    assert.equal(again.reason, "activated");
    assert.equal(again.offerId, TERMINALE);
    assert.equal(JSON.stringify(again).includes(first.accessCode), false, "le code ne revient pas au navigateur");
    assert.equal(store().accessCodes.length, 1);
    // Le renvoi d'e-mail reste possible pour un espace activé.
    assert.equal((await recovery.resendPurchaseEmail(paid.id)).status, "sent");

    // Code non activé mais session plus vieille que 48 h : masqué aussi ; juste avant 48 h : affiché.
    resetStore();
    const old = session({ id: "cs_live_OldSession0001", identity: TERMINALE_LIVE, overrides: { created: Math.floor((Date.now() - 48 * 3600 * 1000 - 5000) / 1000) } });
    const recent = session({ id: "cs_live_RecentSess001", identity: TERMINALE_LIVE, overrides: { created: Math.floor((Date.now() - 47 * 3600 * 1000) / 1000) } });
    const missing = session({ id: "cs_live_NoCreated0001", identity: TERMINALE_LIVE, overrides: { created: undefined } });
    mockStripe(t, [old, recent, missing]);
    const oldResult = await recovery.recoverPurchase(old.id);
    assert.equal(oldResult.status, "hidden");
    assert.equal(oldResult.reason, "expired");
    assert.equal(JSON.stringify(oldResult).includes(store().accessCodes[0].code), false);
    assert.equal((await recovery.recoverPurchase(recent.id)).status, "ready");
    assert.equal((await recovery.recoverPurchase(missing.id)).status, "hidden", "âge inconnu : prudence");
  });
});

test("4. renvoi d'e-mail : adresse de la session Stripe seulement, une fois par fenêtre, état d'envoi mis à jour", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_Resend000001", identity: TERMINALE_LIVE, email: "Buyer.QA@Sprintmaths.test" });
    mockStripe(t, [paid]);
    const ready = await recovery.recoverPurchase(paid.id);

    const sent = await recovery.resendPurchaseEmail(paid.id);
    assert.deepEqual(sent, { status: "sent", maskedEmail: "b******@sprintmaths.test" });
    assert.equal(store().emails.length, 1);
    assert.equal(store().emails[0].to, "buyer.qa@sprintmaths.test");
    assert.match(store().emails[0].text, new RegExp(ready.accessCode));
    assert.equal(store().accessCodes[0].email_delivery_status, "sent");

    assert.deepEqual(await recovery.resendPurchaseEmail(paid.id), { status: "too_soon" });
    assert.equal(store().emails.length, 1, "pas de second e-mail dans la fenêtre");

    // Après la fenêtre, un nouveau renvoi passe.
    store().accessCodes[0].email_last_attempt_at = new Date(Date.now() - recovery.MANUAL_RESEND_COOLDOWN_MS - 1000).toISOString();
    assert.equal((await recovery.resendPurchaseEmail(paid.id)).status, "sent");
    assert.equal(store().emails.length, 2);
  });
});

test("4b. renvoi d'e-mail : plafond de 5 renvois au total par code, même en respectant le délai", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_ResendCap0001", identity: TERMINALE_LIVE });
    mockStripe(t, [paid]);
    await recovery.recoverPurchase(paid.id);
    for (let index = 1; index <= recovery.MANUAL_RESEND_MAX_PER_CODE; index += 1) {
      store().accessCodes[0].email_last_attempt_at = new Date(Date.now() - recovery.MANUAL_RESEND_COOLDOWN_MS - 1000).toISOString();
      assert.equal((await recovery.resendPurchaseEmail(paid.id)).status, "sent", `renvoi ${index}`);
    }
    store().accessCodes[0].email_last_attempt_at = new Date(Date.now() - recovery.MANUAL_RESEND_COOLDOWN_MS - 1000).toISOString();
    assert.deepEqual(await recovery.resendPurchaseEmail(paid.id), { status: "limit_reached" });
    assert.equal(store().emails.length, recovery.MANUAL_RESEND_MAX_PER_CODE);
    assert.equal(store().accessCodes[0].email_manual_resend_count, recovery.MANUAL_RESEND_MAX_PER_CODE);
  });
});

test("4c. renvoi d'e-mail : migration du compteur pas encore appliquée → seul le délai s'applique, rien ne casse", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_NoCountCol001", identity: TERMINALE_LIVE });
    mockStripe(t, [paid]);
    await recovery.recoverPurchase(paid.id);
    store().accessCodesNoResendCountColumn = true;
    assert.equal((await recovery.resendPurchaseEmail(paid.id)).status, "sent");
    assert.deepEqual(await recovery.resendPurchaseEmail(paid.id), { status: "too_soon" });
  });
});

const buyerMails = () => store().emails.filter((mail) => mail.to === "parent.qa@sprintmaths.test");

test("4d. course clic « Renvoyer » / webhook : un seul e-mail, quel que soit l'ordre, avec la clé d'idempotence du webhook", async (t) => {
  for (const order of ["simultané", "clic d'abord", "webhook d'abord", "clic en vol", "webhook en vol"]) {
    resetStore();
    await withLive(async () => {
      const paid = session({ id: `cs_live_Race${order.replace(/\W/g, "")}Mail01`, identity: TERMINALE_LIVE });
      mockStripe(t, [paid]);
      await recovery.recoverPurchase(paid.id); // /merci avant le webhook : code créé, envoi « failed », jamais tenté
      assert.equal(store().accessCodes[0].email_delivery_status, "failed");
      assert.equal(store().accessCodes[0].email_last_attempt_at, null);

      let click;
      let hook;
      if (order === "simultané") {
        [click, hook] = await Promise.all([recovery.resendPurchaseEmail(paid.id), POST(signed(eventFor(paid)))]);
      } else if (order === "clic en vol" || order === "webhook en vol") {
        // L'envoi du premier arrive chez Resend lentement : le second démarre pendant ce temps.
        store().emailsSendDelayMs = 40;
        const startClick = () => recovery.resendPurchaseEmail(paid.id);
        const startHook = () => POST(signed(eventFor(paid)));
        const pause = () => new Promise((resolve) => setTimeout(resolve, 10));
        if (order === "clic en vol") {
          const pendingClick = startClick();
          await pause();
          const pendingHook = startHook();
          [click, hook] = await Promise.all([pendingClick, pendingHook]);
        } else {
          const pendingHook = startHook();
          await pause();
          const pendingClick = startClick();
          [hook, click] = await Promise.all([pendingHook, pendingClick]);
        }
        store().emailsSendDelayMs = 0;
      } else if (order === "clic d'abord") {
        click = await recovery.resendPurchaseEmail(paid.id);
        hook = await POST(signed(eventFor(paid)));
      } else {
        hook = await POST(signed(eventFor(paid)));
        click = await recovery.resendPurchaseEmail(paid.id);
      }
      assert.equal(buyerMails().length, 1, `${order} : un seul e-mail (clic ${click.status}, webhook ${hook.status})`);
      assert.ok(["sent", "too_soon"].includes(click.status), `${order} : clic ${click.status}`);
      assert.ok([200, 503].includes(hook.status), `${order} : webhook ${hook.status}`);

      // Stripe rejoue le webhook (503 « en cours » ou doublon) : toujours un seul e-mail, preuve d'envoi posée.
      const replay = await POST(signed(eventFor(paid)));
      assert.equal(replay.status, 200);
      assert.equal(buyerMails().length, 1, `${order} : le rejeu n'envoie rien de plus`);
      assert.equal(store().accessCodes[0].email_delivery_status, "sent");
      const keys = store().resendSendCalls.map((call) => call.idempotencyKey).filter(Boolean);
      assert.ok(keys.every((key) => key === `access-code/${store().accessCodes[0].id}`), `${order} : clé du webhook partout (${keys})`);
    });
  }
});

test("4e. clic sur un envoi « pending » périmé alors que le webhook a déjà envoyé : la clé d'idempotence évite le doublon ; échec d'envoi → « failed »", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_StalePending01", identity: TERMINALE_LIVE });
    mockStripe(t, [paid]);
    await recovery.recoverPurchase(paid.id);
    assert.equal((await POST(signed(eventFor(paid)))).status, 200);
    assert.equal(buyerMails().length, 1);
    // Preuve d'envoi perdue : statut revenu à « pending », tentative vieille de 3 minutes.
    Object.assign(store().accessCodes[0], { email_delivery_status: "pending", email_sent_at: null, email_last_attempt_at: new Date(Date.now() - 3 * 60 * 1000).toISOString() });
    const click = await recovery.resendPurchaseEmail(paid.id);
    assert.equal(click.status, "sent");
    assert.equal(buyerMails().length, 1, "dédupliqué par Resend grâce à la même clé");
    assert.equal(store().resendSendCalls.at(-1).deduplicated, true);
    assert.equal(store().accessCodes[0].email_delivery_status, "sent");

    // Envoi refusé pendant un premier envoi manuel : le statut redevient « failed » (le webhook pourra reprendre).
    resetStore();
    const failing = session({ id: "cs_live_FirstSendFail01", identity: TERMINALE_LIVE });
    mockStripe(t, [failing]);
    await recovery.recoverPurchase(failing.id);
    store().emailsSendError = { name: "application_error", statusCode: 500, message: "boom" };
    store().emailsSendErrorWhen = (payload) => payload.to !== "contact@sprintmaths.com";
    assert.deepEqual(await recovery.resendPurchaseEmail(failing.id), { status: "unavailable" });
    assert.equal(store().accessCodes[0].email_delivery_status, "failed");
  });
});

test("5. renvoi d'e-mail : deux demandes simultanées n'envoient qu'un message", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_Parallel0001", identity: TERMINALE_LIVE });
    mockStripe(t, [paid]);
    await recovery.recoverPurchase(paid.id);
    const results = await Promise.all([recovery.resendPurchaseEmail(paid.id), recovery.resendPurchaseEmail(paid.id)]);
    assert.deepEqual(results.map((entry) => entry.status).sort(), ["sent", "too_soon"]);
    assert.equal(store().emails.length, 1);
  });
});

test("6. renvoi d'e-mail refusé par le service d'envoi : état « failed » conservé, code toujours affichable, alerte interne", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_ResendFail01", identity: TERMINALE_LIVE });
    mockStripe(t, [paid]);
    await recovery.recoverPurchase(paid.id);
    store().emailsSendError = { name: "application_error", statusCode: 500, message: "boom" };
    store().emailsSendErrorWhen = (payload) => payload.to !== "contact@sprintmaths.com";
    assert.deepEqual(await recovery.resendPurchaseEmail(paid.id), { status: "unavailable" });
    assert.equal(store().accessCodes[0].email_delivery_status, "failed");
    const alerts = store().resendAttempts.filter(isAlert);
    assert.equal(alerts.length, 1);
    assert.match(alerts[0].subject, /e-mail du code d'accès en échec/);
    assert.equal((await recovery.recoverPurchase(paid.id)).status, "ready");
  });
});

test("7. webhook : lien de paiement inconnu mais prix/produit connus → accès créé, e-mail envoyé, alerte « lien inconnu » sans adresse dans le sujet", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_NewLink000001", identity: PREMIERE_LIVE, link: "plink_NouveauLienInconnu" });
    mockStripe(t, [paid]);
    const response = await POST(signed(eventFor(paid)));
    assert.equal(response.status, 200);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].offer_id, PREMIERE);
    assert.equal(store().emails.filter((mail) => mail.to === "parent.qa@sprintmaths.test").length, 1);

    const alerts = store().resendAttempts.filter(isAlert);
    assert.equal(alerts.length, 1);
    assert.match(alerts[0].subject, /lien Stripe inconnu/);
    assert.match(alerts[0].subject, /pack_premiere_maths_2027/);
    assert.match(alerts[0].subject, /cs_live_NewLink0…/);
    assert.equal(alerts[0].subject.includes("parent.qa"), false);
    assert.equal(alerts[0].subject.includes(paid.id), false);
    assert.equal(alerts[0].text.includes(paid.id), false, "l'identifiant complet n'est dans aucune alerte");
    assert.match(alerts[0].text, /plink_NouveauLienInconnu/);
  });
});

test("8. webhook : produit connu seul (nouveau prix, nouveau lien) → accès créé ; prix et produit de deux offres → refus et alerte", async (t) => {
  resetStore();
  await withLive(async () => {
    const newPrice = session({ id: "cs_live_NewPrice00001", price: "price_NouveauPrix", product: PREMIERE_LIVE.productId, link: "plink_AutreLien" });
    const conflict = session({ id: "cs_live_Conflict00001", price: TERMINALE_LIVE.priceId, product: PREMIERE_LIVE.productId, link: "plink_AutreLien2" });
    mockStripe(t, [newPrice, conflict]);

    assert.equal((await POST(signed(eventFor(newPrice)))).status, 200);
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().accessCodes[0].offer_id, PREMIERE);

    const refused = await POST(signed(eventFor(conflict)));
    assert.equal(refused.status, 500, "Stripe réessaie : un conflit d'offres n'est jamais ouvert automatiquement");
    assert.equal(store().accessCodes.length, 1);
    assert.equal(store().resendAttempts.filter(isAlert).some((entry) => /sans code d'accès créé/.test(entry.subject)), true);
  });
});

test("9. webhook : paiement réel d'un article inconnu → ignoré (200) avec alerte ; session test ou non payée → pas d'alerte", async (t) => {
  resetStore();
  await withLive(async () => {
    const stranger = session({ id: "cs_live_Unknown000001", price: "price_x", product: "prod_x", link: "plink_x" });
    mockStripe(t, [stranger]);
    const response = await POST(signed(eventFor(stranger)));
    assert.equal(response.status, 200);
    assert.equal(store().accessCodes.length, 0);
    assert.equal(store().resendAttempts.filter(isAlert).length, 1);

    const unpaid = session({ id: "cs_live_UnpaidEvent01", identity: TERMINALE_LIVE, overrides: { payment_status: "unpaid" } });
    const before = store().resendAttempts.length;
    assert.equal((await POST(signed(eventFor(unpaid)))).status, 200);
    assert.equal(store().resendAttempts.length, before);
  });
});

test("10. webhook : e-mail du code en échec → 503 conservé + alerte ; alerte elle-même en échec ou exception → le webhook répond comme avant", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_MailFail00001", identity: TERMINALE_LIVE });
    mockStripe(t, [paid]);
    store().emailsSendError = { name: "application_error", statusCode: 500, message: "down" };
    store().emailsSendErrorWhen = (payload) => payload.to !== "contact@sprintmaths.com";
    const failed = await POST(signed(eventFor(paid)));
    assert.equal(failed.status, 503);
    assert.equal(store().resendAttempts.filter(isAlert).length, 1);
    assert.match(store().resendAttempts.filter(isAlert)[0].subject, /e-mail du code d'accès en échec/);

    // Tout le service d'e-mail est en panne, y compris pour l'alerte : même réponse 503, sans exception.
    resetStore();
    store().emailsSendThrow = new Error("network down");
    const down = await POST(signed(eventFor(paid)));
    assert.equal(down.status, 503);
    assert.deepEqual(await down.json(), { error: "Access code email delivery failed", retryable: true });

    // Succès d'accès + alerte « lien inconnu » en exception : la réponse reste 200.
    resetStore();
    const unknownLink = session({ id: "cs_live_AlertThrows01", identity: PREMIERE_LIVE, link: "plink_Inconnu2" });
    mockStripe(t, [unknownLink]);
    store().emailsSendThrow = new Error("alert transport down");
    store().emailsSendThrowWhen = (payload) => payload.to === "contact@sprintmaths.com";
    const ok = await POST(signed(eventFor(unknownLink)));
    assert.equal(ok.status, 200);
    assert.equal(store().accessCodes[0].email_delivery_status, "sent");
  });
});

test("11. webhook : erreur interne après paiement identifié → 500 conservé + alerte (sans identifiant complet)", async (t) => {
  resetStore();
  await withLive(async () => {
    const paid = session({ id: "cs_live_InternalErr001", identity: TERMINALE_LIVE });
    mockStripe(t, [paid]);
    store().accessCodesInsertError = { code: "XX000", message: "db down" };
    const response = await POST(signed(eventFor(paid)));
    assert.equal(response.status, 500);
    const alerts = store().resendAttempts.filter(isAlert);
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].text.includes(paid.id), false);
    assert.match(alerts[0].text, /cs_live_Internal…/);
  });
});

test("12. résolution : le lien inconnu n'est toléré que sur demande explicite (la route de mesure reste stricte)", () => {
  const unknownLink = session({ id: "cs_live_Strict000001", identity: PREMIERE_LIVE, link: "plink_Inconnu3" });
  assert.deepEqual(resolveOfferFromStripeSession(unknownLink, { mode: "live" }), { ok: false, reason: "unrecognized_offer" });
  const tolerant = resolveOfferFromStripeSession(unknownLink, { mode: "live" }, { allowUnknownPaymentLink: true });
  assert.equal(tolerant.ok, true);
  assert.equal(tolerant.offerId, PREMIERE);
  assert.equal(tolerant.viaUnknownPaymentLink, true);
  // Un lien connu suit le chemin strict habituel, même avec l'option.
  const known = session({ id: "cs_live_Strict000002", identity: PREMIERE_LIVE });
  assert.equal(resolveOfferFromStripeSession(known, { mode: "live" }, { allowUnknownPaymentLink: true }).viaUnknownPaymentLink, undefined);
});

test("13. page /merci : récupération câblée, formulaire réactivable après erreur réseau, session_id jamais journalisé ni mesuré", () => {
  const page = readFileSync(new URL("../../src/app/merci/page.tsx", import.meta.url), "utf8");
  assert.match(page, /recoverPurchaseAccess/);
  assert.match(page, /resendPurchaseAccessEmail/);
  assert.match(page, /withTimeout\(\s*activateBetaAccess/, "l'activation ne peut plus rester bloquée");
  assert.match(page, /catch \{[^}]*setLoading\(false\)/s, "le bouton est réactivé après une exception");
  assert.doesNotMatch(page, /console\.|trackEvent|trackVerified|dataLayer|gtag/i, "aucune journalisation ni mesure depuis la page");
  // L'URL est nettoyée par PurchaseTracker : l'identifiant doit être figé au premier rendu, sinon
  // useSearchParams le perd et la récupération reste bloquée sur « Vérification… ».
  assert.match(page, /const \[sessionId\] = useState\(\(\) => searchParams\.get\("session_id"\)\)/);
  assert.doesNotMatch(page, /n'est\s+ni journalisé ni envoyé à la mesure depuis cette page/, "commentaire périmé retiré");
  assert.match(page, /empreinte/, "le commentaire dit ce qui part réellement vers la mesure");
  assert.match(page, /<PurchaseTracker \/>/);
  assert.match(page, /recovery\.status === "hidden"/);
  assert.match(page, /limit_reached/);
  assert.doesNotMatch(page, /alreadyActivated/);
  for (const file of ["../../src/lib/purchaseRecovery.ts", "../../src/actions/purchaseRecovery.ts"]) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.doesNotMatch(source, /console\.(log|info|warn|error)/, `${file} ne journalise rien`);
  }
});
