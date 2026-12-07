// J122 D01 : purchase serveur GA4 (Measurement Protocol) depuis le webhook Stripe.
// Fakes uniquement : fetch simulé, Supabase/Resend en mémoire, aucun réseau ni secret réel.
import test from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";
import { store } from "./store.mjs";

const { POST } = await import("@/app/api/stripe/webhook/route");
const {
  buildServerPurchasePayload,
  getServerPurchaseSkipReason,
  pseudonymousClientId,
  sendServerPurchaseToGa4,
} = await import("@/lib/ga4MeasurementProtocol");

const WEBHOOK_SECRET = "whsec_qa_dummy_secret";
const FAKE_API_SECRET = "qa_fake_mp_secret_DoNotLog";
const EMAIL = "qa+parent@sprintmaths.test";
const stripe = new Stripe("sk_test_dummy");
let seq = 0;

function liveEvent({ livemode = true, sessionId, amount = 3900, currency = "eur" } = {}) {
  seq += 1;
  const id = sessionId ?? `cs_live_J122mp${seq}`;
  return {
    id: `evt_${id}`,
    type: "checkout.session.completed",
    livemode,
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id,
        object: "checkout.session",
        livemode,
        payment_status: "paid",
        customer: "cus_PrivateCustomer42",
        customer_details: { email: EMAIL, name: "Parent Prive" },
        customer_email: null,
        payment_intent: "pi_live_Private42",
        amount_total: amount,
        currency,
      },
    },
  };
}

function signed(eventObj) {
  const payload = JSON.stringify(eventObj);
  return new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "stripe-signature": stripe.webhooks.generateTestHeaderString({ payload, secret: WEBHOOK_SECRET }),
    },
    body: payload,
  });
}

// null = variable absente (une valeur par défaut ne s'appliquerait pas à undefined explicite sinon).
function setEnv({ secret = FAKE_API_SECRET, vercelEnv = "production" } = {}) {
  if (secret === null) delete process.env.GA4_MEASUREMENT_PROTOCOL_API_SECRET;
  else process.env.GA4_MEASUREMENT_PROTOCOL_API_SECRET = secret;
  if (vercelEnv === null) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = vercelEnv;
}

function captureLogs(t) {
  const lines = [];
  for (const level of ["info", "warn", "error", "log"]) {
    t.mock.method(console, level, (...args) => lines.push(JSON.stringify(args)));
  }
  return lines;
}

async function runWebhook(t, eventObj, fetchImpl = async () => new Response(null, { status: 204 })) {
  const fetchMock = t.mock.method(globalThis, "fetch", fetchImpl);
  const emailsBefore = store().emails.length;
  const codesBefore = store().accessCodes.length;
  const response = await POST(signed(eventObj));
  return {
    response,
    body: await response.json(),
    fetchMock,
    newEmails: store().emails.length - emailsBefore,
    newCodes: store().accessCodes.length - codesBefore,
  };
}

test("secret absent -> aucun appel GA4, code et email inchangés", async (t) => {
  setEnv({ secret: null });
  const logs = captureLogs(t);
  const r = await runWebhook(t, liveEvent());
  assert.equal(r.response.status, 200);
  assert.equal(r.body.accessCodeCreated, true);
  assert.equal(r.body.emailSent, true);
  assert.equal(r.newCodes, 1);
  assert.equal(r.newEmails, 1);
  assert.equal(r.fetchMock.mock.callCount(), 0);
  assert.ok(logs.some((l) => l.includes("ga4_mp_skipped") && l.includes("no_api_secret")));
  t.diagnostic(`journal: secret absent -> fetch appelé ${r.fetchMock.mock.callCount()} fois`);
});

test("secret vide ou espaces -> aucun appel", async (t) => {
  setEnv({ secret: "   " });
  const r = await runWebhook(t, liveEvent());
  assert.equal(r.response.status, 200);
  assert.equal(r.fetchMock.mock.callCount(), 0);
});

test("mode test Stripe (livemode false) -> aucun appel", async (t) => {
  setEnv();
  const r = await runWebhook(t, liveEvent({ livemode: false, sessionId: "cs_test_J122mpTestMode" }));
  assert.equal(r.response.status, 200);
  assert.equal(r.newEmails, 1);
  assert.equal(r.fetchMock.mock.callCount(), 0);
});

test("hors production (preview, développement, VERCEL_ENV absent) -> aucun appel", async (t) => {
  for (const vercelEnv of ["preview", "development", null]) {
    setEnv({ vercelEnv });
    const r = await runWebhook(t, liveEvent());
    assert.equal(r.response.status, 200);
    assert.equal(r.newEmails, 1);
    assert.equal(r.fetchMock.mock.callCount(), 0, `VERCEL_ENV=${vercelEnv}`);
    r.fetchMock.mock.restore();
  }
});

test("nominal -> un seul appel, URL/paramètres attendus, valeur et devise justes, aucune PII", async (t) => {
  setEnv();
  const logs = captureLogs(t);
  const ev = liveEvent({ sessionId: "cs_live_J122mpNominal" });
  const r = await runWebhook(t, ev);
  assert.equal(r.response.status, 200);
  assert.deepEqual(r.body, { received: true, accessCodeCreated: true, duplicate: false, emailSent: true });
  assert.equal(r.newEmails, 1);
  assert.equal(r.fetchMock.mock.callCount(), 1);

  const [url, init] = r.fetchMock.mock.calls[0].arguments;
  const u = new URL(url);
  assert.equal(`${u.origin}${u.pathname}`, "https://region1.google-analytics.com/mp/collect");
  assert.equal(u.searchParams.get("measurement_id"), "G-761C7Z47JG");
  assert.equal(u.searchParams.get("api_secret"), FAKE_API_SECRET);
  assert.equal(init.method, "POST");
  assert.ok(init.signal instanceof AbortSignal);

  const body = JSON.parse(init.body);
  assert.match(body.client_id, /^\d+\.\d+$/);
  assert.equal(body.client_id, pseudonymousClientId(ev.data.object.id));
  assert.ok(!body.client_id.includes(ev.data.object.id));
  assert.deepEqual(body.consent, { ad_user_data: "DENIED", ad_personalization: "DENIED" });
  assert.equal(body.timestamp_micros, ev.created * 1_000_000);
  assert.equal(body.events.length, 1);
  const { name, params } = body.events[0];
  assert.equal(name, "purchase");
  assert.equal(params.transaction_id, "cs_live_J122mpNominal");
  assert.equal(params.value, 39);
  assert.equal(params.currency, "EUR");
  assert.deepEqual(params.items, [{
    item_id: "pack_revision_express_bac_2027",
    item_name: "Pack Révision Express Bac Maths 2027",
    price: 39,
    quantity: 1,
  }]);

  const code = store().accessCodes.find((row) => row.stripe_session_id === "cs_live_J122mpNominal").code;
  for (const forbidden of [EMAIL, "Parent Prive", "cus_PrivateCustomer42", "pi_live_Private42", code, "@"]) {
    assert.ok(!init.body.includes(forbidden), `corps sans ${forbidden}`);
  }
  assert.ok(logs.some((l) => l.includes("ga4_mp_sent") && l.includes("204")));
  assert.ok(logs.every((l) => !l.includes(FAKE_API_SECRET) && !l.includes("mp/collect")), "journal sans secret ni URL");
  t.mock.restoreAll();
  t.diagnostic(`journal: nominal -> fetch appelé ${r.fetchMock.mock.callCount()} fois ; corps = ${init.body.length} octets`);
});

test("rejeu du même évènement -> aucun second appel ni second email", async (t) => {
  setEnv();
  const ev = liveEvent({ sessionId: "cs_live_J122mpReplay" });
  const first = await runWebhook(t, ev);
  assert.equal(first.fetchMock.mock.callCount(), 1);
  first.fetchMock.mock.restore();
  const replay = await runWebhook(t, ev);
  assert.equal(replay.response.status, 200);
  assert.deepEqual(replay.body, { received: true, duplicate: true });
  assert.equal(replay.fetchMock.mock.callCount(), 0);
  assert.equal(replay.newEmails, 0);
  assert.equal(replay.newCodes, 0);
});

test("rejeu avec RESEND_ACCESS_CODE_ON_DUPLICATE=true -> email renvoyé mais aucun appel GA4", async (t) => {
  setEnv();
  const ev = liveEvent({ sessionId: "cs_live_J122mpResend" });
  (await runWebhook(t, ev)).fetchMock.mock.restore();
  process.env.RESEND_ACCESS_CODE_ON_DUPLICATE = "true";
  try {
    const replay = await runWebhook(t, ev);
    assert.equal(replay.response.status, 200);
    assert.equal(replay.body.duplicate, true);
    assert.equal(replay.newEmails, 1);
    assert.equal(replay.fetchMock.mock.callCount(), 0);
  } finally {
    delete process.env.RESEND_ACCESS_CODE_ON_DUPLICATE;
  }
});

test("fetch rejeté -> webhook 200, email envoyé, échec journalisé sans secret", async (t) => {
  setEnv();
  const logs = captureLogs(t);
  const r = await runWebhook(t, liveEvent(), async () => { throw new TypeError("fetch failed " + FAKE_API_SECRET); });
  assert.equal(r.response.status, 200);
  assert.equal(r.body.emailSent, true);
  assert.equal(r.newEmails, 1);
  assert.equal(r.fetchMock.mock.callCount(), 1);
  assert.ok(logs.some((l) => l.includes("ga4_mp_failed") && l.includes("network_error")));
  assert.ok(logs.every((l) => !l.includes(FAKE_API_SECRET)));
});

test("réponse non 2xx -> webhook 200, email envoyé, aucun nouvel essai", async (t) => {
  setEnv();
  const logs = captureLogs(t);
  const r = await runWebhook(t, liveEvent(), async () => new Response("bad", { status: 500 }));
  assert.equal(r.response.status, 200);
  assert.equal(r.newEmails, 1);
  assert.equal(r.fetchMock.mock.callCount(), 1);
  assert.ok(logs.some((l) => l.includes("ga4_mp_failed") && l.includes("http_error") && l.includes("500")));
});

test("délai dépassé -> abandon borné (≤ 3 s), webhook 200 et email envoyé", async (t) => {
  setEnv();
  const logs = captureLogs(t);
  const hang = (_url, init) => new Promise((_resolve, reject) => {
    init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
  });
  const started = Date.now();
  const r = await runWebhook(t, liveEvent(), hang);
  const elapsed = Date.now() - started;
  assert.equal(r.response.status, 200);
  assert.equal(r.body.emailSent, true);
  assert.equal(r.newEmails, 1);
  assert.ok(elapsed < 3000, `durée ${elapsed} ms`);
  assert.ok(logs.some((l) => l.includes("ga4_mp_failed") && l.includes("timeout")));
  t.mock.restoreAll();
  t.diagnostic(`journal: délai dépassé -> webhook rendu en ${elapsed} ms`);
});

test("unitaire : motifs d'inertie et garde-fous de valeur", () => {
  const env = { GA4_MEASUREMENT_PROTOCOL_API_SECRET: "x", VERCEL_ENV: "production" };
  const ev = { livemode: true, created: 1 };
  const s = { id: "cs_live_abc", amount_total: 3900, currency: "eur", payment_status: "paid" };
  assert.equal(getServerPurchaseSkipReason(ev, s, env), null);
  assert.equal(getServerPurchaseSkipReason(ev, s, { ...env, GA4_MEASUREMENT_PROTOCOL_API_SECRET: undefined }), "no_api_secret");
  assert.equal(getServerPurchaseSkipReason(ev, s, { ...env, VERCEL_ENV: "preview" }), "not_production");
  assert.equal(getServerPurchaseSkipReason({ ...ev, livemode: false }, s, env), "stripe_test_mode");
  assert.equal(getServerPurchaseSkipReason(ev, { ...s, id: "cs_test_abc" }, env), "invalid_transaction_id");
  assert.equal(getServerPurchaseSkipReason(ev, { ...s, payment_status: "unpaid" }, env), "not_paid");
  for (const amount_total of [0, -1, null, 39.5]) {
    assert.equal(getServerPurchaseSkipReason(ev, { ...s, amount_total }, env), "invalid_amount");
  }
  assert.equal(getServerPurchaseSkipReason(ev, { ...s, currency: "usd" }, env), "unsupported_currency");
  // Remise Stripe : la valeur suit amount_total, pas le prix catalogue.
  assert.equal(buildServerPurchasePayload(ev, { ...s, amount_total: 2900 }).events[0].params.value, 29);
  // Évènement de plus de 71 h : pas d'horodatage rétroactif refusé par GA4.
  const old = buildServerPurchasePayload({ livemode: true, created: 1_000 }, s, 1_000_000 * 1000);
  assert.equal(old.timestamp_micros, undefined);
  assert.equal(pseudonymousClientId("cs_live_abc"), pseudonymousClientId("cs_live_abc"));
  assert.notEqual(pseudonymousClientId("cs_live_abc"), pseudonymousClientId("cs_live_abd"));
});

test("unitaire : sendServerPurchaseToGa4 ne lève jamais, même si le fetch lève de façon synchrone", async () => {
  const result = await sendServerPurchaseToGa4({
    event: { livemode: true, created: Math.floor(Date.now() / 1000) },
    session: { id: "cs_live_sync", amount_total: 3900, currency: "eur", payment_status: "paid" },
    env: { GA4_MEASUREMENT_PROTOCOL_API_SECRET: "x", VERCEL_ENV: "production" },
    fetchImpl: () => { throw new Error("sync"); },
  });
  assert.deepEqual(result, { status: "failed", reason: "network_error" });
});
