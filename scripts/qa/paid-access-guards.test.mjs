// Suite hors ligne des droits payants (cookie de session signé, garde serveur,
// activation transactionnelle, reconnexion, isolation Première / Terminale / legacy).
// Aucun appel réseau : Supabase, next/headers, next/navigation et react sont des fakes.
//
//   node --import ./scripts/qa/register.mjs ./scripts/qa/paid-access-guards.test.mjs
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { register } from "node:module";
import { afterEach, beforeEach, describe, it } from "node:test";

// Hooks additionnels, chaînés après ceux de register.mjs (alias @/, server-only).
register("./hooks-access.mjs", import.meta.url);

const { db, resetDb } = await import("./fake-access-supabase.mjs");
const { jar, resetJar, RedirectSignal } = await import("./fake-next-runtime.mjs");
const nav = await import("@/lib/accessNavigation");
const session = await import("@/lib/appSession");
const guards = await import("@/lib/paidAccess");
const actions = await import("@/actions/beta");

const PREMIERE = "pack_premiere_maths_2027";
const TERMINALE = "pack_revision_express_bac_2027";
const SECRET = "qa-session-secret-0123456789-abcdefghijklmnopqrstuvwxyz";
const OTHER_SECRET = "autre-secret-qa-0123456789-abcdefghijklmnopqrstuvwxyz";
const NOW = 1_800_000_000;
const COOKIE = session.APP_SESSION_COOKIE_NAME;

const savedEnv = { ...process.env };
let ipSeq = 0;

function setEnv(patch) {
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

beforeEach(() => {
  resetDb();
  resetJar();
  process.env = { ...savedEnv };
  setEnv({ APP_SESSION_SECRET: SECRET, VERCEL_ENV: undefined, NODE_ENV: "test" });
  // Une adresse par test : le limiteur de tentatives est global au processus.
  jar().headers.set("x-forwarded-for", `10.1.${Math.floor(++ipSeq / 250)}.${ipSeq % 250}`);
});

afterEach(() => {
  process.env = { ...savedEnv };
});

function seedCode(overrides = {}) {
  const row = {
    id: randomUUID(),
    code: `MATH-${randomUUID().slice(0, 4).toUpperCase()}`,
    parent_email: "parent@example.test",
    source: "stripe",
    offer_id: null,
    status: "unused",
    used_at: null,
    beta_access_id: null,
    ...overrides,
  };
  db().accessCodes.push(row);
  return row;
}

function seedUsed(offerId, overrides = {}) {
  const betaId = randomUUID();
  const code = seedCode({ offer_id: offerId, status: "used", beta_access_id: betaId, ...overrides });
  db().betaAccess.push({
    id: betaId,
    parent_email: code.parent_email ?? "parent@example.test",
    student_pseudo: "Léa",
    exam_goal: offerId === PREMIERE ? "bac-premiere" : offerId === TERMINALE ? "terminale" : "terminale",
    current_level: "medium",
    access_code: code.code,
  });
  return { code, betaId };
}

function tokenFor(betaId, codeId, extra = {}) {
  return session.signAppSessionToken({
    betaAccessId: betaId,
    accessCodeId: codeId,
    nowSeconds: NOW,
    ...extra,
  });
}

// Forge un jeton correctement signé avec un contenu arbitraire (test de validation du contenu).
function craft(payload, secret = SECRET) {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = createHmac("sha256", Buffer.from(secret, "utf8"))
    .update(`v1.${encoded}`, "utf8")
    .digest("base64url");
  return `v1.${encoded}.${signature}`;
}

const form = (overrides = {}) => ({
  parentEmail: "parent@example.test",
  studentPseudo: "Léa",
  currentLevel: "medium",
  accessCode: "",
  ...overrides,
});

const sessionCookie = () => jar().cookies.get(COOKIE)?.value;

async function redirectOf(promise) {
  try {
    await promise;
  } catch (error) {
    if (error instanceof RedirectSignal) return error.url;
    throw error;
  }
  return null;
}

// ---------------------------------------------------------------------------
describe("cookie de session : création et vérification", () => {
  const sub = randomUUID();
  const aid = randomUUID();

  it("aller-retour : le jeton ne contient ni code, ni e-mail, ni secret", () => {
    const token = tokenFor(sub, aid);
    const result = session.verifyAppSessionToken(token, { nowSeconds: NOW + 10 });
    assert.equal(result.valid, true);
    assert.deepEqual(Object.keys(result.session).sort(), ["aid", "exp", "iat", "sub", "v"]);
    assert.equal(result.session.sub, sub);
    assert.equal(result.session.aid, aid);
    assert.equal(result.session.exp - result.session.iat, session.APP_SESSION_TTL_SECONDS);
    const decoded = Buffer.from(token.split(".")[1], "base64url").toString("utf8");
    assert.doesNotMatch(decoded, /@|MATH-|secret/i);
    assert.equal(token.includes(SECRET), false);
  });

  it("APP_SESSION_SECRET absent, vide ou trop court : échec fermé", () => {
    for (const secret of [undefined, "", "   ", "x".repeat(31), `  ${"y".repeat(31)}  `]) {
      setEnv({ APP_SESSION_SECRET: secret });
      assert.equal(session.isAppSessionConfigured(), false, JSON.stringify(secret));
      assert.equal(tokenFor(sub, aid), null);
    }
    setEnv({ APP_SESSION_SECRET: "z".repeat(32) });
    assert.equal(session.isAppSessionConfigured(), true);
    // Un jeton valide ne se vérifie jamais sans secret exploitable.
    const token = tokenFor(sub, aid);
    setEnv({ APP_SESSION_SECRET: undefined });
    assert.deepEqual(session.verifyAppSessionToken(token, { nowSeconds: NOW }), {
      valid: false,
      reason: "misconfigured",
    });
  });

  it("refuse les identifiants non UUID et les durées hors bornes à la signature", () => {
    assert.equal(tokenFor("pas-un-uuid", aid), null);
    assert.equal(tokenFor(sub, "' OR 1=1 --"), null);
    assert.equal(tokenFor(sub, aid, { ttlSeconds: 0 }), null);
    assert.equal(tokenFor(sub, aid, { ttlSeconds: -5 }), null);
    assert.equal(tokenFor(sub, aid, { ttlSeconds: session.APP_SESSION_TTL_SECONDS + 1 }), null);
    assert.equal(tokenFor(sub, aid, { nowSeconds: 0 }), null);
  });

  it("jeton absent, vide ou de type inattendu : missing", () => {
    for (const token of [undefined, null, "", 42, {}]) {
      assert.deepEqual(session.verifyAppSessionToken(token, { nowSeconds: NOW }), {
        valid: false,
        reason: "missing",
      });
    }
  });

  it("altération du contenu, de la signature ou de la version : refusé", () => {
    const token = tokenFor(sub, aid);
    const [version, payload, signature] = token.split(".");
    const other = Buffer.from(
      JSON.stringify({ v: 1, sub, aid: randomUUID(), iat: NOW, exp: NOW + 1000 }),
    ).toString("base64url");
    // Altère un caractère au milieu (jamais le dernier : les 2 derniers bits du 43e
// caractère base64url sont du remplissage et ne changent pas les octets décodés).
const mid = Math.floor(signature.length / 2);
    const flipped = signature.slice(0, mid) + (signature[mid] === "A" ? "B" : "A") + signature.slice(mid + 1);
    const cases = {
      payload_swapped: `${version}.${other}.${signature}`,
      signature_flipped: `${version}.${payload}.${flipped}`,
      signature_truncated: `${version}.${payload}.${signature.slice(0, 10)}`,
      version_changed: `v2.${payload}.${signature}`,
      two_parts: `${payload}.${signature}`,
      four_parts: `${token}.extra`,
      non_base64: `${version}.${payload}.${signature}$`,
      empty_signature: `${version}.${payload}.`,
      alg_none_style: `${version}.${payload}.`,
      padding_variant: `${version}.${payload}.${signature}=`,
    };
    for (const [label, candidate] of Object.entries(cases)) {
      const result = session.verifyAppSessionToken(candidate, { nowSeconds: NOW });
      assert.equal(result.valid, false, label);
    }
    assert.equal(
      session.verifyAppSessionToken(cases.payload_swapped, { nowSeconds: NOW }).reason,
      "invalid_signature",
    );
    assert.equal(
      session.verifyAppSessionToken(cases.signature_flipped, { nowSeconds: NOW }).reason,
      "invalid_signature",
    );
  });

  it("jeton signé avec un autre secret (cookie falsifié) : invalid_signature", () => {
    const forged = craft({ v: 1, sub, aid, iat: NOW, exp: NOW + 1000 }, OTHER_SECRET);
    assert.deepEqual(session.verifyAppSessionToken(forged, { nowSeconds: NOW }), {
      valid: false,
      reason: "invalid_signature",
    });
  });

  it("expiration : valide jusqu'à exp - 1 s, expiré à exp", () => {
    const token = tokenFor(sub, aid, { ttlSeconds: 100 });
    assert.equal(session.verifyAppSessionToken(token, { nowSeconds: NOW + 99 }).valid, true);
    assert.deepEqual(session.verifyAppSessionToken(token, { nowSeconds: NOW + 100 }), {
      valid: false,
      reason: "expired",
    });
    assert.equal(session.verifyAppSessionToken(token, { nowSeconds: NOW + 10_000 }).reason, "expired");
  });

  it("émission dans le futur : tolérance de 60 s seulement", () => {
    const token = tokenFor(sub, aid);
    assert.equal(
      session.verifyAppSessionToken(token, { nowSeconds: NOW - session.APP_SESSION_MAX_CLOCK_SKEW_SECONDS }).valid,
      true,
    );
    assert.equal(
      session.verifyAppSessionToken(token, { nowSeconds: NOW - session.APP_SESSION_MAX_CLOCK_SKEW_SECONDS - 1 }).reason,
      "malformed",
    );
  });

  it("contenu forgé mais correctement signé (secret compromis ou bug) : rejeté sur la forme", () => {
    const base = { v: 1, sub, aid, iat: NOW, exp: NOW + 1000 };
    const bad = {
      extra_key: { ...base, admin: true },
      missing_key: { v: 1, sub, aid, iat: NOW },
      version: { ...base, v: 2 },
      sub_not_uuid: { ...base, sub: "../../etc/passwd" },
      aid_number: { ...base, aid: 12 },
      iat_string: { ...base, iat: String(NOW) },
      iat_float: { ...base, iat: NOW + 0.5 },
      iat_negative: { ...base, iat: -1, exp: 10 },
      exp_before_iat: { ...base, exp: NOW - 1 },
      ttl_too_long: { ...base, exp: NOW + session.APP_SESSION_TTL_SECONDS + 1 },
      array: [base],
      string: "x",
      null: null,
    };
    for (const [label, payload] of Object.entries(bad)) {
      const result = session.verifyAppSessionToken(craft(payload), { nowSeconds: NOW + 5 });
      assert.deepEqual(result, { valid: false, reason: "malformed" }, label);
    }
    // Contrôle : le même gabarit conforme passe.
    assert.equal(session.verifyAppSessionToken(craft(base), { nowSeconds: NOW + 5 }).valid, true);
    // Payload non JSON, signé.
    const raw = Buffer.from("pas du json").toString("base64url");
    const sig = createHmac("sha256", Buffer.from(SECRET)).update(`v1.${raw}`).digest("base64url");
    assert.equal(session.verifyAppSessionToken(`v1.${raw}.${sig}`, { nowSeconds: NOW }).reason, "malformed");
  });

  it("jeton démesuré : refusé avant tout calcul", () => {
    assert.equal(session.verifyAppSessionToken("v1." + "a".repeat(2000) + ".b", { nowSeconds: NOW }).reason, "malformed");
  });

  it("comparaison de signature à temps constant (timingSafeEqual)", () => {
    const source = readFileSync(new URL("../../src/lib/appSession.ts", import.meta.url), "utf8");
    assert.match(source, /timingSafeEqual\(providedSig, expectedSig\)/);
    assert.match(source, /createHmac\("sha256"/);
    assert.doesNotMatch(source, /signatureEncoded\s*===|===\s*signatureEncoded|expected\w*\s*===\s*provided/);
  });
});

describe("cookie de session : attributs et écriture", () => {
  const sub = randomUUID();
  const aid = randomUUID();

  it("HttpOnly, SameSite=Lax, path=/, durée 30 jours ; Secure en production Vercel et preview", () => {
    const expires = NOW + session.APP_SESSION_TTL_SECONDS;
    const prod = session.getAppSessionCookieOptions(expires, NOW, { VERCEL_ENV: "production" });
    assert.equal(prod.httpOnly, true);
    assert.equal(prod.sameSite, "lax");
    assert.equal(prod.secure, true);
    assert.equal(prod.path, "/");
    assert.equal(prod.maxAge, session.APP_SESSION_TTL_SECONDS);
    assert.equal(prod.expires.getTime(), expires * 1000);
    assert.equal(session.getAppSessionCookieOptions(expires, NOW, { VERCEL_ENV: "preview" }).secure, true);
    assert.equal(session.getAppSessionCookieOptions(expires, NOW, { VERCEL_ENV: "development" }).secure, false);
    assert.equal(session.getAppSessionCookieOptions(expires, NOW, { NODE_ENV: "production" }).secure, true);
    assert.equal(session.getAppSessionCookieOptions(expires, NOW, { NODE_ENV: "development" }).secure, false);
    assert.equal(session.getAppSessionCookieOptions(expires, expires + 5, {}).maxAge, 0);
  });

  it("setAppSessionCookie écrit un jeton vérifiable avec les bons attributs", async () => {
    setEnv({ VERCEL_ENV: "production" });
    const result = await session.setAppSessionCookie({ betaAccessId: sub, accessCodeId: aid });
    assert.equal(result.ok, true);
    const written = jar().setCalls.at(-1);
    assert.equal(written.name, COOKIE);
    assert.equal(written.options.httpOnly, true);
    assert.equal(written.options.sameSite, "lax");
    assert.equal(written.options.secure, true);
    const verified = session.verifyAppSessionToken(written.value);
    assert.equal(verified.valid, true);
    assert.equal(verified.session.sub, sub);
  });

  it("setAppSessionCookie : secret manquant, identifiant invalide, écriture impossible", async () => {
    setEnv({ APP_SESSION_SECRET: undefined });
    assert.deepEqual(await session.setAppSessionCookie({ betaAccessId: sub, accessCodeId: aid }), {
      ok: false,
      reason: "misconfigured",
    });
    setEnv({ APP_SESSION_SECRET: SECRET });
    assert.deepEqual(await session.setAppSessionCookie({ betaAccessId: "dev-beta-id-abc", accessCodeId: aid }), {
      ok: false,
      reason: "invalid_subject",
    });
    jar().failSet = true;
    assert.deepEqual(await session.setAppSessionCookie({ betaAccessId: sub, accessCodeId: aid }), {
      ok: false,
      reason: "cookie_write_failed",
    });
    assert.equal(jar().cookies.size, 0);
  });

  it("clearAppSessionCookie expire le cookie ; readAppSessionCookie lit, ou échoue fermé", async () => {
    await session.setAppSessionCookie({ betaAccessId: sub, accessCodeId: aid });
    assert.equal((await session.readAppSessionCookie()).valid, true);
    assert.equal(await session.clearAppSessionCookie(), true);
    assert.equal(jar().setCalls.at(-1).options.maxAge, 0);
    assert.deepEqual(await session.readAppSessionCookie(), { valid: false, reason: "missing" });
    jar().failRead = true;
    assert.deepEqual(await session.readAppSessionCookie(), { valid: false, reason: "missing" });
    jar().failSet = true;
    assert.equal(await session.clearAppSessionCookie(), false);
  });
});

// ---------------------------------------------------------------------------
describe("redirections sûres (accessNavigation)", () => {
  it("sanitizeAppReturnPath ne laisse passer que des chemins /app internes", () => {
    const ok = ["/app", "/app/premiere", "/app/premiere/sujets-blancs/sujet_1", "/app/progression", "/APP/Premiere"];
    for (const path of ok) assert.equal(nav.sanitizeAppReturnPath(path), path, path);
    assert.equal(nav.sanitizeAppReturnPath("  /app/premiere  "), "/app/premiere");

    const refused = [
      "//evil.example",
      "///evil.example",
      "https://evil.example",
      "http://evil.example/app",
      "/\\evil.example",
      "\\\\evil.example",
      "javascript:alert(1)",
      "data:text/html,x",
      "evil.example/app",
      "app/premiere",
      "/apple",
      "/application",
      "/app/../admin",
      "/app/./premiere",
      "/app//premiere",
      "/app/premiere/",
      "/app/%2e%2e/admin",
      "/app/%2F/evil",
      "/app/premiere?next=//evil.example",
      "/app/premiere#x",
      "/app/premiere\n/evil",
      "/app/premiere\r\nSet-Cookie: a=b",
      "/app/pre miere",
      "/app/premiere‮",
      "/admin",
      "/connexion",
      "/",
      "",
      "   ",
      "/app/" + "a".repeat(250),
    ];
    for (const path of refused) assert.equal(nav.sanitizeAppReturnPath(path), null, JSON.stringify(path));
    for (const value of [null, undefined, 12, {}, ["/app"]]) {
      assert.equal(nav.sanitizeAppReturnPath(value), null);
    }
  });

  it("resolvePostAuthRedirect : /app/premiere réservé au code Première, jamais d'open redirect", () => {
    const resolve = nav.resolvePostAuthRedirect;
    assert.deepEqual(resolve({ requestedNext: "/app/premiere", offerId: PREMIERE }), {
      destination: "/app/premiere",
      blockedPaidTarget: false,
    });
    assert.deepEqual(resolve({ requestedNext: "/app/premiere/x", offerId: PREMIERE }), {
      destination: "/app/premiere/x",
      blockedPaidTarget: false,
    });
    for (const offerId of [TERMINALE, null, "legacy_any", undefined]) {
      assert.deepEqual(resolve({ requestedNext: "/app/premiere", offerId }), {
        destination: "/app",
        blockedPaidTarget: true,
      });
      assert.deepEqual(resolve({ requestedNext: "/APP/PREMIERE/x", offerId }), {
        destination: "/app",
        blockedPaidTarget: true,
      });
    }
    // Destination absente ou refusée (open redirect) : défaut propre à l'offre.
    assert.deepEqual(resolve({ requestedNext: "//evil.example", offerId: PREMIERE }), {
      destination: "/app/premiere/entrainement",
      blockedPaidTarget: false,
    });
    assert.deepEqual(resolve({ requestedNext: "//evil.example", offerId: TERMINALE }), {
      destination: "/app",
      blockedPaidTarget: false,
    });
    assert.deepEqual(resolve({ requestedNext: "https://evil.example/app", offerId: null }), {
      destination: "/app",
      blockedPaidTarget: false,
    });
    assert.deepEqual(resolve({ offerId: PREMIERE }), {
      destination: "/app/premiere/entrainement",
      blockedPaidTarget: false,
    });
    assert.deepEqual(resolve({ requestedNext: null, offerId: PREMIERE }), {
      destination: "/app/premiere/entrainement",
      blockedPaidTarget: false,
    });
    for (const offerId of [null, undefined, "legacy_any"]) {
      assert.deepEqual(resolve({ offerId }), { destination: "/app", blockedPaidTarget: false });
    }
    assert.deepEqual(resolve({ requestedNext: "/app/progression", offerId: null }), {
      destination: "/app/progression",
      blockedPaidTarget: false,
    });
    assert.deepEqual(resolve({ offerId: TERMINALE }), { destination: "/app", blockedPaidTarget: false });
  });

  it("buildConnexionRedirectUrl : paramètres filtrés et encodés", () => {
    assert.equal(nav.buildConnexionRedirectUrl({}), "/connexion");
    assert.equal(
      nav.buildConnexionRedirectUrl({ returnTo: "/app/premiere", pack: PREMIERE, reason: "revoked" }),
      `/connexion?next=%2Fapp%2Fpremiere&pack=${PREMIERE}&reason=revoked`,
    );
    assert.equal(
      nav.buildConnexionRedirectUrl({ returnTo: "https://evil.example", pack: "x", reason: "<script>" }),
      "/connexion",
    );
    assert.equal(nav.buildConnexionRedirectUrl({ pack: TERMINALE }), `/connexion?pack=${TERMINALE}`);
  });

  it("getConnexionNotice : un message pour chaque motif, aucune injection", () => {
    for (const reason of nav.PAID_ACCESS_REDIRECT_REASONS) {
      const notice = nav.getConnexionNotice({ reason, pack: PREMIERE });
      assert.ok(notice?.title && notice.body, reason);
    }
    assert.equal(nav.getConnexionNotice({}), null);
    assert.equal(nav.getConnexionNotice({ reason: "inconnu" }), null);
    assert.ok(nav.getConnexionNotice({ pack: PREMIERE }));
    const injected = nav.getConnexionNotice({ reason: "<img onerror=1>", pack: "<b>" });
    assert.equal(injected, null);
  });

  it("isPackPremiereRoutePath", () => {
    assert.equal(nav.isPackPremiereRoutePath("/app/premiere"), true);
    assert.equal(nav.isPackPremiereRoutePath("/app/premiere/a-b"), true);
    assert.equal(nav.isPackPremiereRoutePath("/app/premiere-bis"), false);
    assert.equal(nav.isPackPremiereRoutePath("/app"), false);
    assert.equal(nav.isPackPremiereRoutePath("//app/premiere"), false);
  });
});

// ---------------------------------------------------------------------------
describe("garde serveur paidAccess : isolation des offres", () => {
  it("Première : code Première utilisé + session valide → accès, DTO sans donnée sensible", async () => {
    const { code, betaId } = seedUsed(PREMIERE);
    const result = await guards.verifyOfferAccessFromToken(PREMIERE, tokenFor(betaId, code.id), { nowSeconds: NOW + 5 });
    assert.equal(result.allowed, true);
    assert.equal(result.access.offerId, PREMIERE);
    assert.equal(result.access.examGoal, "bac-premiere");
    assert.equal(result.access.studentPseudo, "Léa");
    const dump = JSON.stringify(result.access);
    assert.doesNotMatch(dump, /parent@example|MATH-/);
  });

  it("un code Terminale n'ouvre jamais le Pack Première (et inversement)", async () => {
    const terminale = seedUsed(TERMINALE);
    const premiere = seedUsed(PREMIERE);
    const t = tokenFor(terminale.betaId, terminale.code.id);
    const p = tokenFor(premiere.betaId, premiere.code.id);
    const opts = { nowSeconds: NOW + 5 };
    assert.deepEqual(await guards.verifyOfferAccessFromToken(PREMIERE, t, opts), { allowed: false, reason: "wrong_offer" });
    assert.deepEqual(await guards.verifyOfferAccessFromToken(TERMINALE, p, opts), { allowed: false, reason: "wrong_offer" });
    assert.equal((await guards.verifyOfferAccessFromToken(TERMINALE, t, opts)).allowed, true);
  });

  it("un ancien code (offer_id NULL) n'ouvre aucun pack payant explicite", async () => {
    const legacy = seedUsed(null);
    const token = tokenFor(legacy.betaId, legacy.code.id);
    for (const offer of [PREMIERE, TERMINALE]) {
      assert.deepEqual(await guards.verifyOfferAccessFromToken(offer, token, { nowSeconds: NOW + 5 }), {
        allowed: false,
        reason: "legacy_no_offer",
      });
    }
    // Même si l'objectif stocké est « bac-premiere » (choix libre historique).
    db().betaAccess[0].exam_goal = "bac-premiere";
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, { nowSeconds: NOW + 5 })).reason, "legacy_no_offer");
  });

  it("offre inconnue en base (ex. legacy_any) ou offre demandée inconnue : refus", async () => {
    const odd = seedUsed("legacy_any");
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, tokenFor(odd.betaId, odd.code.id), { nowSeconds: NOW + 5 })).reason, "wrong_offer");
    const ok = seedUsed(PREMIERE);
    const result = await guards.verifyOfferAccessFromToken("pack_inexistant", tokenFor(ok.betaId, ok.code.id), { nowSeconds: NOW + 5 });
    assert.deepEqual(result, { allowed: false, reason: "wrong_offer" });
  });

  it("code révoqué après l'ouverture de session : accès coupé immédiatement", async () => {
    const { code, betaId } = seedUsed(PREMIERE);
    const token = tokenFor(betaId, code.id);
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, { nowSeconds: NOW + 5 })).allowed, true);
    code.status = "revoked";
    assert.deepEqual(await guards.verifyOfferAccessFromToken(PREMIERE, token, { nowSeconds: NOW + 5 }), {
      allowed: false,
      reason: "revoked",
    });
  });

  it("code non activé, supprimé, ou rattaché à un autre espace : refus", async () => {
    const { code, betaId } = seedUsed(PREMIERE);
    const token = tokenFor(betaId, code.id);
    const opts = { nowSeconds: NOW + 5 };

    code.status = "unused";
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, opts)).reason, "not_activated");
    code.status = "used";

    // Le jeton désigne un autre espace que celui lié au code.
    const foreignToken = tokenFor(randomUUID(), code.id);
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, foreignToken, opts)).reason, "not_found");

    // L'espace élève lié a disparu.
    const saved = db().betaAccess.splice(0);
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, opts)).reason, "not_found");
    db().betaAccess.push(...saved);

    // beta_access.access_code ne correspond plus au code (donnée incohérente).
    db().betaAccess[0].access_code = "MATH-ZZZZ";
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, opts)).reason, "not_found");
    db().betaAccess[0].access_code = code.code;

    // Code supprimé.
    db().accessCodes.splice(0);
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, opts)).reason, "not_found");
  });

  it("cookie falsifié, expiré, absent ou secret manquant : refus sans interroger la base", async () => {
    const { code, betaId } = seedUsed(PREMIERE);
    const valid = tokenFor(betaId, code.id);
    const forged = craft({ v: 1, sub: betaId, aid: code.id, iat: NOW, exp: NOW + 1000 }, OTHER_SECRET);
    const expired = tokenFor(betaId, code.id, { ttlSeconds: 60 });
    db().queries.length = 0;

    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, forged, { nowSeconds: NOW + 5 })).reason, "invalid_session");
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, expired, { nowSeconds: NOW + 61 })).reason, "expired_session");
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, undefined, { nowSeconds: NOW + 5 })).reason, "missing_session");
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, "n'importe quoi", { nowSeconds: NOW + 5 })).reason, "invalid_session");
    setEnv({ APP_SESSION_SECRET: undefined });
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, valid, { nowSeconds: NOW + 5 })).reason, "server_misconfigured");
    assert.deepEqual(db().queries, [], "aucune requête SQL avant validation du jeton");
  });

  it("Supabase indisponible ou non configuré : échec fermé", async () => {
    const { code, betaId } = seedUsed(PREMIERE);
    const token = tokenFor(betaId, code.id);
    const opts = { nowSeconds: NOW + 5 };

    db().errors["access_codes.select"] = { code: "08006", message: "down" };
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, opts)).reason, "db_error");
    delete db().errors["access_codes.select"];

    db().errors["beta_access.select"] = { code: "08006", message: "down" };
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, opts)).reason, "db_error");
    delete db().errors["beta_access.select"];

    setEnv({ SUPABASE_SERVICE_ROLE_KEY: undefined });
    assert.equal((await guards.verifyOfferAccessFromToken(PREMIERE, token, opts)).reason, "server_misconfigured");
  });

  it("checkPackPremiereAccess lit le cookie de la requête", async () => {
    const { code, betaId } = seedUsed(PREMIERE);
    assert.equal((await guards.checkPackPremiereAccess()).reason, "missing_session");
    jar().cookies.set(COOKIE, { value: tokenFor(betaId, code.id, { nowSeconds: Math.floor(Date.now() / 1000) }) });
    const result = await guards.checkPackPremiereAccess();
    assert.equal(result.allowed, true);
    assert.equal(result.access.offerId, PREMIERE);
  });

  it("requirePackPremiereAccess : redirige vers /connexion avec motif, sinon renvoie l'accès", async () => {
    const { code, betaId } = seedUsed(PREMIERE);
    const cookieValue = () => tokenFor(betaId, code.id, { nowSeconds: Math.floor(Date.now() / 1000) });

    assert.equal(
      await redirectOf(guards.requirePackPremiereAccess()),
      `/connexion?next=%2Fapp%2Fpremiere&pack=${PREMIERE}&reason=missing_session`,
    );

    jar().cookies.set(COOKIE, { value: "garbage" });
    assert.match(await redirectOf(guards.requirePackPremiereAccess({ returnTo: "/app/premiere/exercices" })), /next=%2Fapp%2Fpremiere%2Fexercices.*reason=invalid_session/);

    // returnTo malveillant : ignoré (pas de next), le motif reste.
    const evil = await redirectOf(guards.requirePackPremiereAccess({ returnTo: "https://evil.example" }));
    assert.doesNotMatch(evil, /evil|next=/);

    jar().cookies.set(COOKIE, { value: cookieValue() });
    code.status = "revoked";
    assert.match(await redirectOf(guards.requirePackPremiereAccess()), /reason=revoked/);
    code.status = "used";

    code.offer_id = TERMINALE;
    assert.match(await redirectOf(guards.requirePackPremiereAccess()), /reason=wrong_offer/);
    code.offer_id = null;
    assert.match(await redirectOf(guards.requirePackPremiereAccess()), /reason=legacy_no_offer/);
    code.offer_id = PREMIERE;

    db().errors["access_codes.select"] = { code: "08006", message: "down" };
    assert.match(await redirectOf(guards.requirePackPremiereAccess()), /reason=unavailable/);
    delete db().errors["access_codes.select"];

    const access = await guards.requirePackPremiereAccess();
    assert.equal(access.offerId, PREMIERE);
  });

  it("mapDenialReasonToRedirectReason : chaque motif aboutit à un motif d'URL valide", () => {
    const reasons = [
      "missing_session", "invalid_session", "expired_session", "server_misconfigured", "db_error",
      "not_found", "not_activated", "revoked", "legacy_no_offer", "wrong_offer",
    ];
    for (const reason of reasons) {
      assert.ok(nav.isPaidAccessRedirectReason(guards.mapDenialReasonToRedirectReason(reason)), reason);
    }
    assert.equal(guards.isOfferSessionRequired(PREMIERE), true);
    assert.equal(guards.isOfferSessionRequired(TERMINALE), false);
    assert.equal(guards.isOfferSessionRequired(null), false);
  });
});

// ---------------------------------------------------------------------------
function activationSuite(mode) {
  describe(`activation et reconnexion (${mode === "rpc" ? "RPC transactionnelle" : "repli sans RPC"})`, () => {
    beforeEach(() => {
      db().rpcMode = mode === "rpc" ? "ok" : "missing";
    });

    const activate = (code, overrides = {}) => actions.activateBetaAccess(form({ accessCode: code.code, ...overrides }));
    const restore = (code, email = "parent@example.test") =>
      actions.restoreBetaAccess({ parentEmail: email, accessCode: code.code });

    it("(a) code Première : objectif imposé, session ouverte, garde Première satisfaite", async () => {
      setEnv({ VERCEL_ENV: "production" });
      const code = seedCode({ offer_id: PREMIERE });
      const result = await activate(code);
      assert.equal(result.success, true, JSON.stringify(result));
      assert.equal(result.examGoal, "bac-premiere");
      assert.equal(result.offerId, PREMIERE);
      assert.equal(result.sessionEstablished, true);
      assert.equal(db().betaAccess.length, 1);
      assert.equal(db().betaAccess[0].exam_goal, "bac-premiere");
      assert.equal(code.status, "used");
      assert.equal(code.beta_access_id, db().betaAccess[0].id);
      const written = jar().setCalls.at(-1);
      assert.equal(written.options.secure, true);
      assert.equal(written.options.httpOnly, true);
      assert.equal(written.options.sameSite, "lax");
      assert.equal((await guards.checkPackPremiereAccess()).allowed, true);
      assert.equal(db().queries.includes("beta_access.insert"), mode === "fallback");
      assert.equal(db().rpcCalls.length, 1);
    });

    it("(a) code Première : objectif explicite identique accepté, autre objectif refusé sans consommer le code", async () => {
      const code = seedCode({ offer_id: PREMIERE });
      for (const goal of ["terminale", "brevet"]) {
        const refused = await activate(code, { examGoal: goal });
        assert.equal(refused.success, false, goal);
        assert.match(refused.message, /Pack Première/);
        assert.equal(code.status, "unused");
        assert.equal(db().betaAccess.length, 0);
        assert.equal(sessionCookie(), undefined);
      }
      assert.equal((await activate(code, { examGoal: "bac-premiere" })).success, true);
    });

    it("(b) code Terminale : objectif terminale, session ouverte mais Pack Première refusé", async () => {
      const code = seedCode({ offer_id: TERMINALE });
      for (const goal of ["bac-premiere", "brevet"]) {
        const refused = await activate(code, { examGoal: goal });
        assert.equal(refused.success, false, goal);
        assert.equal(code.status, "unused");
        assert.equal(db().betaAccess.length, 0);
      }
      const result = await activate(code);
      assert.equal(result.success, true);
      assert.equal(result.examGoal, "terminale");
      assert.equal(result.offerId, TERMINALE);
      assert.equal(result.sessionEstablished, true);
      assert.equal(db().betaAccess[0].exam_goal, "terminale");
      assert.equal((await guards.checkPackPremiereAccess()).reason, "wrong_offer");
      assert.equal((await guards.checkOfferAccess(TERMINALE)).allowed, true);
    });

    it("(c) code historique NULL : fonctionne comme avant, jamais d'accès Première", async () => {
      for (const goal of ["brevet", "terminale", "bac-premiere"]) {
        const code = seedCode({ offer_id: null, source: "manual", parent_email: null });
        const result = await activate(code, { examGoal: goal });
        assert.equal(result.success, true, goal);
        assert.equal(result.examGoal, goal);
        assert.equal(result.offerId, null);
        assert.equal(result.offerLabel, null);
        assert.equal(code.status, "used");
        assert.equal((await guards.checkPackPremiereAccess()).reason, "legacy_no_offer", goal);
      }
    });

    it("(c) code historique NULL sans objectif : refusé, code non consommé", async () => {
      const code = seedCode({ offer_id: null });
      const result = await activate(code);
      assert.equal(result.success, false);
      assert.match(result.message, /sélectionner un objectif/);
      assert.equal(code.status, "unused");
      assert.equal(db().betaAccess.length, 0);
    });

    it("(c) reconnexion d'un ancien code déjà activé avec profil stocké", async () => {
      const { code } = seedUsed(null);
      db().betaAccess[0].exam_goal = "brevet";
      const result = await restore(code);
      assert.equal(result.success, true);
      assert.equal(result.profile.examGoal, "brevet");
      assert.equal(result.profile.offerId, null);
      assert.equal(result.profile.offerLabel, null);
      assert.equal((await guards.checkPackPremiereAccess()).reason, "legacy_no_offer");
    });

    it("code d'accès normalisé : espaces et minuscules acceptés", async () => {
      const code = seedCode({ offer_id: TERMINALE });
      const result = await actions.activateBetaAccess(
        form({ accessCode: `  ${code.code.toLowerCase()}  `, parentEmail: "  PARENT@Example.test " }),
      );
      assert.equal(result.success, true);
      assert.equal(db().betaAccess[0].parent_email, "parent@example.test");
      assert.equal(db().betaAccess[0].access_code, code.code);
    });

    it("(d) parent bi-pack : deux codes, deux espaces, session du dernier code connecté", async () => {
      const premiere = seedCode({ offer_id: PREMIERE });
      const terminale = seedCode({ offer_id: TERMINALE });

      assert.equal((await activate(premiere, { studentPseudo: "Léa" })).success, true);
      assert.equal((await guards.checkPackPremiereAccess()).allowed, true);
      assert.equal((await activate(terminale, { studentPseudo: "Hugo" })).success, true);

      assert.equal(db().betaAccess.length, 2);
      assert.notEqual(premiere.beta_access_id, terminale.beta_access_id);
      assert.notEqual(premiere.code, terminale.code);
      assert.deepEqual(db().betaAccess.map((b) => b.exam_goal).sort(), ["bac-premiere", "terminale"]);

      // Le cookie suit le dernier pack ouvert : la garde Première renvoie vers /connexion.
      assert.equal((await guards.checkPackPremiereAccess()).reason, "wrong_offer");
      assert.match(await redirectOf(guards.requirePackPremiereAccess()), /reason=wrong_offer/);

      // Reconnexion avec le code Première : accès rétabli, profil Première.
      const back = await restore(premiere);
      assert.equal(back.success, true);
      assert.equal(back.profile.offerId, PREMIERE);
      assert.equal(back.profile.examGoal, "bac-premiere");
      assert.equal(back.profile.studentPseudo, "Léa");
      assert.equal((await guards.checkPackPremiereAccess()).allowed, true);

      // Reconnexion avec le code Terminale : profil Terminale, Première de nouveau fermée.
      const other = await restore(terminale);
      assert.equal(other.profile.offerId, TERMINALE);
      assert.equal(other.profile.examGoal, "terminale");
      assert.equal(other.profile.studentPseudo, "Hugo");
      assert.equal((await guards.checkPackPremiereAccess()).reason, "wrong_offer");
    });

    it("code déjà utilisé, révoqué, inconnu, autre e-mail, offre inconnue : refus sans effet", async () => {
      const used = seedUsed(PREMIERE).code;
      const revoked = seedCode({ offer_id: PREMIERE, status: "revoked" });
      const foreign = seedCode({ offer_id: PREMIERE, parent_email: "autre@example.test" });
      const weird = seedCode({ offer_id: "legacy_any" });
      const before = db().betaAccess.length;

      assert.match((await activate(used)).message, /déjà été utilisé/);
      assert.match((await activate(revoked)).message, /révoqué/);
      assert.match((await activate(foreign)).message, /autre email/);
      assert.match((await activate(weird)).message, /non reconnue/);
      assert.match((await actions.activateBetaAccess(form({ accessCode: "MATH-NOPE" }))).message, /invalide/);
      assert.equal(db().betaAccess.length, before);
      assert.equal(foreign.status, "unused");
      assert.equal(weird.status, "unused");
      assert.equal(sessionCookie(), undefined);
    });

    it("entrées invalides : types, longueurs, objectif inconnu", async () => {
      const code = seedCode({ offer_id: TERMINALE });
      const bad = [
        null,
        "texte",
        form({ accessCode: code.code, parentEmail: 42 }),
        form({ accessCode: code.code, parentEmail: "sans-arobase" }),
        form({ accessCode: code.code, parentEmail: `${"a".repeat(250)}@x.fr` }),
        form({ accessCode: code.code, studentPseudo: "" }),
        form({ accessCode: code.code, studentPseudo: "p".repeat(81) }),
        form({ accessCode: code.code, currentLevel: "" }),
        form({ accessCode: "" }),
        form({ accessCode: "A".repeat(65) }),
        form({ accessCode: code.code, examGoal: "doctorat" }),
        form({ accessCode: code.code, examGoal: 7 }),
      ];
      for (const input of bad) {
        const result = await actions.activateBetaAccess(input);
        assert.equal(result.success, false, JSON.stringify(input));
      }
      assert.equal(code.status, "unused");
      assert.equal(db().betaAccess.length, 0);
    });

    it("APP_SESSION_SECRET manquant : Première refusé sans consommer le code ; Terminale et legacy continuent", async () => {
      setEnv({ APP_SESSION_SECRET: undefined });
      const premiere = seedCode({ offer_id: PREMIERE });
      const refused = await activate(premiere);
      assert.equal(refused.success, false);
      assert.match(refused.message, /indisponible/);
      assert.equal(premiere.status, "unused");
      assert.equal(db().betaAccess.length, 0);
      assert.equal(sessionCookie(), undefined);

      const terminale = seedCode({ offer_id: TERMINALE });
      const t = await activate(terminale);
      assert.equal(t.success, true);
      assert.equal(t.sessionEstablished, false);

      const legacy = seedCode({ offer_id: null });
      const l = await activate(legacy, { examGoal: "terminale" });
      assert.equal(l.success, true);
      assert.equal(l.sessionEstablished, false);
      assert.equal(sessionCookie(), undefined);
      assert.equal((await guards.checkPackPremiereAccess()).allowed, false);
    });

    it("APP_SESSION_SECRET trop court : même échec fermé que s'il manquait", async () => {
      setEnv({ APP_SESSION_SECRET: "court" });
      const premiere = seedCode({ offer_id: PREMIERE });
      assert.equal((await activate(premiere)).success, false);
      assert.equal(premiere.status, "unused");
      assert.equal((await activate(seedCode({ offer_id: TERMINALE }))).success, true);
    });

    it("sans secret, un ancien cookie Première est purgé lors d'une connexion legacy", async () => {
      const { code, betaId } = seedUsed(PREMIERE);
      jar().cookies.set(COOKIE, { value: tokenFor(betaId, code.id, { nowSeconds: Math.floor(Date.now() / 1000) }) });
      setEnv({ APP_SESSION_SECRET: undefined });
      assert.equal((await activate(seedCode({ offer_id: null }), { examGoal: "terminale" })).success, true);
      assert.equal(sessionCookie(), undefined);
    });

    it("écriture du cookie impossible : tout pack signale l'espace créé et renvoie vers /connexion (toute la zone /app exige la session)", async () => {
      jar().failSet = true;
      const premiere = seedCode({ offer_id: PREMIERE });
      const result = await activate(premiere);
      assert.equal(result.success, false);
      assert.equal(result.activated, true);
      assert.match(result.message, /Connexion/);
      assert.equal(premiere.status, "used");

      const terminale = seedCode({ offer_id: TERMINALE });
      const t = await activate(terminale);
      assert.equal(t.success, false);
      assert.equal(t.activated, true);
      assert.match(t.message, /Connexion/);
      assert.equal(terminale.status, "used");
    });

    it("double soumission concurrente du même code : une seule activation, aucun espace orphelin", async () => {
      const code = seedCode({ offer_id: PREMIERE });
      const results = await Promise.all([activate(code), activate(code), activate(code)]);
      assert.equal(results.filter((r) => r.success).length, 1, JSON.stringify(results));
      assert.equal(db().betaAccess.length, 1);
      assert.equal(code.beta_access_id, db().betaAccess[0].id);
      assert.equal(code.status, "used");
    });

    it("code révoqué juste avant l'activation : aucun espace créé", async () => {
      const code = seedCode({ offer_id: PREMIERE });
      const pending = activate(code);
      code.status = "revoked";
      const result = await pending;
      assert.equal(result.success, false);
      assert.match(result.message, /révoqué/);
      assert.equal(db().betaAccess.length, 0);
      assert.equal(sessionCookie(), undefined);
    });

    it("reconnexion : e-mail ou code erroné, code non activé, révoqué, offre inconnue", async () => {
      const { code } = seedUsed(PREMIERE);
      assert.match((await restore(code, "intrus@example.test")).message, /ne correspond pas/);
      assert.equal(sessionCookie(), undefined);

      const unused = seedCode({ offer_id: PREMIERE });
      assert.match((await restore(unused)).message, /pas encore été activé/);
      assert.match((await actions.restoreBetaAccess({ parentEmail: "parent@example.test", accessCode: "MATH-NOPE" })).message, /introuvable/);

      const weird = seedUsed("legacy_any").code;
      assert.match((await restore(weird)).message, /non reconnue/);

      code.status = "revoked";
      assert.match((await restore(code)).message, /révoqué/);
      assert.equal(sessionCookie(), undefined);

      for (const input of [null, { parentEmail: 1, accessCode: "x" }, { parentEmail: "x", accessCode: "y" }]) {
        assert.equal((await actions.restoreBetaAccess(input)).success, false);
      }
    });

    it("reconnexion : espace incohérent (code différent, espace absent) refusé", async () => {
      const { code } = seedUsed(PREMIERE);
      db().betaAccess[0].access_code = "MATH-ZZZZ";
      assert.equal((await restore(code)).success, false);
      db().betaAccess.splice(0);
      assert.equal((await restore(code)).success, false);
      assert.equal(sessionCookie(), undefined);
    });

    it("reconnexion Première : secret manquant ou cookie impossible → refus ; legacy/Terminale → succès sans session", async () => {
      const premiere = seedUsed(PREMIERE).code;
      const terminale = seedUsed(TERMINALE).code;
      const legacy = seedUsed(null).code;

      setEnv({ APP_SESSION_SECRET: undefined });
      assert.equal((await restore(premiere)).success, false);
      const t = await restore(terminale);
      assert.equal(t.success, true);
      assert.equal(t.sessionEstablished, false);
      assert.equal((await restore(legacy)).success, true);
      assert.equal(sessionCookie(), undefined);

      setEnv({ APP_SESSION_SECRET: SECRET });
      jar().failSet = true;
      assert.equal((await restore(premiere)).success, false);
      assert.equal((await restore(terminale)).success, false);
      assert.equal((await restore(legacy)).success, false);
    });

    it("reconnexion : l'objectif renvoyé est celui de l'offre, pas celui stocké côté espace", async () => {
      const { code } = seedUsed(PREMIERE);
      db().betaAccess[0].exam_goal = "terminale"; // donnée altérée
      const result = await restore(code);
      assert.equal(result.profile.examGoal, "bac-premiere");
    });

    it("session révoquée après remboursement : la reconnexion échoue et la garde ferme l'accès", async () => {
      const code = seedCode({ offer_id: PREMIERE });
      assert.equal((await activate(code)).success, true);
      assert.equal((await guards.checkPackPremiereAccess()).allowed, true);
      code.status = "revoked";
      assert.equal((await guards.checkPackPremiereAccess()).reason, "revoked");
      assert.equal((await restore(code)).success, false);
    });
  });
}

activationSuite("rpc");
activationSuite("fallback");

describe("activation : cas propres à la RPC et au repli", () => {
  it("repli : révocation entre la lecture et l'écriture → espace supprimé, code reste révoqué", async () => {
    db().rpcMode = "missing";
    const code = seedCode({ offer_id: PREMIERE });
    db().beforeOp["access_codes.update"] = () => {
      code.status = "revoked";
    };
    const result = await actions.activateBetaAccess(form({ accessCode: code.code }));
    assert.equal(result.success, false);
    assert.match(result.message, /révoqué/);
    assert.equal(db().betaAccess.length, 0);
    assert.equal(code.status, "revoked");
    assert.equal(sessionCookie(), undefined);
  });

  it("restauration d'un ancien code : incohérence access_code tolérée comme avant, refusée pour un pack", async () => {
    const legacy = seedUsed(null);
    db().betaAccess[0].access_code = "AUTRE-VALEUR";
    assert.equal((await actions.restoreBetaAccess({ parentEmail: "parent@example.test", accessCode: legacy.code.code })).success, true);
    const pack = seedUsed(TERMINALE);
    db().betaAccess[1].access_code = "AUTRE-VALEUR";
    assert.equal((await actions.restoreBetaAccess({ parentEmail: "parent@example.test", accessCode: pack.code.code })).success, false);
  });

  it("identifiants d'offre et libellés alignés entre accessNavigation et le catalogue serveur", async () => {
    const offers = await import("@/lib/serverOffers");
    const publicOffers = await import("@/lib/offers");
    assert.equal(nav.PACK_PREMIERE_OFFER_ID, PREMIERE);
    assert.equal(nav.PACK_TERMINALE_OFFER_ID, publicOffers.PACK_REVISION_EXPRESS_OFFER_ID);
    assert.equal(offers.isOfferId(nav.PACK_PREMIERE_OFFER_ID), true);
    assert.equal(offers.isOfferId(nav.PACK_TERMINALE_OFFER_ID), true);
    assert.equal(offers.OFFERS[PREMIERE].examGoal, "bac-premiere");
    assert.equal(offers.OFFERS[TERMINALE].examGoal, "terminale");
    for (const offer of Object.values(offers.OFFERS)) assert.ok(nav.isLegacyExamGoal(offer.examGoal));
    assert.equal(guards.PACK_PREMIERE_OFFER_ID, PREMIERE);
  });

  it("erreur RPC autre que « fonction absente » : pas de repli, rien d'écrit", async () => {
    db().rpcMode = "error";
    const code = seedCode({ offer_id: TERMINALE });
    const result = await actions.activateBetaAccess(form({ accessCode: code.code }));
    assert.equal(result.success, false);
    assert.equal(code.status, "unused");
    assert.equal(db().betaAccess.length, 0);
    assert.equal(db().queries.includes("beta_access.insert"), false);
  });

  it("réponse RPC illisible : échec fermé, pas de repli", async () => {
    for (const rpcMode of ["bad_payload", "no_rows"]) {
      db().rpcMode = rpcMode;
      const code = seedCode({ offer_id: PREMIERE });
      const result = await actions.activateBetaAccess(form({ accessCode: code.code }));
      assert.equal(result.success, false, rpcMode);
      assert.equal(sessionCookie(), undefined);
    }
    assert.equal(db().betaAccess.length, 0);
  });

  it("RPC : le serveur transmet l'autorisation de session et l'objectif demandé, jamais un objectif client pour un pack", async () => {
    const code = seedCode({ offer_id: PREMIERE });
    await actions.activateBetaAccess(form({ accessCode: code.code }));
    const args = db().rpcCalls[0].args;
    assert.equal(args.p_allow_session_required_offers, true);
    assert.equal(args.p_requested_exam_goal, null);
    assert.equal(args.p_access_code, code.code);
    setEnv({ APP_SESSION_SECRET: undefined });
    const other = seedCode({ offer_id: PREMIERE });
    await actions.activateBetaAccess(form({ accessCode: other.code }));
    assert.equal(db().rpcCalls.at(-1).args.p_allow_session_required_offers, false);
  });

  it("repli : échec d'écriture du code → l'espace créé est supprimé (rollback)", async () => {
    db().rpcMode = "missing";
    db().errors["access_codes.update"] = { code: "XX000", message: "boom" };
    const code = seedCode({ offer_id: TERMINALE });
    const result = await actions.activateBetaAccess(form({ accessCode: code.code }));
    assert.equal(result.success, false);
    assert.equal(db().betaAccess.length, 0);
    assert.equal(code.status, "unused");
  });

  it("repli : échec d'insertion de l'espace → code intact", async () => {
    db().rpcMode = "missing";
    db().errors["beta_access.insert"] = { code: "23505", message: "dup" };
    const code = seedCode({ offer_id: TERMINALE });
    assert.equal((await actions.activateBetaAccess(form({ accessCode: code.code }))).success, false);
    assert.equal(code.status, "unused");
  });

  it("erreurs de lecture Supabase : message générique, pas de fuite", async () => {
    db().rpcMode = "missing";
    db().errors["access_codes.select"] = { code: "08006", message: "secret-detail-xyz" };
    const code = seedCode({ offer_id: TERMINALE });
    const a = await actions.activateBetaAccess(form({ accessCode: code.code }));
    const r = await actions.restoreBetaAccess({ parentEmail: "parent@example.test", accessCode: code.code });
    assert.equal(a.success, false);
    assert.equal(r.success, false);
    assert.doesNotMatch(JSON.stringify([a, r]), /secret-detail|08006/);
  });
});

describe("accès local de développement et limiteur de tentatives", () => {
  it("code de dev uniquement hors production et sans Service Role ; ne donne jamais le Pack Première", async () => {
    setEnv({ SUPABASE_SERVICE_ROLE_KEY: undefined, NODE_ENV: "development" });
    const result = await actions.activateBetaAccess(form({ accessCode: "sprintmaths2026", examGoal: "bac-premiere" }));
    assert.equal(result.success, true);
    assert.equal(result.offerId, null);
    assert.equal(result.sessionEstablished, false);
    assert.equal(sessionCookie(), undefined);
    assert.equal((await guards.checkPackPremiereAccess()).allowed, false);

    const noGoal = await actions.activateBetaAccess(form({ accessCode: "SPRINTMATHS2026" }));
    assert.equal(noGoal.success, false);

    setEnv({ NODE_ENV: "production" });
    assert.equal((await actions.activateBetaAccess(form({ accessCode: "SPRINTMATHS2026", examGoal: "terminale" }))).success, false);
  });

  it("restoreBetaAccess sans base : échec, jamais de session", async () => {
    setEnv({ SUPABASE_SERVICE_ROLE_KEY: undefined });
    const result = await actions.restoreBetaAccess({ parentEmail: "parent@example.test", accessCode: "MATH-AAAA" });
    assert.equal(result.success, false);
    assert.equal(sessionCookie(), undefined);
  });

  it("au-delà de 20 tentatives par adresse, les essais sont bloqués (activation et reconnexion)", async () => {
    let last;
    for (let i = 0; i < 21; i += 1) {
      last = await actions.restoreBetaAccess({ parentEmail: "parent@example.test", accessCode: `MATH-${i}` });
    }
    assert.match(last.message, /Trop de tentatives/);
    assert.match((await actions.activateBetaAccess(form({ accessCode: "MATH-XXXX" }))).message, /Trop de tentatives/);
    // Une autre adresse n'est pas affectée.
    jar().headers.set("x-forwarded-for", "10.99.99.99");
    assert.doesNotMatch((await actions.activateBetaAccess(form({ accessCode: "MATH-XXXX" }))).message, /Trop de tentatives/);
  });
});

describe("savePracticeSession : code révoqué ou offre inconnue", () => {
  const payload = (betaId) => ({
    betaAccessId: betaId,
    parentEmail: "parent@example.test",
    studentPseudo: "x",
    examGoal: "brevet",
    score: 3,
    totalQuestions: 5,
    topics: ["fractions"],
  });

  it("enregistre avec l'objectif autoritaire de l'offre ; refuse un code révoqué", async () => {
    const { code, betaId } = seedUsed(PREMIERE);
    assert.deepEqual(await actions.savePracticeSession(payload(betaId)), { success: true });
    assert.equal(db().practiceSessions.length, 1);
    assert.equal(db().practiceSessions[0].exam_goal, "bac-premiere");
    code.status = "revoked";
    assert.deepEqual(await actions.savePracticeSession(payload(betaId)), { success: false });
    assert.equal(db().practiceSessions.length, 1);
  });

  it("code historique NULL conservé ; autre e-mail et identifiant invalide refusés", async () => {
    const { betaId } = seedUsed(null);
    assert.deepEqual(await actions.savePracticeSession(payload(betaId)), { success: true });
    assert.deepEqual(await actions.savePracticeSession({ ...payload(betaId), parentEmail: "intrus@example.test" }), { success: false });
    assert.deepEqual(await actions.savePracticeSession(payload("pas-un-uuid")), { success: false });
  });
});

describe("migration SQL activate_access_code : garde-fous statiques", () => {
  const sql = readFileSync(
    new URL("../../supabase/migrations/2026-12-12-activate-access-code-rpc.sql", import.meta.url),
    "utf8",
  );

  it("verrou de ligne, SECURITY INVOKER, search_path figé, droits limités à service_role", () => {
    assert.match(sql, /FOR UPDATE/);
    assert.match(sql, /SECURITY INVOKER/);
    assert.doesNotMatch(sql, /SECURITY DEFINER/);
    assert.match(sql, /SET search_path = public, pg_temp/);
    assert.match(sql, /REVOKE ALL ON FUNCTION public\.activate_access_code\([^)]*\) FROM PUBLIC/);
    assert.match(sql, /FROM anon/);
    assert.match(sql, /FROM authenticated/);
    assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.activate_access_code\([^)]*\) TO service_role/);
    assert.doesNotMatch(sql, /GRANT[^;]*\bTO\s+(anon|authenticated|PUBLIC)\b/i);
  });

  it("l'objectif est dérivé de l'offre ; un code Première exige l'autorisation de session", () => {
    assert.match(sql, /offer_id = 'pack_revision_express_bac_2027' THEN\s+v_goal := 'terminale'/);
    assert.match(sql, /p_allow_session_required_offers boolean DEFAULT false/);
    assert.doesNotMatch(sql, /p_allow_session_required_offers boolean DEFAULT true/);
    assert.match(sql, /v_goal := 'bac-premiere'/);
    assert.match(sql, /'unknown_offer'/);
    assert.match(sql, /AND ac\.status = 'unused'/);
  });
});
