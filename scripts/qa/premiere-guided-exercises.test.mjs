// Contrôle de la garde d'accès payant, de l'aperçu local hors production, de la frontière serveur et de l'intégrité des 6 exercices guidés Première (30 étapes).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  isPremiereGuidesLocalPreviewEnabled,
  PREMIERE_GUIDES_LOCAL_ENV_KEY,
} from "../../src/lib/premiere/localPreviewGate.ts";
import { getProgramTopicIds } from "../../src/data/programs.ts";
import {
  getPremiereGuidedExerciseById,
  getPremiereGuidedExercises,
  getPremiereGuidedExerciseSummaries,
} from "../../src/lib/premiere/guidedExercises.server.ts";

// 1. Verrou de recette locale : toujours fermé en production, fermé par défaut en dev.
assert.equal(
  isPremiereGuidesLocalPreviewEnabled({ NODE_ENV: "production" }),
  false,
);
assert.equal(
  isPremiereGuidesLocalPreviewEnabled({
    NODE_ENV: "production",
    [PREMIERE_GUIDES_LOCAL_ENV_KEY]: "1",
  }),
  false,
  "En production, le verrou doit rester fermé même si la variable locale vaut 1.",
);
for (const vercelEnv of ["production", "preview"]) {
  assert.equal(
    isPremiereGuidesLocalPreviewEnabled({
      NODE_ENV: "development",
      VERCEL_ENV: vercelEnv,
      [PREMIERE_GUIDES_LOCAL_ENV_KEY]: "1",
    }),
    false,
    `VERCEL_ENV=${vercelEnv} doit fermer l'aperçu local même avec la variable.`,
  );
}
assert.equal(
  isPremiereGuidesLocalPreviewEnabled({}),
  false,
  "Sans variable explicite, l'aperçu local reste fermé.",
);
assert.equal(
  isPremiereGuidesLocalPreviewEnabled({ NODE_ENV: "development" }),
  false,
  "En dev sans variable explicite, l'aperçu local doit rester fermé (garde serveur).",
);
assert.equal(
  isPremiereGuidesLocalPreviewEnabled({
    NODE_ENV: "development",
    [PREMIERE_GUIDES_LOCAL_ENV_KEY]: "true",
  }),
  false,
);
assert.equal(
  isPremiereGuidesLocalPreviewEnabled({
    NODE_ENV: "development",
    [PREMIERE_GUIDES_LOCAL_ENV_KEY]: "1",
  }),
  true,
  "En dev local avec SPRINTMATHS_LOCAL_PREMIERE_GUIDES=1, la recette est active.",
);

// 2. Frontière serveur & absence d'import client des données.
const root = process.cwd();
const serverDataSrc = readFileSync(
  resolve(root, "src/lib/premiere/guidedExercises.server.ts"),
  "utf8",
);
const indexPageSrc = readFileSync(
  resolve(root, "src/app/app/premiere/entrainement/page.tsx"),
  "utf8",
);
const detailPageSrc = readFileSync(
  resolve(root, "src/app/app/premiere/entrainement/[exerciseId]/page.tsx"),
  "utf8",
);
const clientSrc = readFileSync(
  resolve(
    root,
    "src/app/app/premiere/entrainement/[exerciseId]/PremiereGuidedExerciseClient.tsx",
  ),
  "utf8",
);

assert.ok(
  serverDataSrc.includes('import "server-only";'),
  "guidedExercises.server.ts doit importer server-only.",
);
assert.ok(
  !clientSrc.includes("guidedExercises.server"),
  "Le composant client ne doit jamais importer guidedExercises.server.",
);
assert.ok(
  !existsSync(resolve(root, "src/proxy.ts")),
  "src/proxy.ts (ancien 404 inconditionnel) doit être supprimé : la garde serveur prend le relais.",
);

const METADATA_CONST = "export const metadata = PREMIERE_TRAINING_METADATA";
const GUARD_IMPORT = 'import { requirePackPremiereAccess } from "@/lib/paidAccess"';
for (const [label, src] of [
  ["index", indexPageSrc],
  ["détail", detailPageSrc],
]) {
  assert.ok(
    src.includes('export const dynamic = "force-dynamic"') &&
      src.includes(GUARD_IMPORT) &&
      src.includes("await requirePackPremiereAccess(") &&
      src.includes(METADATA_CONST) &&
      !src.includes("generateMetadata") &&
      !src.includes("generateStaticParams"),
    `La page ${label} doit être dynamique, gardée par requirePackPremiereAccess et sans métadonnées spécifiques.`,
  );
}
assert.ok(
  indexPageSrc.includes('returnTo: "/app/premiere/entrainement"') &&
    indexPageSrc.indexOf("await requirePackPremiereAccess(") <
      indexPageSrc.indexOf("getPremiereGuidedExerciseSummaries()"),
  "L'index doit appeler la garde avec son chemin avant de lire les exercices.",
);
assert.ok(
  detailPageSrc.includes("returnTo: `/app/premiere/entrainement/${exerciseId}`") &&
    detailPageSrc.indexOf("await requirePackPremiereAccess(") <
      detailPageSrc.indexOf("getPremiereGuidedExerciseById(exerciseId)"),
  "Le détail doit appeler la garde avant tout accès aux données ou test d'existence.",
);
assert.ok(
  indexPageSrc.includes("PremiereSignOutButton") &&
    readFileSync(resolve(root, "src/actions/premiereSession.ts"), "utf8").includes(
      "clearAppSessionCookie()",
    ),
  "L'espace doit proposer la déconnexion (cookie serveur effacé).",
);
const trainingMetadataSrc = readFileSync(
  resolve(root, "src/lib/premiere/trainingMetadata.ts"),
  "utf8",
);
assert.ok(
  trainingMetadataSrc.includes('title: "Espace Pack Première — SprintMaths"') &&
    trainingMetadataSrc.includes("robots: sharedNoindexRobots"),
  "Les métadonnées Première doivent rester génériques et noindex.",
);

// 3. Absence de LaTeX brut et présence des deux retouches rédactionnelles demandées.
for (const forbiddenLatex of [
  "\\dfrac",
  "\\mathrm",
  "\\vec",
  "\\overrightarrow",
  "\\overline",
  "\\begin{",
  "$$",
  "\\leqslant",
  "\\geqslant",
  "\\iff",
  "\\times",
  "\\text{",
  "\\mathbb",
]) {
  assert.ok(
    !serverDataSrc.includes(forbiddenLatex),
    `LaTeX brut interdit détecté dans guidedExercises.server.ts : ${forbiddenLatex}`,
  );
}
assert.ok(
  serverDataSrc.includes("a pour seul point commun l’origine"),
  "Retouche rédactionnelle exponentielle absente.",
);
assert.ok(
  !serverDataSrc.includes("la coupe uniquement"),
  "Ancienne formulation 'la coupe' encore présente.",
);
assert.ok(
  serverDataSrc.includes("tire au hasard, successivement"),
  "Retouche rédactionnelle probabilités ('tire au hasard') absente.",
);

// 4. Intégrité du catalogue complet (6 exercices / 30 étapes / 6 thèmes) et rattachement à programs.ts.
const validTopicIds = new Set(getProgramTopicIds("bac-premiere"));
const allExercises = getPremiereGuidedExercises();
const summaries = getPremiereGuidedExerciseSummaries();

assert.equal(allExercises.length, 6, "Le catalogue doit contenir exactement 6 exercices guidés.");
assert.equal(summaries.length, 6, "getPremiereGuidedExerciseSummaries doit renvoyer 6 résumés.");

const expectedIds = [
  "prem-exponentielle-1",
  "prem-variables-aleatoires-1",
  "prem-geometrie-reperee-1",
  "prem-second-degre-1",
  "prem-suites-python-1",
  "prem-probabilites-conditionnelles-1",
];
assert.deepEqual(
  allExercises.map((ex) => ex.id),
  expectedIds,
  "Les identifiants des 6 exercices guidés doivent correspondre au catalogue attendu.",
);
assert.deepEqual(
  allExercises.map((ex) => ex.order),
  [1, 2, 3, 4, 5, 6],
  "L'ordre des exercices guidés doit être 1..6.",
);

const totalSteps = allExercises.reduce((sum, ex) => sum + ex.steps.length, 0);
assert.equal(totalSteps, 30, "Les 6 exercices doivent totaliser 30 étapes (5 chacun).");

const distinctThemes = new Set(allExercises.map((ex) => ex.focusLabel));
assert.equal(distinctThemes.size, 6, "Les 6 exercices doivent couvrir 6 thèmes distincts.");

for (const ex of allExercises) {
  assert.ok(
    validTopicIds.has(ex.chapterId),
    `Slug de chapitre Première attendu dans programs.ts : ${ex.chapterId}`,
  );
  assert.equal(ex.steps.length, 5, `L'exercice ${ex.id} doit comporter 5 étapes.`);
  assert.equal(ex.statementQuestions.length, 5, `L'exercice ${ex.id} doit comporter 5 questions d'énoncé.`);
  assert.ok(ex.objectives.length >= 4, `L'exercice ${ex.id} doit lister ses objectifs.`);
  assert.ok(ex.sampleWriting.blocks.length >= 3, `L'exercice ${ex.id} doit inclure un exemple de rédaction.`);
  assert.ok(ex.methodTakeaways.length >= 4, `L'exercice ${ex.id} doit inclure une méthode à retenir.`);
  assert.equal(getPremiereGuidedExerciseById(ex.id)?.id, ex.id);

  for (const [idx, step] of ex.steps.entries()) {
    assert.equal(step.number, idx + 1, `Numéro d'étape cohérent dans ${ex.id}`);
    assert.equal(step.hints.length, 2, `Chaque étape de ${ex.id} doit avoir 2 indices.`);
    assert.ok(step.hints[0].length > 0 && step.hints[1].length > 0, `Indices non vides dans ${ex.id}`);
    assert.ok(step.answer.length > 0, `Réponse non vide dans ${ex.id} étape ${step.number}`);
    assert.ok(step.correction.length > 0, `Correction non vide dans ${ex.id} étape ${step.number}`);
  }
}

for (const slug of [
  "derivation",
  "probabilites",
  "geometrie-reperage",
  "second-degre",
  "suites",
]) {
  assert.ok(
    validTopicIds.has(slug),
    `Slug de chapitre Première attendu dans programs.ts : ${slug}`,
  );
}

// 5. Fidélité des 3 nouveaux exercices v2 et rendu Python.
const ex4 = getPremiereGuidedExerciseById("prem-second-degre-1");
const ex5 = getPremiereGuidedExerciseById("prem-suites-python-1");
const ex6 = getPremiereGuidedExerciseById("prem-probabilites-conditionnelles-1");
assert.ok(ex4 && ex5 && ex6, "Les exercices 4, 5 et 6 doivent être accessibles par identifiant.");

const ex4Dump = JSON.stringify(ex4);
for (const expected of ["130x − 600", "245", "55", "[6 ; 20]", "[10 ; 16]", "−360"]) {
  assert.ok(ex4Dump.includes(expected), `Valeur clé manquante dans Ex. 4 : ${expected}`);
}

const ex5Dump = JSON.stringify(ex5);
for (const expected of ["700", "620", "556", "504,8", "2030", "300 MWh", "def seuil():", "while u >= 550:", "u = 0.8 * u + 60"]) {
  assert.ok(ex5Dump.includes(expected), `Valeur clé manquante dans Ex. 5 : ${expected}`);
}
const ex5Step5 = ex5.steps[4];
assert.ok(
  ex5Step5.questionBlocks?.some((b) => b.type === "code" && b.code.includes("def seuil():")),
  "L'étape 5 de l'exercice 5 doit embarquer le bloc Python incomplet dans questionBlocks.",
);
assert.ok(
  ex5Step5.correction.some((b) => b.type === "code" && b.code.includes("while u >= 550:")),
  "La correction de l'étape 5 de l'exercice 5 doit embarquer le bloc Python complété.",
);

const ex6Dump = JSON.stringify(ex6);
for (const expected of ["0,24", "0,42", "0,66", "0,198", "0,2p + 0,6", "60 %", "11"]) {
  assert.ok(ex6Dump.includes(expected), `Valeur clé manquante dans Ex. 6 : ${expected}`);
}
assert.ok(
  ex6.steps[0].correction.some((b) => b.type === "probability-tree"),
  "L'étape 1 de l'exercice 6 doit afficher l'arbre pondéré SVG.",
);

const mathContentSrc = readFileSync(
  resolve(root, "src/components/premiere/MathContent.tsx"),
  "utf8",
);
assert.ok(
  mathContentSrc.includes('case "code":') &&
    mathContentSrc.includes("<pre") &&
    mathContentSrc.includes("overflow-x-auto") &&
    mathContentSrc.includes("<code"),
  "MathContent.tsx doit rendre les blocs de code dans <pre><code> avec overflow-x-auto.",
);
assert.ok(
  indexPageSrc.includes("thèmes couverts") &&
    indexPageSrc.includes("totalSteps"),
  "L'index /app/premiere/entrainement doit afficher le compteur d'exercices, d'étapes et de thèmes couverts.",
);

console.log("OK premiere-guided-exercises.test.mjs (6 exercices / 30 étapes / 6 thèmes)");
