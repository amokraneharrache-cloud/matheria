// Exposition du stage Bac blanc Terminale (02–03/01/2027) sur les 10 pages Terminale :
// composant StageTeaser, garde STAGE_END_ISO, mesure click_stage_teaser, sitemap 16/12/2026
// et contrôle de la sortie statique `.next/server/app/*.html` quand un build existe.
// Lancer : npm run test:stage-exposition
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import {
  isStageEnded,
  STAGE_DATES_LABEL,
  STAGE_END_ISO,
  STAGE_MAX_STUDENTS,
  STAGE_PATH,
  STAGE_PRICE,
  STAGE_REGISTRATION_DEADLINE,
} from "@/lib/teacherOffers";

const TARGET_PAGES = [
  {
    route: "/exercices-maths-terminale/derivation",
    file: "src/app/exercices-maths-terminale/derivation/page.tsx",
    ctaLocation: "derivation",
    topicLabel: "Travailler la dérivation et les variations en direct au stage",
    afterMarker: "<TypeBacExponentialProblem />",
    beforeMarker: "{lockedExercises.map",
    htmlAfterMarker: "Réflexe de vérification",
    htmlBeforeMarker: "Exercice 5 : utiliser la dérivée seconde",
  },
  {
    route: "/exercices-maths-terminale/suites",
    file: "src/app/exercices-maths-terminale/suites/page.tsx",
    ctaLocation: "suites",
    topicLabel: "Travailler les suites en direct au stage Bac blanc",
    afterMarker: "Comment corriger efficacement un exercice de suites",
  },
  {
    route: "/exercices-maths-terminale/limites",
    file: "src/app/exercices-maths-terminale/limites/page.tsx",
    ctaLocation: "limites",
    topicLabel: "Préparer le bac blanc en direct au stage",
    afterMarker: "Aperçu des exercices guidés complets",
  },
  {
    route: "/exercices-maths-terminale/logarithme",
    file: "src/app/exercices-maths-terminale/logarithme/page.tsx",
    ctaLocation: "logarithme",
    topicLabel: "Travailler le logarithme et les fonctions en direct au stage",
    afterMarker: "Comment corriger efficacement un exercice de logarithme",
  },
  {
    route: "/exercices-maths-terminale/integrales",
    file: "src/app/exercices-maths-terminale/integrales/page.tsx",
    ctaLocation: "integrales",
    topicLabel: "Préparer le bac blanc de janvier en direct au stage",
    afterMarker: "Comment corriger efficacement un exercice d’intégrale",
  },
  {
    route: "/exercices-maths-terminale/probabilites",
    file: "src/app/exercices-maths-terminale/probabilites/page.tsx",
    ctaLocation: "probabilites",
    topicLabel: "Travailler les probabilités en direct au stage Bac blanc",
    afterMarker: "Comment corriger efficacement un exercice de probabilités",
  },
  {
    route: "/exercices-maths-terminale/geometrie-espace",
    file: "src/app/exercices-maths-terminale/geometrie-espace/page.tsx",
    ctaLocation: "geometrie_espace",
    topicLabel: "Préparer le bac blanc en direct au stage",
    afterMarker: "Comment corriger efficacement un exercice de géométrie dans l’espace",
  },
  {
    route: "/exercices-maths-terminale",
    file: "src/app/exercices-maths-terminale/page.tsx",
    ctaLocation: "exercices_terminale",
    topicLabel: "Travailler des exercices type bac en direct au stage",
    afterMarker: "Passer des exercices ciblés aux sujets type bac corrigés",
  },
  {
    route: "/annales-bac-maths-par-chapitre",
    file: "src/app/annales-bac-maths-par-chapitre/page.tsx",
    ctaLocation: "annales_par_chapitre",
    topicLabel: "Préparer un sujet de bac blanc en direct au stage",
    afterMarker: "Corrigés 2026 des autres centres",
  },
  {
    route: "/bac-maths-2027",
    file: "src/app/bac-maths-2027/page.tsx",
    ctaLocation: "bac_maths_2027",
    topicLabel: "Compléter le pack par le stage Bac blanc en direct",
    afterMarker: "Méthode et transparence",
  },
];

test("stage-exposition: garde temporelle isStageEnded basée sur STAGE_END_ISO", () => {
  const endMs = Date.parse(STAGE_END_ISO);
  assert.equal(Number.isFinite(endMs), true);
  assert.equal(isStageEnded(Date.parse("2026-12-16T10:00:00+01:00")), false);
  assert.equal(isStageEnded(endMs - 1), false);
  assert.equal(isStageEnded(endMs), true);
  assert.equal(isStageEnded(endMs + 60_000), true);
});

test("stage-exposition: StageTeaser lit les constantes, émet click_stage_teaser et reste sobre", async () => {
  const src = await readFile("src/components/StageTeaser.tsx", "utf8");
  for (const symbol of [
    "isStageEnded",
    "STAGE_DATES_LABEL",
    "STAGE_MAX_STUDENTS",
    "STAGE_OFFER_ID",
    "STAGE_PATH",
    "STAGE_PRICE",
    'eventName="click_stage_teaser"',
    "cta_location: ctaLocation",
  ]) {
    assert.ok(src.includes(symbol), `symbole manquant dans StageTeaser : ${symbol}`);
  }
  assert.equal(src.includes("buy.stripe.com"), false, "aucun lien Stripe direct dans le teaser");
  assert.equal(/\b59\s?€/.test(src), false, "prix en dur interdit dans StageTeaser");
  assert.equal(/places? limitées?|places? restantes?|compte à rebours/i.test(src), false, "formule alarmiste interdite");

  const trackingSrc = await readFile("src/lib/tracking.ts", "utf8");
  assert.ok(trackingSrc.includes('"click_stage_teaser"'), "click_stage_teaser doit être typé dans SprintMathsEventName");
});

test("stage-exposition: les 10 pages portent un unique StageTeaser bien placé et un lastmod au 16/12/2026", async () => {
  const seenLocations = new Set();
  const sitemapSrc = await readFile("src/app/sitemap.ts", "utf8");

  for (const page of TARGET_PAGES) {
    const src = await readFile(page.file, "utf8");
    const teaserMatches = src.match(/<StageTeaser\b/g) ?? [];
    assert.equal(teaserMatches.length, 1, `${page.file} doit rendre StageTeaser exactement une fois`);
    assert.ok(src.includes(`ctaLocation="${page.ctaLocation}"`), `${page.file} : ctaLocation attendu`);
    assert.ok(src.includes(`topicLabel="${page.topicLabel}"`), `${page.file} : topicLabel attendu`);
    assert.equal(seenLocations.has(page.ctaLocation), false, `ctaLocation dupliqué : ${page.ctaLocation}`);
    seenLocations.add(page.ctaLocation);

    const teaserIdx = src.indexOf("<StageTeaser");
    const afterIdx = src.indexOf(page.afterMarker);
    assert.ok(afterIdx !== -1 && teaserIdx > afterIdx, `${page.file} : StageTeaser doit apparaître après « ${page.afterMarker} »`);
    if (page.beforeMarker) {
      const beforeIdx = src.indexOf(page.beforeMarker);
      assert.ok(beforeIdx !== -1 && teaserIdx < beforeIdx, `${page.file} : StageTeaser doit apparaître avant « ${page.beforeMarker} »`);
    }

    assert.ok(
      sitemapSrc.includes(`["${page.route}", new Date("2026-12-16T00:00:00.000Z")]`),
      `sitemap.ts doit avoir lastmod 2026-12-16 pour ${page.route}`
    );
  }

  // Sur /bac-maths-2027, pas de doublon du stage dans TeacherOffersBlock ni de tutoiement dans le teaser.
  const bac2027Src = await readFile("src/app/bac-maths-2027/page.tsx", "utf8");
  assert.equal(bac2027Src.includes('offers={["stage", "copie"]}'), false, "pas de second encart stage dans TeacherOffersBlock sur /bac-maths-2027");
  assert.ok(bac2027Src.includes('offers={["copie"]}'), "l’offre copie corrigée reste présente sur /bac-maths-2027");
});

const hasNextBuild = existsSync(".next/server/app/bac-maths-2027.html");

test("stage-exposition: HTML statique généré par next build sur les 10 routes", { skip: !hasNextBuild }, async () => {
  for (const page of TARGET_PAGES) {
    const htmlPath = `.next/server/app${page.route}.html`;
    assert.ok(existsSync(htmlPath), `sortie statique attendue : ${htmlPath}`);
    const html = await readFile(htmlPath, "utf8");

    assert.ok(html.includes(page.topicLabel), `${htmlPath} : titre d’encart absent`);
    assert.ok(html.includes(`href="${STAGE_PATH}"`), `${htmlPath} : lien ${STAGE_PATH} absent`);
    assert.ok(html.includes(`${STAGE_PRICE} € (Pack Révision Express inclus)`), `${htmlPath} : prix attendu absent`);
    assert.ok(html.includes(`${STAGE_MAX_STUDENTS} élèves au plus`), `${htmlPath} : effectif attendu absent`);
    assert.ok(html.includes(STAGE_REGISTRATION_DEADLINE.label), `${htmlPath} : échéance absente`);
    assert.ok(html.includes(STAGE_DATES_LABEL), `${htmlPath} : dates attendues absentes`);
    assert.ok(html.includes("Pack Révision Express inclus"), `${htmlPath} : mention pack inclus absente`);
    assert.ok(html.includes("click_stage_teaser"), `${htmlPath} : événement click_stage_teaser absent`);
    assert.ok(html.includes(page.ctaLocation), `${htmlPath} : cta_location ${page.ctaLocation} absent`);
    assert.equal(html.includes(`stage-teaser-${page.ctaLocation}`), true);

    if (page.htmlAfterMarker && page.htmlBeforeMarker) {
      const idxTeaser = html.indexOf(page.topicLabel);
      const idxAfter = html.indexOf(page.htmlAfterMarker);
      const idxBefore = html.indexOf(page.htmlBeforeMarker);
      assert.ok(idxAfter !== -1 && idxTeaser > idxAfter, `${htmlPath} : encart attendu après « ${page.htmlAfterMarker} »`);
      assert.ok(idxBefore !== -1 && idxTeaser < idxBefore, `${htmlPath} : encart attendu avant « ${page.htmlBeforeMarker} »`);
    }
  }
});
