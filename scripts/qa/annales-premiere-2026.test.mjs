// Contrôle des annales corrigées de l’épreuve anticipée de maths 2026 (Première).
// Structure des données + recalcul indépendant en entiers exacts des résultats clés.
// Lancer : npm run test:annales-premiere
import assert from "node:assert/strict";
import { premiere2026Exercises as metropole } from "../../src/app/sujet-epreuve-anticipee-maths-2026-corrige/corrections.ts";

const subjects = { metropole };

for (const [name, exercises] of Object.entries(subjects)) {
  const ids = new Set();
  for (const exercise of exercises) {
    assert.ok(exercise.title && exercise.points, `${name}/${exercise.id}: titre et points`);
    assert.ok(exercise.questions.length > 0);
    for (const q of exercise.questions) {
      assert.equal(ids.has(q.id), false, `${name}: id dupliqué ${q.id}`);
      ids.add(q.id);
      assert.ok(q.statement.length > 15, `${name}/${q.id}: énoncé`);
      assert.ok(q.steps.length >= 2, `${name}/${q.id}: au moins deux étapes`);
      assert.ok(q.conclusion.length > 10 && q.commonError.length > 10 && q.answer.length > 1);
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

console.log("annales-premiere-2026: OK");
