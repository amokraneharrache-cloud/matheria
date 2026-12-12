// Contrôle du verrou local, de la frontière serveur et de l'intégrité des 3 exercices guidés Première.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  isPremiereGuidesLocalPreviewEnabled,
  PREMIERE_GUIDES_LOCAL_ENV_KEY,
} from "../../src/lib/premiere/localPreviewGate.ts";
import { getProgramTopicIds } from "../../src/data/programs.ts";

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
assert.equal(
  isPremiereGuidesLocalPreviewEnabled({ NODE_ENV: "development" }),
  false,
  "En dev sans variable explicite, la route doit rester fermée.",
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
  indexPageSrc.includes('export const dynamic = "force-dynamic"') &&
    indexPageSrc.includes("isPremiereGuidesLocalPreviewEnabled()") &&
    indexPageSrc.includes("notFound()"),
  "La page d'index doit être dynamique et protégée par notFound().",
);
assert.ok(
  detailPageSrc.includes('export const dynamic = "force-dynamic"') &&
    detailPageSrc.includes("isPremiereGuidesLocalPreviewEnabled()") &&
    detailPageSrc.includes("notFound()") &&
    !detailPageSrc.includes("generateStaticParams"),
  "La page d'exercice doit être dynamique, sans generateStaticParams, et protégée par notFound().",
);

// 3. Absence de LaTeX brut et présence des deux retouches rédactionnelles demandées.
for (const forbiddenLatex of ["\\dfrac", "\\mathrm", "\\vec", "\\begin{", "$$", "\\leqslant", "\\geqslant"]) {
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

// 4. Chapitres rattachés aux slugs existants de bac-premiere dans programs.ts.
const validTopicIds = new Set(getProgramTopicIds("bac-premiere"));
for (const slug of ["derivation", "probabilites", "geometrie-reperage"]) {
  assert.ok(
    validTopicIds.has(slug),
    `Slug de chapitre Première attendu dans programs.ts : ${slug}`,
  );
}

console.log("OK premiere-guided-exercises.test.mjs");
