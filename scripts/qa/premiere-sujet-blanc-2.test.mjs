// Contrôle de la frontière serveur, de la garde d'accès payant, de l'absence de LaTeX brut et de l'intégrité du sujet blanc n° 2.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const serverDataSrc = readFileSync(
  resolve(root, "src/lib/premiere/sujetBlanc2.server.ts"),
  "utf8",
);
const pageSrc = readFileSync(
  resolve(root, "src/app/app/premiere/entrainement/sujet-blanc-2/page.tsx"),
  "utf8",
);
const clientSrc = readFileSync(
  resolve(root, "src/components/premiere/PremiereMockExamClient.tsx"),
  "utf8",
);
const viewSrc = readFileSync(
  resolve(root, "src/components/premiere/PremiereMockExamView.tsx"),
  "utf8",
);
const indexPageSrc = readFileSync(
  resolve(root, "src/app/app/premiere/entrainement/page.tsx"),
  "utf8",
);
const trainingMetadataSrc = readFileSync(
  resolve(root, "src/lib/premiere/trainingMetadata.ts"),
  "utf8",
);

// 1. Garde serveur d'accès payant avant lecture des données (plus de verrou 404 inconditionnel)
assert.ok(
  !existsSync(resolve(root, "src/proxy.ts")),
  "src/proxy.ts (ancien 404 inconditionnel) doit être supprimé : la garde serveur prend le relais.",
);
assert.ok(
  pageSrc.includes('import { requirePackPremiereAccess } from "@/lib/paidAccess"') &&
    pageSrc.includes("await requirePackPremiereAccess(") &&
    pageSrc.includes('returnTo: "/app/premiere/entrainement/sujet-blanc-2"'),
  "La page sujet-blanc-2 doit appeler requirePackPremiereAccess avec son chemin exact.",
);
assert.ok(
  pageSrc.includes("isPremiereGuidesLocalPreviewEnabled()") &&
    pageSrc.indexOf("await requirePackPremiereAccess(") <
      pageSrc.indexOf("getPremiereSujetBlanc2()"),
  "requirePackPremiereAccess doit être appelé avant getPremiereSujetBlanc2().",
);
assert.ok(
  pageSrc.includes("export default async function") &&
    pageSrc.includes('export const dynamic = "force-dynamic"') &&
    pageSrc.includes("export const metadata = PREMIERE_TRAINING_METADATA") &&
    !pageSrc.includes("generateMetadata") &&
    !pageSrc.includes("notFound"),
  "sujet-blanc-2 : page dynamique, métadonnées génériques statiques, aucun notFound inconditionnel.",
);
assert.ok(
  trainingMetadataSrc.includes('title: "Espace Pack Première — SprintMaths"') &&
    trainingMetadataSrc.includes("robots: sharedNoindexRobots"),
  "Les métadonnées Première doivent rester génériques et noindex.",
);
assert.ok(
  /\{\s*localPreview\s*\?\s*\(\s*<span[^>]*>\s*Recette locale/.test(viewSrc) &&
    pageSrc.includes("localPreview={localPreview}"),
  'Le badge « Recette locale » ne doit apparaître qu\'en aperçu local.',
);
assert.ok(
  serverDataSrc.includes('import "server-only";'),
  "sujetBlanc2.server.ts doit importer server-only.",
);
assert.ok(
  !clientSrc.includes("sujetBlanc2.server"),
  "PremiereMockExamClient ne doit jamais importer sujetBlanc2.server.",
);
assert.ok(
  indexPageSrc.includes("/app/premiere/entrainement/sujet-blanc-2"),
  "L'index du parcours doit pointer vers sujet-blanc-2.",
);
assert.ok(
  clientSrc.includes("print:hidden"),
  "Le bloc corrigé et barème doit être masqué à l'impression (print:hidden).",
);

// 2. Absence de LaTeX brut et de la section interne intégrateur
for (const forbidden of [
  "\\dfrac",
  "\\mathrm",
  "\\vec",
  "\\overrightarrow",
  "\\overline",
  "\\widehat",
  "\\begin{",
  "$$",
  "\\leqslant",
  "\\geqslant",
  "\\iff",
  "\\times",
  "\\text{",
  "\\mathbb",
  "Calibrage et couverture",
  "usage de l'intégrateur",
]) {
  assert.ok(
    !serverDataSrc.includes(forbidden),
    `Chaîne interdite détectée dans sujetBlanc2.server.ts : ${forbidden}`,
  );
}

// 3. Vérification de la répartition et des valeurs clés de la source
for (const expected of [
  "6 points",
  "12 points de mathématiques",
  "2 points de maîtrise de la langue",
  "0,03",
  "360 L",
  "67 %",
  "+15 %",
  "]−3 ; +∞[",
  "y = −3x + 7",
  "9 cm",
  "0,32",
  "2x + 3y − 24 = 0",
  "(−1 ; 0) et (3 ; 0)",
  "0,064",
  "0,216",
  "0,288",
  "0,432",
  "1,8",
  "2,2",
  "3,96",
  "0,72",
  "200 objets",
  "8 euros",
  "[1 ; 4]",
  "−6x + 16",
  "15,25 sur 20",
]) {
  assert.ok(
    serverDataSrc.includes(expected),
    `Valeur attendue absente de sujetBlanc2.server.ts : ${expected}`,
  );
}

console.log("OK premiere-sujet-blanc-2.test.mjs");
