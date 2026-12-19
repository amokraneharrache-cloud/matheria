// Contrôle automatisé de la page /bac-blanc-maths-terminale-sujet-corrige :
// sujet complet (4 exercices, 18 + 2 = 20 pts), corrigés repliés par défaut,
// trois offres en place sans « TTC », maillage interne, sitemap 19/12/2026
// et contrôle du HTML statique généré par next build.
// Lancer : npm run test:bac-blanc-terminale
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import {
  bacBlancExercises,
  bacBlancLanguagePoints,
  bacBlancTotalPoints,
} from "../../src/app/bac-blanc-maths-terminale-sujet-corrige/subjectData.ts";
import { publicSeoRoutes } from "@/lib/site";
import { COPIE_PATH, STAGE_PATH } from "@/lib/teacherOffers";

const ROUTE = "/bac-blanc-maths-terminale-sujet-corrige";

test("bac-blanc-terminale: structure du sujet (4 exercices, 18 + 2 = 20 pts, périmètre avant janvier)", () => {
  assert.equal(bacBlancExercises.length, 4);
  assert.deepEqual(
    bacBlancExercises.map((e) => e.pointsValue),
    [4, 5, 4, 5],
  );
  assert.equal(bacBlancLanguagePoints, 2);
  assert.equal(bacBlancTotalPoints, 20);

  const seenIds = new Set();
  for (const ex of bacBlancExercises) {
    const qSum = ex.questions.reduce((acc, q) => acc + q.pointsValue, 0);
    assert.equal(qSum, ex.pointsValue, `${ex.id} : somme des questions (${qSum}) ≠ ${ex.pointsValue}`);
    for (const q of ex.questions) {
      assert.equal(seenIds.has(q.id), false, `ID question dupliqué : ${q.id}`);
      seenIds.add(q.id);
      assert.ok(q.statement.length > 15, `${q.id} : énoncé trop court`);
      assert.ok(q.steps.length >= 2, `${q.id} : étapes de corrigé manquantes`);
      assert.ok(q.graderExpectations.length > 20, `${q.id} : attentes correcteur manquantes`);
      assert.ok(q.commonError.length > 15, `${q.id} : erreur fréquente manquante`);
      // Périmètre avant janvier : pas d'intégrales ni d'équations différentielles dans l'énoncé
      const fullStatement = `${q.statement} ${q.statementAfterFormula ?? ""}`;
      assert.equal(/intégral|primitive|équation différentielle/i.test(fullStatement), false, `${q.id} : hors périmètre avant janvier`);
    }
  }
});

test("bac-blanc-terminale: page, corrigés repliés, trois offres sobres, zéro TTC, sitemap et maillage", async () => {
  const [pageSrc, corrSrc, figSrc, dataSrc, sitemapSrc, annalesSrc, exosSrc, stageSrc] = await Promise.all([
    readFile("src/app/bac-blanc-maths-terminale-sujet-corrige/page.tsx", "utf8"),
    readFile("src/app/bac-blanc-maths-terminale-sujet-corrige/BacBlancCorrection.tsx", "utf8"),
    readFile("src/app/bac-blanc-maths-terminale-sujet-corrige/BacBlancFigures.tsx", "utf8"),
    readFile("src/app/bac-blanc-maths-terminale-sujet-corrige/subjectData.ts", "utf8"),
    readFile("src/app/sitemap.ts", "utf8"),
    readFile("src/app/annales-bac-maths-par-chapitre/page.tsx", "utf8"),
    readFile("src/app/exercices-maths-terminale/page.tsx", "utf8"),
    readFile("src/app/stage-bac-blanc-maths-terminale/page.tsx", "utf8"),
  ]);

  // Aucune mention TTC ni lien Stripe direct ni ancien prix 39 €
  for (const [name, src] of [
    ["page.tsx", pageSrc],
    ["BacBlancCorrection.tsx", corrSrc],
    ["BacBlancFigures.tsx", figSrc],
    ["subjectData.ts", dataSrc],
  ]) {
    assert.equal(/\bTTC\b/i.test(src), false, `${name} ne doit pas contenir « TTC »`);
    assert.equal(src.includes("buy.stripe.com"), false, `${name} ne doit pas contenir de lien Stripe direct`);
    assert.equal(/39\s?€/.test(src), false, `${name} ne doit pas mentionner 39 €`);
  }

  // En-tête d'impression, bouton Imprimer le sujet, JSON-LD, barème indicatif maison
  assert.ok(pageSrc.includes("Bac blanc — Spécialité mathématiques — 4 heures"));
  assert.ok(pageSrc.includes('label="Imprimer le sujet"'));
  assert.ok(pageSrc.includes("breadcrumbJsonLd("));
  assert.ok(pageSrc.includes("faqJsonLd("));
  assert.ok(pageSrc.includes("showUrgencyBanner={false}"));
  assert.ok(pageSrc.includes("Calculatrice autorisée selon les consignes de ton lycée ; le jour du bac, la page de garde du sujet fait foi."));

  // Corrigés repliés par défaut et figures SVG exactes
  assert.ok(corrSrc.includes("useState<Record<string, boolean>>({})"));
  assert.ok(corrSrc.includes("hidden={!expanded}"));
  assert.ok(corrSrc.includes("aria-expanded={expanded}"));
  assert.ok(figSrc.includes("ProbabilityTreeSvg"));
  assert.ok(figSrc.includes("VariationTableSvg"));
  assert.ok(figSrc.includes("ConvexityTableSvg"));

  // Trois offres, une seule fois chacune et dans le bon ordre
  const idxEnonce = pageSrc.indexOf("bacBlancExercises.map");
  const idxCopie = pageSrc.indexOf("href={COPIE_PATH}");
  const idxCorrige = pageSrc.indexOf("<BacBlancCorrection />");
  const idxStage = pageSrc.indexOf("<StageTeaser");
  const idxPack = pageSrc.indexOf("<TerminaleOffer");
  assert.ok(idxEnonce > 0 && idxCopie > idxEnonce && idxCorrige > idxCopie, "offre copie attendue entre énoncé et corrigé");
  assert.ok(idxStage > idxCorrige && idxPack > idxStage, "StageTeaser puis TerminaleOffer attendus après le corrigé");
  assert.equal((pageSrc.match(/<StageTeaser\b/g) ?? []).length, 1);
  assert.equal((pageSrc.match(/<TerminaleOffer\b/g) ?? []).length, 1);
  assert.equal((pageSrc.match(/href=\{COPIE_PATH\}/g) ?? []).length, 1);
  assert.ok(pageSrc.includes('eventName="click_teacher_copie_page"'));

  // Routes publiques, sitemap et maillage interne depuis les 3 pages demandées
  assert.ok(publicSeoRoutes.includes(ROUTE), "route manquante dans publicSeoRoutes");
  assert.ok(
    sitemapSrc.includes(`["${ROUTE}", new Date("2026-12-19T00:00:00.000Z")]`),
    "entrée sitemap du 19/12/2026 manquante",
  );
  for (const [label, src] of [
    ["annales-bac-maths-par-chapitre", annalesSrc],
    ["exercices-maths-terminale", exosSrc],
    ["stage-bac-blanc-maths-terminale", stageSrc],
  ]) {
    assert.ok(src.includes(`href="${ROUTE}"`), `lien vers ${ROUTE} manquant sur ${label}`);
  }
});

const builtHtmlPath = `.next/server/app${ROUTE}.html`;
const hasNextBuild = existsSync(builtHtmlPath);

test("bac-blanc-terminale: HTML statique généré par next build", { skip: !hasNextBuild }, async () => {
  const html = await readFile(builtHtmlPath, "utf8");

  // Sujet et en-tête d'impression
  assert.ok(html.includes("Bac blanc — Spécialité mathématiques — 4 heures"));
  for (const ex of bacBlancExercises) {
    assert.ok(html.includes(ex.title), `titre manquant dans le HTML : ${ex.title}`);
  }

  // Tous les panneaux de corrigé présents et repliés par défaut
  const totalQuestions = bacBlancExercises.reduce((acc, ex) => acc + ex.questions.length, 0);
  const expandedFalseCount = (html.match(/aria-expanded="false"/g) ?? []).length;
  assert.ok(
    expandedFalseCount >= totalQuestions,
    `attendu au moins ${totalQuestions} boutons aria-expanded="false", trouvé ${expandedFalseCount}`,
  );
  for (const ex of bacBlancExercises) {
    for (const q of ex.questions) {
      assert.ok(
        html.includes(`id="panel-corrige-${q.id}" hidden=""`),
        `panneau de corrigé ${q.id} doit être présent et replié (hidden="")`,
      );
    }
  }

  // Figures SVG rendues
  assert.ok(html.includes("Arbre pondéré de l’exercice 1"));
  assert.ok(html.includes("Tableau de variations de f sur ℝ"));
  assert.ok(html.includes("Tableau de signe de f″(x) et convexité de f"));

  // Les 3 liens d'offre présents et bien ordonnés
  assert.ok(html.includes(`href="${COPIE_PATH}"`), "lien offre copie absent");
  assert.ok(html.includes(`href="${STAGE_PATH}"`), "lien offre stage absent");
  assert.ok(html.includes('href="/bac-maths-2027#offre"'), "lien offre pack Terminale absent");

  const posEx4 = html.indexOf("id=\"exercice-4\"");
  const posCopie = html.indexOf(`href="${COPIE_PATH}"`);
  const posCorrige = html.indexOf("id=\"corrige\"");
  const posStage = html.indexOf(`href="${STAGE_PATH}"`);
  const posPack = html.indexOf('href="/bac-maths-2027#offre"');
  assert.ok(posEx4 > 0 && posCopie > posEx4 && posCorrige > posCopie, "ordre HTML copie incorrect");
  assert.ok(posStage > posCorrige && posPack > posStage, "ordre HTML stage/pack incorrect");

  // JSON-LD, rendu math propre (aucun glyphe combinant flèche ni token brut visible) et absence de TTC / 39 € / lien Stripe direct
  assert.ok(html.includes('"@type":"BreadcrumbList"'));
  assert.ok(html.includes('"@type":"FAQPage"'));
  const visibleHtml = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  assert.equal(html.includes("\u20d7"), false, "aucun caractère combinant flèche (U+20D7) dans le HTML");
  assert.equal(visibleHtml.includes("\\vec{"), false, "aucun token \\vec brut dans le HTML visible");
  assert.equal(visibleHtml.includes("\\bar{"), false, "aucun token \\bar brut dans le HTML visible");
  assert.equal(visibleHtml.includes("\\hat{"), false, "aucun token \\hat brut dans le HTML visible");
  assert.equal(/\bTTC\b/i.test(html), false, "le HTML ne doit contenir aucune mention TTC");
  assert.equal(html.includes("buy.stripe.com"), false, "aucun lien Stripe direct dans le HTML");
  assert.equal(/39\s?€/.test(html), false, "aucun ancien prix 39 € dans le HTML");
});
