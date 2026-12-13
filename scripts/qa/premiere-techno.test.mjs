// Contrôle de la page « automatismes Première technologique » (12 réponses courtes).
// Lancer : npm run test:premiere-techno
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { technoQuestions as bank } from "../../src/app/automatismes-maths-premiere-technologique/technoQuestions.ts";
import { checkShortAnswerAgainst } from "../../src/app/automatismes-maths-premiere/shortAnswer.ts";

const verdict = (q, text) => checkShortAnswerAgainst(text, q.spec).status;
const byId = Object.fromEntries(bank.map((q) => [q.id, q]));

assert.equal(bank.length, 12);
assert.equal(new Set(bank.map((q) => q.id)).size, 12);

// 1. Calculs indépendants (entiers exacts, sans flottants approximatifs).
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (n, d) => `${n / gcd(n, d)}/${d / gcd(n, d)}`;
const expected = {
  "techno-01": (150 * 100) / 600, // 25 %
  "techno-02": (35 * 240) / 100, // 84
  "techno-03": (18 * 100) / 12, // 150
  "techno-04": (100 + 8) / 100, // 1,08
  "techno-05": (80 * (100 - 15)) / 100, // 68
  "techno-06": ((300 - 250) * 100) / 250, // +20 %
  "techno-07": (110 * 120) / 100 - 100, // 1,1 x 1,2 = 1,32 -> +32 %
  "techno-08": Math.round((100 * 100) / 125 - 100), // 1/1,25 = 0,8 -> -20 %
  "techno-09": (8 - 2) / (3 - 1), // 3
  "techno-10": 5 + 10 * 3, // 35
  "techno-11": frac(27, 27 + 12), // 9/13
  "techno-12": frac(3 + 4, 3 + 5 + 4), // 7/12
};
assert.equal(expected["techno-07"], 32);
assert.equal(expected["techno-08"], -20);
assert.equal(90 + 60, 150);
const answers = {
  "techno-01": "25 %", "techno-02": "84", "techno-03": "150", "techno-04": "1,08",
  "techno-05": "68 €", "techno-06": "+20 %", "techno-07": "+32 %", "techno-08": "−20 %",
  "techno-09": "3", "techno-10": "35", "techno-11": "9/13", "techno-12": "7/12",
};
for (const q of bank) {
  const want = expected[q.id];
  const shown = q.expectedAnswer.replace("−", "-").replace(/[^0-9,/+-]/g, "").replace(",", ".");
  if (typeof want === "number") assert.equal(Number(shown), want, `${q.id} : réponse affichée ≠ calcul`);
  else assert.equal(shown, want, `${q.id} : réponse affichée ≠ calcul`);
  // 2. La réponse affichée et la saisie type sont acceptées par le normaliseur.
  assert.equal(verdict(q, q.expectedAnswer), "correct", `${q.id} refuse « ${q.expectedAnswer} »`);
  assert.equal(verdict(q, answers[q.id]), "correct", `${q.id} refuse « ${answers[q.id]} »`);
  // 3. Le placeholder, le vide et les erreurs-pièges ne sont pas acceptés.
  const example = q.placeholder.replace(/^Ex\. /, "");
  assert.notEqual(verdict(q, example), "correct", `${q.id} : le placeholder est une bonne réponse`);
  assert.notEqual(verdict(q, ""), "correct");
  assert.ok(!q.formatHint.includes(q.expectedAnswer), `${q.id} : l’indice contient la réponse`);
}

// Équivalences et pièges.
for (const [id, text] of [
  ["techno-01", "25%"], ["techno-02", "84.0"], ["techno-05", "68 euros"],
  ["techno-06", "20 %"], ["techno-06", "hausse de 20 %"], ["techno-07", "32"], ["techno-08", "-20 %"],
  ["techno-08", "baisse de 20 %"], ["techno-09", "m = 3"], ["techno-10", "u10 = 35"], ["techno-12", "7/12"],
  ["techno-04", "1.08"], ["techno-03", "150 élèves"],
]) assert.equal(verdict(byId[id], text), "correct", `${id} devrait accepter « ${text} »`);
for (const [id, text] of [
  ["techno-01", "4"], ["techno-02", "8400"], ["techno-03", "2,16"], ["techno-04", "0,08"],
  ["techno-05", "65"], ["techno-06", "16,7 %"], ["techno-07", "30 %"], ["techno-08", "-25 %"],
  ["techno-09", "1/3"], ["techno-10", "8"], ["techno-11", "27/90"], ["techno-12", "5/12"],
]) assert.notEqual(verdict(byId[id], text), "correct", `${id} accepte à tort « ${text} »`);
// Forme imposée : fraction irréductible.
assert.notEqual(verdict(byId["techno-11"], "27/39"), "correct");
assert.notEqual(verdict(byId["techno-12"], "14/24"), "correct");

// 4. Format 2027 : aucun QCM, 12 × 0,5 = 6 points.
assert.equal(bank.length * 0.5, 6);
for (const q of bank) assert.ok(!/QCM|propositions? (?:ci|A\.)/i.test(q.prompt), `${q.id} ressemble à un QCM`);

// 5. Honnêteté commerciale de la page.
const page = readFileSync(new URL("../../src/app/automatismes-maths-premiere-technologique/page.tsx", import.meta.url), "utf8");
assert.ok(page.includes("showUrgencyBanner={false}"));
assert.ok(/Première générale, spécialité mathématiques/.test(page));
assert.ok(/ne couvre pas encore les exercices longs de la voie technologique/.test(page));
assert.ok(!/39\s?€/.test(page), "ancien prix");
assert.ok(!/buy\.stripe\.com|googletagmanager/i.test(page), "aucun lien de paiement ni GTM sur cette page");
// Aucune phrase n’affirme que le pack couvre la voie technologique.
assert.ok(!/pack[^.]{0,80}(?:convient(?!-il)|couvre|est adapté|est conçu)[^.]{0,40}technolog/i.test(page.replace(/ne couvre pas encore[^.]*/g, "")));
for (const needle of ["MENE2622640N", "MENE2602918A", "21 juin 2027", "calculatrice"]) assert.ok(page.includes(needle), needle);

console.log("premiere-techno : 12 questions OK (calculs, normaliseur, honnêteté du pack)");
