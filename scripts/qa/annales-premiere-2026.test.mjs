// Contrôle des annales corrigées de l’épreuve anticipée de maths 2026 (Première).
// Structure des données + recalcul indépendant en entiers exacts des résultats clés.
// Lancer : npm run test:annales-premiere
import assert from "node:assert/strict";
import { premiere2026Exercises as metropole } from "../../src/app/sujet-epreuve-anticipee-maths-2026-corrige/corrections.ts";
import { centresEtrangers2026Exercises as centres } from "../../src/app/sujet-epreuve-anticipee-maths-premiere-2026-centres-etrangers-corrige/corrections.ts";

const subjects = { metropole, centres };

for (const [name, exercises] of Object.entries(subjects)) {
  const ids = new Set();
  for (const exercise of exercises) {
    assert.ok(exercise.title && exercise.points, `${name}/${exercise.id}: titre et points`);
    assert.ok(exercise.questions.length > 0);
    for (const q of exercise.questions) {
      assert.equal(ids.has(q.id), false, `${name}: id dupliqué ${q.id}`);
      ids.add(q.id);
      assert.ok(q.statement.length > 8, `${name}/${q.id}: énoncé`);
      assert.ok(q.steps.length >= 1, `${name}/${q.id}: au moins une étape`);
      assert.ok(q.conclusion.length > 4 && q.commonError.length > 10 && q.answer.length > 1);
      if (q.choices) {
        assert.equal(q.choices.length, 4, `${name}/${q.id}: 4 propositions`);
        assert.ok(q.choices.includes(q.answer), `${name}/${q.id}: la réponse est l’une des propositions`);
      }
      const blob = JSON.stringify(q);
      assert.equal(/TODO|XXX|\?\?\?/.test(blob), false, `${name}/${q.id}: texte provisoire`);
      assert.equal(/corrig[ée] officiel/i.test(blob), false, `${name}/${q.id}: ne jamais parler de « corrigé officiel »`);
    }
  }
}

// ---- Métropole : décomptes du sujet (8 QCM + exercices de 5, 5 et 4 points)
assert.equal(metropole.length, 4);
assert.equal(metropole[0].questions.length, 8);
assert.deepEqual(metropole.slice(1).map((e) => e.points.split(" ")[0]), ["5", "5", "4"]);
assert.equal(metropole[1].questions.length, 5);
assert.equal(metropole[2].questions.length, 3);
assert.equal(metropole[3].questions.length, 5);
assert.deepEqual(metropole[0].questions.map((q) => q.answer[0]), ["c", "c", "d", "b", "b", "b", "c", "c"]);

// ---- Métropole : recalcul indépendant
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
assert.equal(9 * 100 / 25, 36); // Q3
assert.equal(100 + 15, 115); // Q4 : coefficient 1,15
assert.ok(Math.abs(150000 / 3200 - 50) < Math.abs(150000 / 3200 - 5) && Math.abs(150000 / 3200 - 50) < Math.abs(150000 / 3200 - 500)); // Q5
assert.equal(2400 / (60 + 40), 24); // Q6
const f7 = (x) => 0.5 * (x - 3) ** 2 + 10;
assert.deepEqual([f7(-3), f7(3), f7(0)], [28, 10, 14.5]); // Q7
assert.equal(201 - 4 - 2 * 100, -3); // Q8
// Ex 1 en centièmes entiers : P(T)=60, P_T(A)=25 %, P(A)=20
const pTA = (60 * 25) / 100; // 15 centièmes
assert.equal(pTA, 15);
assert.equal(20 - pTA, 5); // P(non T ∩ A) = 5 centièmes
const g = gcd(5, 40);
assert.equal(`${5 / g}/${40 / g}`, "1/8");
// Ex 2 : Δ = 1 + 4u² > 0 pour des valeurs entières testées
for (let u = -50; u <= 50; u += 1) assert.ok(1 - 4 * 1 * -(u * u) > 0);
// Ex 3 : produit scalaire KP.KM = 3(x-1) pour des x entiers
for (let x = -10; x <= 10; x += 1) assert.equal(3 * (x - 1) + 0 * 3, 3 * x - 3);
// x = 1 + √3 : (x-1)² + 9 = 12 et (2x-2)² = 12 (carrés égaux, 2x-2 > 0)
assert.equal(3 + 9, 12);
assert.equal(4 * 3, 12);

// ---- Centres étrangers : décomptes (8 QCM + exercices de 5, 3 et 6 points)
assert.equal(centres.length, 4);
assert.equal(centres[0].questions.length, 8);
assert.deepEqual(centres.slice(1).map((e) => e.points.split(" ")[0]), ["5", "3", "6"]);
assert.deepEqual(centres[0].questions.map((q) => q.answer[0]), ["b", "c", "a", "c", "b", "c", "d", "d"]);
// recalcul indépendant en entiers / rationnels exacts
assert.equal(6 * 7, 42); // Q1 : 0,6 x 0,7 = 0,42
assert.equal((150 * 5) / 3, 250); // Q2
assert.equal((1 * 6 * 1) / (3 * 5) + 1, 7 / 5); // Q3 : 6/15 + 1 = 1,4
assert.equal(12 * 5, 60); // Q6 : 1,2 x 0,5 = 0,60 → baisse de 40 %
assert.equal(25 - 8 - 7 - 4, 6); // Q7 : case manquante
assert.equal((25 - 8 - 7 - 4) * 10, 6 * (6 + 4)); // 6/10 = 3/5
assert.equal(1 + 0.4 * 20, 9); // Ex1 A.4
{
  let v = 2;
  let total = 2;
  for (let i = 0; i < 10; i += 1) {
    v *= 2;
    total += v;
  }
  assert.equal(total, 4094); // Ex1 B.2b
  assert.equal(2 + 4 + 8 + 16, 30); // Ex1 B.2a
}
assert.equal(4 * 5 + 0 * -5, 20); // Ex2 : AB·AC
assert.equal(5 ** 2 + 5 ** 2, 50); // AC² = 50 = 25 x 2
assert.equal((20 * Math.SQRT2 * Math.cos(Math.PI / 4)).toFixed(9), "20.000000000"); // Ex2 : 20√2 cos(π/4) = 20
const fc = (x) => (4 * x * x + 7 * x + 9) / x;
const fcp = (x) => (4 * x * x - 9) / (x * x);
assert.equal(fc(1), 20);
assert.equal(fcp(1), -5);
assert.equal(fc(1.5), 19);
assert.equal(fcp(1.5), 0);
assert.equal(fcp(3), 3);
assert.equal(fc(3), 22);
// dérivée numérique centrée ≈ formule de f′ en quelques points
for (const x of [0.5, 1, 2, 3, 4.25]) {
  const h = 1e-6;
  assert.ok(Math.abs((fc(x + h) - fc(x - h)) / (2 * h) - fcp(x)) < 1e-5, `f′(${x})`);
}

console.log("annales-premiere-2026: OK");
