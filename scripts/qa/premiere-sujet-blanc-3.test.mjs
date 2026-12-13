// Contrôle de la fidélité, du barème 6 + 12 + 2 = 20, de la garde serveur et de l'étanchéité du sujet blanc n° 3 (Pack Première).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getPremiereSujetBlanc3 } from "../../src/lib/premiere/sujetBlanc3.server.ts";

const root = process.cwd();
const read = (p) => readFileSync(resolve(root, p), "utf8");

const dataSrc = read("src/lib/premiere/sujetBlanc3.server.ts");
const pageSrc = read("src/app/app/premiere/entrainement/sujet-blanc-3/page.tsx");
const page2Src = read("src/app/app/premiere/entrainement/sujet-blanc-2/page.tsx");
const viewSrc = read("src/components/premiere/PremiereMockExamView.tsx");
const clientSrc = read("src/components/premiere/PremiereMockExamClient.tsx");
const mathContentSrc = read("src/components/premiere/MathContent.tsx");
const indexSrc = read("src/app/app/premiere/entrainement/page.tsx");
const offerSrc = read("src/app/pack-epreuve-anticipee-maths-premiere/page.tsx");
const flagSrc = read("src/lib/premiereOffer.ts");
const trainingMetadataSrc = read("src/lib/premiere/trainingMetadata.ts");

// Rendu texte d'un contenu structuré (fractions « n/d », exposants « b^e », etc.).
function inline(node) {
  if (node == null) return "";
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(inline).join("");
  switch (node.kind) {
    case "strong":
    case "em":
    case "code":
    case "overline":
    case "hat":
      return node.text;
    case "sup":
      return `${node.base}^${node.exp}`;
    case "sub":
      return `${node.base}_${inline(node.sub)}`;
    case "frac":
      return `(${inline(node.num)})/(${inline(node.den)})`;
    case "vec":
      return `→${node.label}`;
    case "sqrt":
      return `√(${inline(node.content)})`;
    default:
      throw new Error(`segment inconnu : ${JSON.stringify(node)}`);
  }
}

function block(b) {
  switch (b.type) {
    case "paragraph":
    case "formula":
      return inline(b.content);
    case "note":
      return `${b.label} ${inline(b.content)}`;
    case "list":
      return b.items.map(inline).join("\n");
    case "code":
      return b.code;
    case "data-table":
      return [...b.headers.map(inline), ...b.rows.flat().map(inline)].join(" | ");
    case "variation-table":
      return [
        ...b.values.map(inline),
        ...(b.signs ?? []),
        ...b.variations.map((c) => (c.kind === "value" ? inline(c.value) : c.kind)),
      ].join(" | ");
    default:
      throw new Error(`bloc inconnu : ${b.type}`);
  }
}
const blocks = (arr) => (arr ?? []).map(block).join("\n");

const exam = getPremiereSujetBlanc3();

const statementText = [
  exam.title,
  ...Object.values(exam.examInfo),
  exam.part1.instruction,
  ...exam.part1.questions.map((q) => inline(q.statement)),
  exam.part2.instruction,
  ...exam.part2.exercises.flatMap((ex) => [
    blocks(ex.context),
    ...ex.questions.map((q) =>
      [blocks(q.statementLead), inline(q.statement), blocks(q.statementBlocks)].join("\n"),
    ),
  ]),
].join("\n");

const correctionText = [
  exam.part1.correctionIntro,
  ...exam.part1.questions.map(
    (q) => `${inline(q.expectedAnswer)} ${inline(q.calculation)} ${inline(q.commonError)}`,
  ),
  ...exam.part2.exercises.flatMap((ex) =>
    ex.questions.map(
      (q) => `${blocks(q.solution)} ${inline(q.bareme)} ${inline(q.commonError)}`,
    ),
  ),
].join("\n");

const baremeText = [
  exam.bareme.summaryRows.map((r) => `${r.block} ${r.points}`).join("\n"),
  exam.bareme.officialContext,
  exam.bareme.nonDoubleCountingRules.map((r) => `${r.title} ${r.body}`).join("\n"),
  inline(exam.bareme.applicationExample),
  exam.bareme.languageGridIntro,
  exam.bareme.languageCriteria.map((c) => `${c.name} ${c.levels.join(" ")}`).join("\n"),
  inline(exam.bareme.conversionIntro),
  exam.bareme.conversionTable.map((c) => `${c.scoreRange}:${c.points}`).join(" "),
  inline(exam.bareme.conversionNote),
].join("\n");

const everything = `${statementText}\n${correctionText}\n${baremeText}`;

const toNumber = (label) => Number(label.replace(/\s*pts?\s*$/, "").replace(",", "."));

// 1. Structure et barème : 6 + 12 + 2 = 20
assert.equal(exam.id, "sujet-blanc-3");
assert.equal(exam.number, 3);
assert.equal(exam.part1.questions.length, 12, "12 questions à réponses courtes");
assert.deepEqual(
  exam.part1.questions.map((q) => q.number),
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
);
for (const q of exam.part1.questions) {
  assert.equal(q.pointsLabel, "0,5 pt", `question ${q.number} : 0,5 pt`);
}
const part1Total = exam.part1.questions.reduce((s, q) => s + toNumber(q.pointsLabel), 0);
assert.equal(part1Total, 6, "première partie = 6 points");

assert.equal(exam.part2.exercises.length, 3, "3 exercices");
let part2Total = 0;
for (const ex of exam.part2.exercises) {
  const sum = ex.questions.reduce((s, q) => s + toNumber(q.pointsLabel), 0);
  assert.equal(sum, 4, `exercice ${ex.number} : 4 points (relevé ${sum})`);
  assert.equal(ex.pointsLabel, "4 points");
  part2Total += sum;
}
assert.equal(part2Total, 12, "seconde partie = 12 points de mathématiques");
assert.equal(part1Total + part2Total + 2, 20, "6 + 12 + 2 = 20");
assert.deepEqual(
  exam.bareme.summaryRows.map((r) => r.points),
  ["6", "12", "2"],
);
assert.equal(exam.bareme.totalPoints, "20");
assert.deepEqual(
  exam.part2.exercises.map((ex) => ex.questions.length),
  [4, 4, 4],
);
assert.ok(
  exam.part2.exercises[1].questions.map((q) => q.pointsLabel).join(" ") ===
    "0,75 pt 1 pt 1 pt 1,25 pt",
  "exercice 2 : 0,75 + 1 + 1 + 1,25",
);
assert.equal(exam.bareme.conversionTable.length, 9, "9 paliers de conversion S → points");
assert.equal(exam.bareme.languageCriteria.length, 4, "4 critères de langue");
for (const c of exam.bareme.languageCriteria) assert.equal(c.levels.length, 4);
assert.ok(
  exam.examInfo.part2Summary.includes("12 points de mathématiques") &&
    exam.examInfo.part2Summary.includes("2 points de maîtrise de la langue") &&
    exam.examInfo.languageNote.includes("compris dans les 20 points") &&
    exam.examInfo.languageNote.includes("une seule fois"),
  "les 2 points de langue sont inclus dans les 20 et comptés une seule fois",
);
assert.ok(
  baremeText.includes("4,5 sur 6") && baremeText.includes("total 4,5 + 9,5 = 14 sur 20"),
  "exemple d'application du barème (14 sur 20)",
);

// 2. Aucun QCM : réponses courtes uniquement
assert.equal(/QCM|cocher|choix multiple/i.test(everything), false, "aucun QCM");

// 3. Fidélité mathématique (valeurs clés du sujet validé)
for (const expected of [
  "(3)/(4) ÷ (9)/(10)",
  "(5)/(6)",
  "0,6",
  "72 euros",
  "2 h 30 min",
  "16x",
  "(2x − 2)(2x + 4)",
  "4(x − 1)(x + 2)",
  "x = −2 ou x = 5",
  "13",
  "−4",
  "−23",
  "(π)/(3)",
  "0,82",
  "cos(x) = −(3)/(5)",
  "−(4)/(5)",
  "{−(5π)/(6) ; (5π)/(6)}",
  "[(π)/(4) ; (3π)/(4)]",
  "(1)/(4) d’un tour",
  "u_n + 1 = 0,5 u_n + 40",
  "= 60",
  "= 70",
  "v_0 = u_0 − 80 = 40 − 80 = −40",
  "géométrique de raison 0,5",
  "80 − 40 × 0,5^n",
  "strictement croissante",
  "20 × 0,5^n",
  "u <= 79",
  "u = 0.5 * u + 40",
  "78,75",
  "79,375",
  "seuil() renvoie 6",
  "septième prise",
  "f’(x) = −(x + 1) e^−x",
  "e^−x > 0",
  "6 e^−4",
  "y = e",
  "−x + 2",
  "(0 ; 2)",
  "x e^−x",
  "en dessous",
  "au-dessus",
  "2^n > 40",
  "14 sur 20",
]) {
  assert.ok(everything.includes(expected), `valeur attendue absente du sujet n° 3 : ${expected}`);
}

// 4. Bloc Python : proprement structuré (énoncé à compléter + corrigé complété)
const q24 = exam.part2.exercises[1].questions[3];
const statementCode = (q24.statementBlocks ?? []).find((b) => b.type === "code");
assert.ok(statementCode, "l'énoncé de l'exercice 2 contient un bloc de code");
assert.equal(statementCode.language, "python");
assert.equal(
  statementCode.code,
  [
    "def seuil():",
    "    n = 0",
    "    u = 40",
    "    while ...:",
    "        u = ...",
    "        n = n + 1",
    "    return n",
  ].join("\n"),
  "code à compléter, indentation conservée",
);
const solutionCode = q24.solution.find((b) => b.type === "code");
assert.ok(solutionCode?.code.includes("    while u <= 79:\n        u = 0.5 * u + 40\n        n = n + 1"));
assert.ok(
  mathContentSrc.includes("<pre") && mathContentSrc.includes('<code className="block whitespace-pre">'),
  "le bloc de code est rendu par <pre><code>",
);
assert.ok(
  /print:bg-white/.test(mathContentSrc.slice(mathContentSrc.indexOf('case "code"'))) &&
    /print:text-black/.test(mathContentSrc.slice(mathContentSrc.indexOf('case "code"'))),
  "le bloc de code est lisible à l'impression (fond blanc, texte noir)",
);
assert.ok(
  viewSrc.includes("q.statementBlocks") && viewSrc.includes("q.statementLead"),
  "la vue imprimable affiche les blocs d'énoncé (code, parties)",
);

// 5. Énoncé étanche : aucune réponse ni corrigé dans le texte imprimable
for (const leak of [
  "Réponse attendue",
  "Erreur fréquente",
  "Barème indicatif :",
  "seuil() renvoie",
  "while u <= 79",
  "Corrigé",
  "79,375",
]) {
  assert.equal(statementText.includes(leak), false, `fuite dans l'énoncé : ${leak}`);
}
assert.ok(
  clientSrc.includes("print:hidden"),
  "corrigé et barème masqués à l'impression (print:hidden)",
);
assert.ok(
  /hidden=\{!isOpen\(/.test(clientSrc),
  "corrigé fermé par défaut (hidden)",
);

// 6. Absence de LaTeX brut, de la section intégrateur et de résidus
for (const forbidden of [
  "\\dfrac",
  "\\frac",
  "\\mathrm",
  "\\vec",
  "\\overrightarrow",
  "\\left",
  "\\right",
  "\\begin{",
  "\\leqslant",
  "\\geqslant",
  "\\iff",
  "\\times",
  "\\text{",
  "\\mathbb",
  "\\pi",
  "\\sqrt",
  "$$",
  "Calibrage et couverture",
  "usage de l'intégrateur",
  "à l’usage de l’intégrateur",
  "verif_sujet_blanc_3",
  "Couverture par rapport",
]) {
  assert.equal(dataSrc.includes(forbidden), false, `chaîne interdite dans sujetBlanc3.server.ts : ${forbidden}`);
}
assert.equal(/(^|[^a-zA-Z])\$[^$\n]{1,40}\$/.test(everything), false, "aucun délimiteur $...$ résiduel");
assert.equal(/<\/?[a-z]+>/i.test(everything), false, "aucune balise HTML brute");
assert.equal(everything.includes("**"), false, "aucun marquage markdown résiduel");
assert.ok(dataSrc.includes('import "server-only";'), "sujetBlanc3.server.ts importe server-only");

// 7. Garde serveur avant lecture des données, métadonnées génériques noindex
assert.ok(
  pageSrc.includes('import { requirePackPremiereAccess } from "@/lib/paidAccess"') &&
    pageSrc.includes("await requirePackPremiereAccess(") &&
    pageSrc.includes('returnTo: "/app/premiere/entrainement/sujet-blanc-3"'),
  "la page sujet-blanc-3 appelle requirePackPremiereAccess avec son chemin exact",
);
assert.ok(
  pageSrc.includes("isPremiereGuidesLocalPreviewEnabled()") &&
    pageSrc.indexOf("await requirePackPremiereAccess(") < pageSrc.indexOf("getPremiereSujetBlanc3()"),
  "requirePackPremiereAccess est appelé avant getPremiereSujetBlanc3()",
);
assert.ok(
  pageSrc.includes("export default async function") &&
    pageSrc.includes('export const dynamic = "force-dynamic"') &&
    pageSrc.includes("export const metadata = PREMIERE_TRAINING_METADATA") &&
    !pageSrc.includes("generateMetadata") &&
    !pageSrc.includes("notFound"),
  "page dynamique, métadonnées génériques statiques, aucun notFound inconditionnel",
);
assert.ok(
  !pageSrc.includes("sujetBlanc2") && !page2Src.includes("sujetBlanc3"),
  "chaque page ne lit que son propre sujet",
);
assert.ok(
  trainingMetadataSrc.includes('title: "Espace Pack Première — SprintMaths"') &&
    trainingMetadataSrc.includes("robots: sharedNoindexRobots"),
  "métadonnées génériques noindex",
);
assert.ok(
  !existsSync(resolve(root, "src/proxy.ts")),
  "pas de proxy 404 inconditionnel : la garde serveur prend le relais",
);
assert.ok(
  !clientSrc.includes(".server") && !viewSrc.includes(".server"),
  "composants partagés : jamais d'import de données .server",
);
assert.ok(
  /\{\s*localPreview\s*\?\s*\(\s*<span[^>]*>\s*Recette locale/.test(viewSrc),
  "badge « Recette locale » uniquement en aperçu local",
);

// 8. Index du parcours et page de vente (vente toujours fermée)
assert.ok(
  indexSrc.includes('href: "/app/premiere/entrainement/sujet-blanc-2"') &&
    indexSrc.includes('href: "/app/premiere/entrainement/sujet-blanc-3"') &&
    indexSrc.includes("2 sujets"),
  "l'index présente les sujets blancs n° 2 et n° 3",
);
for (const required of [
  "6 exercices guidés",
  "30 étapes",
  "2 sujets blancs complets",
  "n° 2 et n° 3",
  "5 pages A4",
]) {
  assert.ok(offerSrc.includes(required), `page de vente : mention absente : ${required}`);
}
assert.ok(
  /PACK_PREMIERE_PUBLIC_ACTIVE(:\s*boolean)?\s*=\s*true/.test(flagSrc),
  "PACK_PREMIERE_PUBLIC_ACTIVE est à true (vente ouverte le 13/12/2026, d192)",
);

console.log("OK premiere-sujet-blanc-3.test.mjs");
