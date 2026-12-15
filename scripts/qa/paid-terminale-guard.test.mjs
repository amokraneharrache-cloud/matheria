// Garde serveur de l'espace /app (Terminale + anciens codes) : droit vérifié en base à chaque page,
// contenu payant jamais embarqué côté client. Hors ligne (fakes Supabase / next/headers).
//
//   node --import ./scripts/qa/register.mjs ./scripts/qa/paid-terminale-guard.test.mjs
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { register } from "node:module";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, it } from "node:test";

register("./hooks-access.mjs", import.meta.url);

const { db, resetDb } = await import("./fake-access-supabase.mjs");
const { jar, resetJar, RedirectSignal } = await import("./fake-next-runtime.mjs");
const session = await import("@/lib/appSession");
const guards = await import("@/lib/paidAccess");
const content = await import("@/lib/terminaleContent.server");
const catalog = await import("@/data/topicCatalog");
const questions = await import("@/data/questions");

const PREMIERE = "pack_premiere_maths_2027";
const TERMINALE = "pack_revision_express_bac_2027";
const SECRET = "qa-session-secret-0123456789-abcdefghijklmnopqrstuvwxyz";
const COOKIE = session.APP_SESSION_COOKIE_NAME;
const savedEnv = { ...process.env };

beforeEach(() => {
  resetDb();
  resetJar();
  process.env = { ...savedEnv, APP_SESSION_SECRET: SECRET, NODE_ENV: "test" };
  delete process.env.VERCEL_ENV;
});
afterEach(() => {
  process.env = { ...savedEnv };
});

function seed({ offerId, examGoal = "terminale", status = "used", email = "parent@example.test" }) {
  const betaId = randomUUID();
  const code = {
    id: randomUUID(),
    code: `MATH-${randomUUID().slice(0, 4).toUpperCase()}`,
    parent_email: email,
    source: "stripe",
    offer_id: offerId,
    status,
    used_at: status === "used" ? new Date().toISOString() : null,
    beta_access_id: status === "unused" ? null : betaId,
  };
  db().accessCodes.push(code);
  db().betaAccess.push({
    id: betaId,
    parent_email: email,
    student_pseudo: "Léa",
    exam_goal: examGoal,
    current_level: "medium",
    access_code: code.code,
  });
  return { code, betaId };
}

function signIn({ betaId, code }) {
  const token = session.signAppSessionToken({ betaAccessId: betaId, accessCodeId: code.id });
  jar().cookies.set(COOKIE, { value: token });
}

async function redirectOf(promise) {
  try {
    await promise;
  } catch (error) {
    if (error instanceof RedirectSignal) return error.url;
    throw error;
  }
  return null;
}

describe("requireTerminaleAppAccess", () => {
  it("sans session : redirigé vers /connexion avec la page demandée et le motif, sans rien lire", async () => {
    const url = await redirectOf(guards.requireTerminaleAppAccess({ returnTo: "/app/bac" }));
    assert.equal(url, `/connexion?next=%2Fapp%2Fbac&pack=${TERMINALE}&reason=missing_session`);
  });

  it("achat Terminale valide : accès, objectif imposé par l'offre (pas par le navigateur)", async () => {
    const owner = seed({ offerId: TERMINALE, examGoal: "brevet" });
    signIn(owner);
    const access = await guards.requireTerminaleAppAccess({ returnTo: "/app/bac" });
    assert.equal(access.offerId, TERMINALE);
    assert.equal(access.examGoal, "terminale");
    assert.equal(access.studentPseudo, "Léa");
    assert.equal(JSON.stringify(access).includes("MATH-"), false, "le DTO ne porte pas le code");
  });

  it("anciens codes (offer_id NULL) : accès conservé avec l'objectif d'origine", async () => {
    for (const examGoal of ["terminale", "brevet", "bac-premiere"]) {
      resetDb();
      signIn(seed({ offerId: null, examGoal }));
      const access = await guards.requireTerminaleAppAccess();
      assert.equal(access.offerId, null);
      assert.equal(access.examGoal, examGoal);
    }
    // Objectif hors liste : comme à la reconnexion, l'accès n'est pas refusé (repli « terminale »).
    resetDb();
    signIn(seed({ offerId: null, examGoal: "inconnu" }));
    assert.equal((await guards.requireTerminaleAppAccess()).examGoal, "terminale");
  });

  it("ancien code (offer_id NULL) : reconnexion puis /app sans boucle, même si beta_access.access_code est NULL ou différent ; un pack explicite reste contrôlé", async () => {
    jar().headers.set("x-forwarded-for", "10.88.0.1");
    for (const storedCode of [null, "MATH-AUTRE", ""]) {
      resetDb();
      resetJar();
      jar().headers.set("x-forwarded-for", "10.88.0.1");
      const legacy = seed({ offerId: null, examGoal: "terminale" });
      db().betaAccess[0].access_code = storedCode;
      const restored = await actions.restoreBetaAccess({ parentEmail: legacy.code.parent_email, accessCode: legacy.code.code });
      assert.equal(restored.success, true, `reconnexion (access_code=${JSON.stringify(storedCode)})`);
      assert.equal(jar().cookies.has(COOKIE), true, "cookie de session posé par la reconnexion");
      const access = await guards.requireTerminaleAppAccess({ returnTo: "/app" });
      assert.equal(access.offerId, null, "la garde /app laisse passer : pas de renvoi vers /connexion");
      assert.equal(access.studentPseudo, "Léa");
    }
    // Rien de plus : le rattachement code ↔ espace de la session reste vérifié, et un pack explicite exige toujours la cohérence.
    resetDb();
    const explicit = seed({ offerId: TERMINALE });
    db().betaAccess[0].access_code = "MATH-AUTRE";
    signIn(explicit);
    assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=invalid_session/);
    resetDb();
    const legacy = seed({ offerId: null });
    jar().cookies.set(COOKIE, { value: session.signAppSessionToken({ betaAccessId: randomUUID(), accessCodeId: legacy.code.id }) });
    assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=invalid_session/, "espace d'un autre : refusé");
  });

  it("code révoqué après connexion : le même cookie ne passe plus", async () => {
    const owner = seed({ offerId: TERMINALE });
    signIn(owner);
    assert.equal((await guards.requireTerminaleAppAccess()).offerId, TERMINALE);
    owner.code.status = "revoked";
    assert.match(await redirectOf(guards.requireTerminaleAppAccess({ returnTo: "/app/plan" })), /next=%2Fapp%2Fplan.*reason=revoked/);
  });

  it("Pack Première : renvoyé vers son espace, jamais vers /app", async () => {
    signIn(seed({ offerId: PREMIERE, examGoal: "bac-premiere" }));
    assert.equal(await redirectOf(guards.requireTerminaleAppAccess()), "/app/premiere/entrainement");
  });

  it("code non activé, session expirée, falsifiée, secret absent ou base en panne : refus fermé", async () => {
    const unused = seed({ offerId: TERMINALE, status: "unused" });
    signIn(unused);
    assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=invalid_session/);

    resetDb();
    const owner = seed({ offerId: TERMINALE });
    const token = session.signAppSessionToken({ betaAccessId: owner.betaId, accessCodeId: owner.code.id, nowSeconds: 1_000_000 });
    jar().cookies.set(COOKIE, { value: token });
    assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=expired_session/);

    jar().cookies.set(COOKIE, { value: token.slice(0, -3) + "AAA" });
    assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=(invalid_session|expired_session)/);

    signIn(owner);
    owner.betaId = randomUUID();
    db().betaAccess[0].id = owner.betaId; // espace différent de celui du jeton
    assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=invalid_session/);

    resetDb();
    signIn(seed({ offerId: TERMINALE }));
    db().errors["access_codes.select"] = { code: "XX000", message: "down" };
    assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=unavailable/);

    resetDb();
    signIn(seed({ offerId: TERMINALE }));
    delete process.env.APP_SESSION_SECRET;
    assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=unavailable/);
  });

  it("une garde Première n'ouvre toujours pas un ancien code, et la garde /app l'accepte (frontière explicite)", async () => {
    signIn(seed({ offerId: null, examGoal: "terminale" }));
    assert.match(await redirectOf(guards.requirePackPremiereAccess()), /reason=legacy_no_offer/);
    assert.equal((await guards.requireTerminaleAppAccess()).offerId, null);
  });
});

describe("contenu servi par le serveur", () => {
  it("résumés : aucune étape, réponse ni correction ne sortent dans les listes", () => {
    const list = content.listTerminaleExerciseSummaries();
    assert.ok(list.length >= 8);
    for (const item of list) {
      assert.deepEqual(Object.keys(item).sort(), ["difficulty", "estimatedMinutes", "id", "stepCount", "subtitle", "title", "topic", "topicLabel"]);
      assert.ok(item.stepCount >= 1);
    }
    const subjects = content.listMockBacSubjectSummaries();
    assert.equal(subjects.length, 3);
    assert.equal(subjects.every((subject) => !("exerciseIds" in subject)), true);
  });

  it("exercice : trouvé par identifiant (Terminale seulement), sinon null ; sujet : défaut = premier", () => {
    const first = content.listTerminaleExerciseSummaries()[0];
    assert.equal(content.getTerminaleExercise(first.id)?.id, first.id);
    assert.ok(content.getTerminaleExercise(first.id).steps[0].correctOptionIndex >= 0);
    assert.equal(content.getTerminaleExercise("inexistant"), null);
    assert.equal(content.getTerminaleExercise("../../etc/passwd"), null);
    const fallback = content.getMockBacSubjectWithExercises("n-importe-quoi");
    assert.equal(fallback.subject.id, content.listMockBacSubjectSummaries()[0].id);
    assert.equal(fallback.exercises.length, 4);
  });

  it("séance : 5 questions du bon objectif, thème filtré, paramètre invalide ignoré", () => {
    const pool = questions.getQuestionsByExamGoal("terminale");
    const any = content.pickSessionQuestions("terminale", null);
    assert.equal(any.length, 5);
    assert.equal(any.every((q) => q.examGoal === "terminale"), true);
    const topic = catalog.getAvailableTopics("terminale")[0].topic;
    const topical = content.pickSessionQuestions("terminale", topic);
    assert.ok(topical.length > 0 && topical.length <= 5);
    assert.equal(topical.every((q) => q.topic === topic), true);
    assert.equal(content.pickSessionQuestions("terminale", "<script>").length, 5, "un thème invalide retombe sur la séance aléatoire");
    assert.equal(content.pickSessionQuestions("terminale", "theme-inconnu").length, 0);
    assert.ok(pool.length > 5);
  });

  it("plans : ceux de l'objectif vérifié, jamais d'un autre", () => {
    const plans = content.getPlansForGoal("terminale");
    assert.deepEqual(Object.keys(plans).sort(), ["14-days", "7-days"]);
    assert.equal(Object.values(plans).every((plan) => plan.examGoal === "terminale"), true);
  });

  it("catalogue statique des chapitres identique à la banque de questions", () => {
    for (const goal of ["brevet", "bac-premiere", "terminale"]) {
      assert.deepEqual(catalog.getAvailableTopics(goal), questions.getAvailableTopics(goal), goal);
    }
  });
});

// ---------------------------------------------------------------------------
const APP_DIR = fileURLToPath(new URL("../../src/app/app/", import.meta.url));
const SRC_DIR = fileURLToPath(new URL("../../src/", import.meta.url));

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

describe("analyse statique : frontière gratuit / payant", () => {
  const appFiles = walk(APP_DIR).filter((file) => /\.(tsx|ts)$/.test(file));
  const rel = (file) => relative(APP_DIR, file);

  // Pages dont le contenu est GRATUIT ou propre à un autre pack : volontairement hors de la garde /app.
  //  - methodes : les 13 fiches méthodes sont annoncées gratuites et déjà publiques (/methodes-maths-terminale) ;
  //  - premiere/* : gardées par requirePackPremiereAccess (suite paid-access-guards).
  const OUTSIDE_TERMINALE_GUARD = (path) => path === "methodes/page.tsx" || path.startsWith("premiere/");

  it("chaque page de /app appelle requireTerminaleAppAccess avant tout le reste (hors pages explicitement gratuites ou Première)", () => {
    const pages = appFiles.filter((file) => file.endsWith("/page.tsx"));
    assert.ok(pages.length >= 10);
    for (const file of pages) {
      const path = rel(file);
      if (OUTSIDE_TERMINALE_GUARD(path)) continue;
      const source = readFileSync(file, "utf8");
      assert.doesNotMatch(source, /^"use client"/m, `${path} doit être un composant serveur`);
      const guardAt = source.indexOf("requireTerminaleAppAccess(");
      assert.ok(guardAt > 0, `${path} : garde manquante`);
      for (const loader of ["terminaleContent.server", "getTerminaleExercise(", "pickSessionQuestions(", "getPlansForGoal(", "listTerminaleExerciseSummaries(", "getMockBacSubjectWithExercises("]) {
        const at = source.indexOf(loader + (loader.endsWith("(") ? "" : ""), source.indexOf("export default"));
        if (at !== -1) assert.ok(at > guardAt, `${path} : ${loader} lu avant la garde`);
      }
      assert.match(source, /export const dynamic = "force-dynamic"/, `${path} : rendu dynamique requis`);
    }
  });

  it("aucun composant client de /app n'importe la banque de questions, les exercices guidés, les sujets ou les plans (valeurs)", () => {
    const forbidden = [
      /from "@\/data\/questions"/,
      /from "@\/data\/questions\/(brevet|bacPremiere|terminale)"/,
      /from "@\/data\/guidedExercises"/,
      /from "@\/data\/mockBacSubjects"/,
      /from "@\/data\/revisionPlans"/,
      /terminaleContent\.server/,
    ];
    for (const file of appFiles) {
      const source = readFileSync(file, "utf8");
      if (!/^"use client"/m.test(source)) continue;
      for (const pattern of forbidden) {
        for (const line of source.split("\n").filter((l) => pattern.test(l))) {
          assert.match(line, /^import type /, `${rel(file)} : import de valeur interdit côté client → ${line.trim()}`);
        }
      }
    }
  });

  it("les modules importés par les composants client de /app n'embarquent pas non plus ces données", () => {
    const clientImports = new Set();
    for (const file of appFiles) {
      const source = readFileSync(file, "utf8");
      if (!/^"use client"/m.test(source)) continue;
      for (const match of source.matchAll(/^import (?!type )[^;]*? from "@\/(lib|data)\/([^"]+)";/gms)) {
        clientImports.add(`${match[1]}/${match[2]}`);
      }
    }
    for (const mod of clientImports) {
      const path = join(SRC_DIR, `${mod}.ts`);
      let source;
      try {
        source = readFileSync(path, "utf8");
      } catch {
        continue; // module .tsx ou dossier : couvert par la règle précédente
      }
      for (const forbidden of [/from "@\/data\/(questions|guidedExercises|mockBacSubjects|revisionPlans)"/, /from "\.\/(brevet|bacPremiere|terminale)"/]) {
        for (const line of source.split("\n").filter((l) => forbidden.test(l))) {
          assert.match(line, /^import type /, `${mod} (importé côté client) embarque : ${line.trim()}`);
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
const offers = await import("@/lib/serverOffers");
const actions = await import("@/actions/beta");
const studentProfile = await import("@/lib/studentProfile");

describe("échéance d'accès par offre (CGV)", () => {
  const END_PREMIERE = Date.parse("2027-06-22T00:00:00+02:00");

  it("Première : ouvert toute la journée du 21 juin 2027, fermé dès minuit ; Terminale : ouvert jusqu'au 10 juillet 2027 inclus, fermé le 11 à minuit", () => {
    assert.equal(offers.OFFERS[PREMIERE].accessEndsAtMs, END_PREMIERE);
    assert.equal(offers.isOfferAccessEnded(PREMIERE, END_PREMIERE - 1), false);
    assert.equal(offers.isOfferAccessEnded(PREMIERE, Date.parse("2027-06-21T23:59:59+02:00")), false);
    assert.equal(offers.isOfferAccessEnded(PREMIERE, END_PREMIERE), true);
    const END_TERMINALE = Date.parse("2027-07-11T00:00:00+02:00");
    assert.equal(offers.OFFERS[TERMINALE].accessEndsAtMs, END_TERMINALE);
    assert.equal(offers.isOfferAccessEnded(TERMINALE, Date.parse("2027-07-10T23:59:59+02:00")), false);
    assert.equal(offers.isOfferAccessEnded(TERMINALE, END_TERMINALE), true);
  });

  it("Première : la garde ferme l'espace à l'échéance, avec le motif offer_ended", async () => {
    const owner = seed({ offerId: PREMIERE, examGoal: "bac-premiere" });
    const before = Math.floor((END_PREMIERE - 3_600_000) / 1000);
    const after = Math.floor((END_PREMIERE + 1000) / 1000);
    const token = (nowSeconds) =>
      session.signAppSessionToken({ betaAccessId: owner.betaId, accessCodeId: owner.code.id, nowSeconds });
    jar().cookies.set(COOKIE, { value: token(before) });
    assert.equal((await guards.checkPackPremiereAccess({ nowSeconds: before })).allowed, true);
    const ended = await guards.checkPackPremiereAccess({ nowSeconds: after });
    assert.deepEqual(ended, { allowed: false, reason: "offer_ended" });
    assert.equal(guards.mapDenialReasonToRedirectReason("offer_ended"), "offer_ended");
  });

  it("Terminale : la garde /app applique l'échéance dès qu'elle est fixée ; les anciens codes n'ont pas d'échéance", async () => {
    const owner = seed({ offerId: TERMINALE });
    signIn(owner);
    const original = offers.OFFERS[TERMINALE].accessEndsAtMs;
    try {
      offers.OFFERS[TERMINALE].accessEndsAtMs = Date.now() - 1000;
      assert.deepEqual(await guards.checkTerminaleAppAccess(), { allowed: false, reason: "offer_ended" });
      assert.match(await redirectOf(guards.requireTerminaleAppAccess()), /reason=offer_ended/);
      resetDb();
      signIn(seed({ offerId: null, examGoal: "terminale" }));
      assert.equal((await guards.checkTerminaleAppAccess()).allowed, true);
    } finally {
      offers.OFFERS[TERMINALE].accessEndsAtMs = original;
    }
  });

  it("reconnexion : un code d'offre échue ne rouvre pas d'espace (message clair)", async () => {
    const owner = seed({ offerId: TERMINALE });
    const original = offers.OFFERS[TERMINALE].accessEndsAtMs;
    jar().headers.set("x-forwarded-for", "10.77.0.1");
    try {
      offers.OFFERS[TERMINALE].accessEndsAtMs = Date.now() - 1000;
      const result = await actions.restoreBetaAccess({ parentEmail: owner.code.parent_email, accessCode: owner.code.code });
      assert.equal(result.success, false);
      assert.match(result.message, /arrivé à son terme/);
      assert.equal(jar().cookies.has(COOKIE), false);
      offers.OFFERS[TERMINALE].accessEndsAtMs = null;
      assert.equal((await actions.restoreBetaAccess({ parentEmail: owner.code.parent_email, accessCode: owner.code.code })).success, true);
    } finally {
      offers.OFFERS[TERMINALE].accessEndsAtMs = original;
    }
  });
});

describe("profil vérifié côté serveur dans /app et repli vers /connexion (jamais /merci)", () => {
  const appFiles = walk(APP_DIR).filter((file) => /\.(tsx|ts)$/.test(file));
  const rel = (file) => relative(APP_DIR, file);

  it("resolveStudentProfile : profil serveur prioritaire même si localStorage est vide ou corrompu", () => {
    const serverProfile = {
      betaAccessId: "11111111-1111-4111-8111-111111111111",
      studentPseudo: "Léa",
      examGoal: "terminale",
      currentLevel: "medium",
    };

    for (const stored of [undefined, null, "", "{corrompu"]) {
      assert.deepEqual(
        studentProfile.resolveStudentProfile({ serverProfile, storedProfileJson: stored }),
        serverProfile,
      );
    }

    // Un objectif falsifié dans localStorage ne peut jamais écraser le profil vérifié côté serveur.
    const resolved = studentProfile.resolveStudentProfile({
      serverProfile,
      storedProfileJson: JSON.stringify({
        betaAccessId: serverProfile.betaAccessId,
        studentPseudo: "Faux",
        examGoal: "brevet",
        parentEmail: "parent@example.test",
      }),
    });
    assert.equal(resolved.examGoal, "terminale");
    assert.equal(resolved.studentPseudo, "Léa");
    assert.equal(resolved.parentEmail, "parent@example.test");

    // Sans profil serveur ni localStorage : null → redirection vers /connexion?next=…
    assert.equal(
      studentProfile.resolveStudentProfile({ serverProfile: null, storedProfileJson: null }),
      null,
    );
    assert.equal(
      studentProfile.getMissingProfileRedirectUrl("/app/plan"),
      `/connexion?next=%2Fapp%2Fplan&pack=${TERMINALE}&reason=missing_session`,
    );
    assert.equal(studentProfile.getMissingProfileRedirectUrl("/app").includes("/merci"), false);
  });

  it("savePracticeSession fonctionne avec le cookie de session seul quand localStorage (parentEmail) manque, et refuse sinon", async () => {
    const owner = seed({ offerId: TERMINALE, examGoal: "terminale", email: "cookie.only@example.test" });
    signIn(owner);

    const saved = await actions.savePracticeSession({
      betaAccessId: owner.betaId,
      studentPseudo: "Léa",
      examGoal: "terminale",
      score: 4,
      totalQuestions: 5,
      topics: ["suites"],
    });
    assert.deepEqual(saved, { success: true });
    assert.equal(db().practiceSessions.length, 1);
    assert.equal(db().practiceSessions[0].parent_email, "cookie.only@example.test");
    assert.equal(db().practiceSessions[0].beta_access_id, owner.betaId);

    // Un autre espace (betaAccessId différent de la session) est refusé.
    const other = seed({ offerId: TERMINALE, email: "autre@example.test" });
    const crossSpace = await actions.savePracticeSession({
      betaAccessId: other.betaId,
      studentPseudo: "Léa",
      examGoal: "terminale",
      score: 4,
      totalQuestions: 5,
      topics: ["suites"],
    });
    assert.deepEqual(crossSpace, { success: false });

    // Sans cookie et sans parentEmail : refusé.
    resetJar();
    const unauth = await actions.savePracticeSession({
      betaAccessId: owner.betaId,
      studentPseudo: "Léa",
      examGoal: "terminale",
      score: 4,
      totalQuestions: 5,
      topics: ["suites"],
    });
    assert.deepEqual(unauth, { success: false });
  });

  it("aucun composant de /app ne renvoie vers /merci et les pages transmettent initialProfile", () => {
    for (const file of appFiles) {
      const source = readFileSync(file, "utf8");
      assert.equal(
        source.includes("/merci"),
        false,
        `${rel(file)} ne doit jamais renvoyer vers /merci`,
      );
    }

    const pagesWithProfile = [
      "page.tsx",
      "plan/page.tsx",
      "programme/page.tsx",
      "chapitres/page.tsx",
      "progression/page.tsx",
      "session/page.tsx",
      "bac/page.tsx",
      "bac/[exerciseId]/page.tsx",
      "bac/sujet/page.tsx",
      "methodes/page.tsx",
    ];
    for (const pagePath of pagesWithProfile) {
      const source = readFileSync(join(APP_DIR, pagePath), "utf8");
      assert.ok(
        source.includes("toVerifiedStudentProfile("),
        `${pagePath} doit passer initialProfile vérifié côté serveur`,
      );
    }

    const hookSource = readFileSync(join(SRC_DIR, "lib/useVerifiedStudentProfile.ts"), "utf8");
    const hookCodeOnly = hookSource.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    assert.ok(hookCodeOnly.includes("getMissingProfileRedirectUrl("));
    assert.equal(hookCodeOnly.includes("/merci"), false);
  });
});
