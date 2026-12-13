// Contrôle de la garde d'accès payant, de l'aperçu local hors production, de la frontière serveur et de l'intégrité des 3 exercices guidés Première.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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
