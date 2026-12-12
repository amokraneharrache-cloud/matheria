// Contrôle de la correction des 50 automatismes Première (format 2027).
// Lancer : npm run test:premiere
import assert from "node:assert/strict";
import { automationQuestions as bank } from "../../src/app/automatismes-maths-premiere/questions.ts";
import {
  checkShortAnswer,
  shortAnswerSpecIds,
} from "../../src/app/automatismes-maths-premiere/shortAnswer.ts";

const byId = new Map(bank.map((q) => [q.id, q]));
const verdict = (id, text) => checkShortAnswer(text, byId.get(id)).status;

assert.equal(bank.length, 50);
assert.deepEqual([...shortAnswerSpecIds].sort(), bank.map((q) => q.id).sort());

// 1. Chaque réponse attendue affichée est acceptée ; aucun exemple de saisie n’est une bonne réponse.
for (const q of bank) {
  assert.equal(verdict(q.id, q.expectedAnswer), "correct", `${q.id} refuse sa réponse affichée « ${q.expectedAnswer} »`);
  const example = q.placeholder.replace(/^Ex\. /, "");
  assert.notEqual(verdict(q.id, example), "correct", `${q.id} : le placeholder « ${example} » est une bonne réponse`);
  assert.ok(!q.formatHint.includes(q.expectedAnswer), `${q.id} : l’indice contient la réponse`);
}

// 2. Équivalences raisonnables acceptées (là où la consigne ne fige pas la forme).
const accepted = [
  ["calcul-01", " 11 / 12 "], ["calcul-04", "0.125"], ["calcul-04", "0,1250"], ["calcul-04", "1/8"],
  ["calcul-05", "27"], ["calcul-07", "8,0"],
  ["calcul-08", "1,8 × 10⁴"], ["calcul-08", "1,8*10^4"], ["calcul-08", "1,8 x 10^4"], ["calcul-08", "1.8.10^4"],
  ["calcul-08", "1,8 × 10^{4}"], ["calcul-08", "1,8 × 10^(4)"],
  ["calcul-09", "24 images/s"], ["calcul-09", "24 images par seconde"],
  ["algebre-01", "x² + 6x + 9"], ["algebre-01", "6x + x² + 9"], ["algebre-01", "9+6x+x^2"], ["algebre-01", "x^2+6*x+9"],
  ["algebre-02", "(2x-3)(2x+3)"], ["algebre-02", "(2x+3)*(2x-3)"], ["algebre-02", "(3-2x)(-2x-3)"],
  ["algebre-02", "4(x-3/2)(x+3/2)"], ["algebre-02", "(4x-6)(x+3/2)"],
  ["algebre-03", "x = 6"], ["algebre-03", "{6}"], ["algebre-03", "S = {6}"],
  ["algebre-04", "x = 2 ou x = −5/2"], ["algebre-04", "x = 2 ; x = −5/2"], ["algebre-04", "-2,5 et 2"],
  ["algebre-04", "S = {2 ; -5/2}"], ["algebre-04", "{-5/2;2}"],
  ["algebre-05", "]-4;1["], ["algebre-05", "x ∈ ]−4 ; 1["], ["algebre-05", "-4<x<1"], ["algebre-05", "x>-4 et x<1"], ["algebre-05", "1>x>-4"],
  ["algebre-06", "-11+4x"], ["algebre-06", "4x-11"],
  ["algebre-07", "x≥2"], ["algebre-07", "2<=x"], ["algebre-07", "[2;+∞["], ["algebre-07", "S = [2 ; +inf["],
  ["algebre-08", "a = E*c + b"], ["algebre-08", "a=b+cE"], ["algebre-08", "Ec+b"], ["algebre-08", "a = (E×c) + b"],
  ["algebre-09", "±3/2"], ["algebre-09", "x = ±1,5"], ["algebre-09", "-1,5 ; 1,5"], ["algebre-09", "x=3/2 ou x=-3/2"], ["algebre-09", "{-3/2 ; 3/2}"],
  ["algebre-10", "50 J"], ["algebre-10", "E = 50 J"], ["algebre-10", "50 joules"],
  ["proportions-02", "1.12"], ["proportions-02", "28/25"],
  ["proportions-03", "-4"], ["proportions-03", "−4 %"], ["proportions-03", "baisse de 4 %"],
  ["proportions-04", "120€"], ["proportions-04", "120 euros"],
  ["proportions-05", "15%"], ["proportions-06", "+6"], ["proportions-06", "6 points de pourcentage"],
  ["proportions-07", "15 %"], ["proportions-07", "+15,0 %"], ["proportions-07", "hausse de 15%"],
  ["proportions-09", "21"], ["proportions-10", "30 élèves"],
  ["fonctions-01", "m = 2"], ["fonctions-02", "f(2) = -2"], ["fonctions-03", "x=3"],
  ["fonctions-04", "y = -2x + 7"], ["fonctions-04", "y = 7 - 2x"], ["fonctions-04", "-2x+7"],
  ["fonctions-06", "-2 et 2"], ["fonctions-06", "±2"],
  ["fonctions-08", "x<3"], ["fonctions-08", "3>x"], ["fonctions-08", "]-∞ ; 3["],
  ["geometrie-01", "BC = 10 cm"], ["geometrie-01", "10cm"], ["geometrie-02", "18 cm²"], ["geometrie-02", "18 cm^2"], ["geometrie-03", "6cm"],
  ["statistiques-01", "15/2"], ["statistiques-01", "7.5"],
  ["probabilites-01", "73/100"], ["probabilites-01", "73 %"],
  ["probabilites-02", "5/20"], ["probabilites-02", "0,25"], ["probabilites-02", "25 %"],
  ["probabilites-03", "20 %"], ["probabilites-03", "1/5"], ["probabilites-03", "0.20"],
  ["probabilites-04", "60 %"], ["probabilites-04", "18/30"], ["probabilites-04", "0,6"],
  ["probabilites-05", "8/25"], ["probabilites-05", "32%"],
];
for (const [id, text] of accepted) assert.equal(verdict(id, text), "correct", `${id} devrait accepter « ${text} »`);

// 3. Valeur juste mais forme imposée par la consigne : « format », sans point, avec un message clair.
const formatOnly = [
  ["calcul-01", "22/24"], ["calcul-01", "0,91666"], ["calcul-02", "14/24"], ["calcul-03", "2/28"], ["calcul-10", "10/12"],
  ["calcul-04", "2/16"], ["calcul-05", "54/2"],
  ["calcul-08", "18000"], ["calcul-08", "18*10^3"],
  ["algebre-01", "(x+3)^2"], ["algebre-01", "x²+3x+3x+9"], ["algebre-01", "x*(x+6)+9"],
  ["algebre-02", "4x²-9"], ["algebre-02", "(4x²-9)"], ["algebre-06", "3(2x-1)-2(x+4)"],
  ["proportions-03", "-0,04"], ["proportions-05", "0,15"], ["proportions-07", "0,15"],
];
for (const [id, text] of formatOnly) {
  const result = checkShortAnswer(text, byId.get(id));
  // 0,91666 n’est pas exactement 11/12 : seule une valeur exacte peut être « format ».
  if (text === "0,91666") {
    assert.equal(result.status, "wrong");
    continue;
  }
  assert.equal(result.status, "format", `${id} « ${text} » devrait être signalé comme format`);
  assert.ok(result.note && result.note.includes("juste") || /proportion/.test(result.note ?? ""), `${id} : message manquant`);
}

// 4. Vrais faux positifs et saisies tronquées : refusés.
const rejected = [
  ["calcul-01", "4/10"], ["calcul-01", "11/"], ["calcul-01", "3/4+1/6"], ["calcul-05", "(3^2*3^4)/3^3"], ["calcul-05", "3^3"], ["calcul-05", "2700 %"],
  ["calcul-04", "1/2^3"], ["calcul-04", "0,12"], ["calcul-04", "12,5 %"], ["calcul-08", "1,8 × 10^5"], ["calcul-08", "1,8 × 10"],
  ["calcul-08", "1,8 × 10^{4"], ["calcul-08", "1,8 × 10^4}"], ["calcul-08", "1,8 × 10^(4"], ["calcul-08", "1,8 × 10^4)"], ["calcul-08", "1,8 × 10^{4)"],
  ["calcul-09", "2400 %"],
  ["algebre-01", "x^2+6x+8"], ["algebre-01", "x^2+9"], ["algebre-01", "x^2+6x+9=0"], ["algebre-01", "x²+6x+"],
  ["algebre-02", "(2x-3)(2x-3)"], ["algebre-02", "(2x-3)(2x+3"], ["algebre-02", "(2x-3)(2x+3))"],
  ["algebre-03", "y = 6"], ["algebre-03", "{6"], ["algebre-03", "6}"], ["algebre-03", "x=7"],
  ["algebre-04", "2 ; -5/2 ; 0"], ["algebre-04", "S = {2 ; -5/2"], ["algebre-04", "2"], ["algebre-04", "2 et 5/2"], ["algebre-04", "±2"],
  ["algebre-05", "]-4;1]"], ["algebre-05", "[-4;1["], ["algebre-05", "]-4;1"], ["algebre-05", "-4<x"], ["algebre-05", "x<1"],
  ["algebre-07", "x>2"], ["algebre-07", "x<=2"], ["algebre-07", "[2;+inf]"], ["algebre-07", "[2;"],
  ["algebre-08", "a = E*c - b"], ["algebre-08", "a = E*c"], ["algebre-08", "b = E*c + a"], ["algebre-08", "a = E/c + b"],
  ["algebre-09", "3/2"], ["algebre-09", "±3/4"], ["algebre-09", "3/2 ; 3/2"], ["algebre-09", "-3/2 ; 3/2 ; 1"],
  ["algebre-10", "50 W"], ["algebre-10", "e = 50 j j"], ["algebre-10", "5000 %"],
  ["proportions-03", "4 %"], ["proportions-03", "baisse de -4 %"], ["proportions-03", "hausse de 4 %"],
  ["proportions-07", "-15 %"], ["proportions-08", "-25 %"], ["proportions-09", "+20 %"],
  ["proportions-04", "150"], ["proportions-04", "12000 %"], ["proportions-06", "6 %"], ["proportions-06", "600 %"], ["proportions-10", "3000 %"],
  ["fonctions-01", "m"], ["fonctions-02", "2"], ["fonctions-04", "y = 2x + 7"], ["fonctions-04", "y = -2x"], ["fonctions-04", "y = -2x + 7 = 0"],
  ["fonctions-06", "2"], ["fonctions-06", "-2 ; 2 ; 0"], ["fonctions-08", "x>3"], ["fonctions-08", "x<=3"],
  ["geometrie-01", "10 m"], ["geometrie-01", "1000 %"], ["geometrie-02", "18 cm"], ["geometrie-02", "1800 %"], ["geometrie-03", "BC = 6"], ["geometrie-03", "600 %"], ["geometrie-03", "600 % cm"],
  ["statistiques-01", "7"], ["probabilites-03", "20"], ["probabilites-03", "0,02"], ["probabilites-02", "4/1"],
  ["probabilites-04", "6/10 %"], ["probabilites-05", "0,3"], ["probabilites-05", "0,32 ou 0,5"],
  // Saisies hors limites : débordement arithmétique et longueur excessive (doivent rendre « wrong » sans bloquer).
  ["algebre-01", "(999999999999x + 999999999999)^8"],
  ["calcul-08", "999999999999 × 10^12"],
  ["calcul-01", "1".repeat(200)],
  ["algebre-01", `${"x+".repeat(80)}x`],
];
for (const [id, text] of rejected) assert.notEqual(verdict(id, text), "correct", `${id} ne doit pas accepter « ${text} »`);

// 5. Simulation du relecteur : 12 bonnes réponses écrites autrement → 6 / 6.
const mixed = [
  ["calcul-01", "11/12"], ["calcul-02", "7/12"], ["calcul-03", "1/14"], ["algebre-01", "6x + x² + 9"],
  ["algebre-02", "(3-2x)(-2x-3)"], ["proportions-01", "36"], ["proportions-02", "1,12"],
  ["fonctions-01", "2"], ["fonctions-02", "-2"], ["geometrie-01", "10 cm"], ["statistiques-01", "7,5"], ["probabilites-01", "0,73"],
];
assert.equal(mixed.filter(([id, t]) => verdict(id, t) === "correct").length, 12);
console.log(
  `Correction réponses courtes : ${accepted.length} équivalences acceptées, ${formatOnly.length} « valeur juste, forme à corriger », ${rejected.length} refusées, 50 questions couvertes.`,
);
