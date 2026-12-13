// Contrôle de la frontière serveur, du verrou local, de l'absence de LaTeX brut et de l'intégrité du sujet blanc n° 2.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  resolve(
    root,
    "src/app/app/premiere/entrainement/sujet-blanc-2/PremiereMockExamClient.tsx",
  ),
  "utf8",
);
const indexPageSrc = readFileSync(
  resolve(root, "src/app/app/premiere/entrainement/page.tsx"),
  "utf8",
);
const proxySrc = readFileSync(resolve(root, "src/proxy.ts"), "utf8");

// 1. Frontière serveur & verrou local avant lecture des données
assert.ok(
  proxySrc.includes("isPremiereGuidesLocalPreviewEnabled()") &&
    proxySrc.includes('"/app/premiere/entrainement"') &&
    proxySrc.includes('"/app/premiere/entrainement/:path*"') &&
    proxySrc.includes("status: 404"),
  "src/proxy.ts doit fermer /app/premiere/entrainement en HTTP 404 hors aperçu local (HTML et RSC).",
);
assert.ok(
  !pageSrc.includes("export const metadata") &&
    pageSrc.includes("export function generateMetadata"),
  "sujet-blanc-2 ne doit pas exposer de metadata statique hors aperçu local.",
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
  pageSrc.includes('export const dynamic = "force-dynamic"') &&
    pageSrc.includes("sharedNoindexRobots") &&
    pageSrc.includes("isPremiereGuidesLocalPreviewEnabled()") &&
    pageSrc.includes("notFound()"),
  "La page sujet-blanc-2 doit être dynamique, noindex et protégée par notFound().",
);
assert.ok(
  pageSrc.indexOf("notFound()") < pageSrc.indexOf("getPremiereSujetBlanc2()"),
  "notFound() doit être appelé avant getPremiereSujetBlanc2().",
);
assert.ok(
  indexPageSrc.includes("/app/premiere/entrainement/sujet-blanc-2"),
  "L'index du parcours doit pointer vers sujet-blanc-2 en mode recette.",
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
