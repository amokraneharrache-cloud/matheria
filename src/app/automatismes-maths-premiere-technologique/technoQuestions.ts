import { N, type ShortAnswerSpec } from "@/app/automatismes-maths-premiere/shortAnswer";

/**
 * 12 questions originales à réponses courtes, sans calculatrice, calibrées pour
 * le tronc commun de mathématiques de la voie technologique (Première, rentrée
 * 2026 : automatismes, proportions et évolutions, fonctions affines, suites,
 * statistiques et probabilités). Chaque question vaut 0,5 point (12 × 0,5 = 6).
 */
export type TechnoQuestion = {
  id: string;
  chapter: string;
  prompt: string;
  expectedAnswer: string;
  formatHint: string;
  placeholder: string;
  explanation: string;
  trap: string;
  spec: ShortAnswerSpec;
};

export const technoQuestions: readonly TechnoQuestion[] = [
  {
    id: "techno-01",
    chapter: "Proportions",
    prompt:
      "Dans un lycée de 600 élèves, 150 élèves sont en STMG. Quelle est la proportion d’élèves de STMG, en pourcentage ?",
    expectedAnswer: "25 %",
    formatHint: "Un pourcentage (ex. 40 %)",
    placeholder: "Ex. 40 %",
    explanation: "150/600 = 1/4 = 0,25, soit 25 %.",
    trap: "Diviser 600 par 150 (on obtient 4) au lieu de la partie par le tout.",
    spec: { kind: "percent", value: "25" },
  },
  {
    id: "techno-02",
    chapter: "Proportions",
    prompt: "Calculer 35 % de 240.",
    expectedAnswer: "84",
    formatHint: "Un nombre",
    placeholder: "Ex. 50",
    explanation: "35 % de 240 = 0,35 × 240 = 84 (10 % = 24, donc 30 % = 72 et 5 % = 12).",
    trap: "Calculer 35 × 240 sans diviser par 100.",
    spec: N("84"),
  },
  {
    id: "techno-03",
    chapter: "Proportions",
    prompt:
      "Dans une classe, 18 élèves représentent 12 % des élèves du lycée qui font de l’espagnol en LV2. Combien d’élèves font de l’espagnol en LV2 dans le lycée ?",
    expectedAnswer: "150",
    formatHint: "Un nombre entier d’élèves",
    placeholder: "Ex. 100",
    explanation: "Le tout se retrouve par 18 ÷ 0,12 = 150 (car 12 % de 150 = 18).",
    trap: "Calculer 12 % de 18 au lieu de retrouver le tout.",
    spec: N("150", { units: ["élèves", "eleves", "élève", "eleve"] }),
  },
  {
    id: "techno-04",
    chapter: "Coefficient multiplicateur",
    prompt: "Quel est le coefficient multiplicateur associé à une hausse de 8 % ?",
    expectedAnswer: "1,08",
    formatHint: "Un nombre décimal",
    placeholder: "Ex. 1,5",
    explanation: "Une hausse de 8 % se traduit par 1 + 8/100 = 1,08.",
    trap: "Répondre 0,08 : c’est le taux, pas le coefficient multiplicateur.",
    spec: N("1,08"),
  },
  {
    id: "techno-05",
    chapter: "Taux d’évolution",
    prompt: "Un article coûte 80 €. Son prix baisse de 15 %. Quel est son nouveau prix en euros ?",
    expectedAnswer: "68 €",
    formatHint: "Un montant en euros",
    placeholder: "Ex. 50 €",
    explanation: "Le coefficient multiplicateur est 1 − 0,15 = 0,85 et 80 × 0,85 = 68 (15 % de 80 = 12 ; 80 − 12 = 68).",
    trap: "Soustraire 15 € au lieu de 15 % du prix.",
    spec: N("68", { units: ["euros", "euro", "€"] }),
  },
  {
    id: "techno-06",
    chapter: "Taux d’évolution",
    prompt:
      "Le nombre d’abonnés d’un club passe de 250 à 300. Quel est le taux d’évolution, en pourcentage ?",
    expectedAnswer: "+20 %",
    formatHint: "Un pourcentage, avec son signe",
    placeholder: "Ex. +10 %",
    explanation: "(300 − 250)/250 = 50/250 = 0,2, soit une hausse de 20 %.",
    trap: "Diviser la variation par la valeur finale (50/300) au lieu de la valeur initiale.",
    spec: { kind: "percent", value: "20", signedWords: true },
  },
  {
    id: "techno-07",
    chapter: "Évolutions successives",
    prompt:
      "Une grandeur augmente de 10 %, puis de 20 %. Quel est le taux d’évolution global, en pourcentage ?",
    expectedAnswer: "+32 %",
    formatHint: "Un pourcentage, avec son signe",
    placeholder: "Ex. +10 %",
    explanation: "On multiplie les coefficients : 1,1 × 1,2 = 1,32, soit une hausse globale de 32 %.",
    trap: "Additionner les taux (10 % + 20 % = 30 %).",
    spec: { kind: "percent", value: "32", signedWords: true },
  },
  {
    id: "techno-08",
    chapter: "Évolution réciproque",
    prompt:
      "Un prix a augmenté de 25 %. Quelle baisse, en pourcentage, le ramène exactement à son prix initial ?",
    expectedAnswer: "−20 %",
    formatHint: "Un pourcentage, avec son signe",
    placeholder: "Ex. −10 %",
    explanation: "Le coefficient de la hausse est 1,25. Le coefficient réciproque est 1/1,25 = 0,8, soit une baisse de 20 %.",
    trap: "Répondre −25 % : la baisse s’applique au prix déjà augmenté, pas au prix initial.",
    spec: { kind: "percent", value: "-20", signedWords: true },
  },
  {
    id: "techno-09",
    chapter: "Fonctions affines",
    prompt:
      "Une droite passe par les points A(1 ; 2) et B(3 ; 8). Quel est son coefficient directeur ?",
    expectedAnswer: "3",
    formatHint: "Un nombre",
    placeholder: "Ex. 2",
    explanation: "Le coefficient directeur est (8 − 2)/(3 − 1) = 6/2 = 3.",
    trap: "Inverser la différence des abscisses et celle des ordonnées (2/6).",
    spec: N("3", { lhs: ["m", "a"] }),
  },
  {
    id: "techno-10",
    chapter: "Suites numériques",
    prompt: "La suite (uₙ) est arithmétique de premier terme u₀ = 5 et de raison 3. Calculer u₁₀.",
    expectedAnswer: "35",
    formatHint: "Un nombre",
    placeholder: "Ex. 12",
    explanation: "Pour une suite arithmétique, u₁₀ = u₀ + 10 × r = 5 + 10 × 3 = 35.",
    trap: "Calculer 5 + 3 = 8 ou 5 × 3 + 10 : il faut ajouter la raison 10 fois.",
    spec: N("35", { lhs: ["u10", "u_10"] }),
  },
  {
    id: "techno-11",
    chapter: "Tableau croisé et probabilités conditionnelles",
    prompt:
      "Parmi 150 élèves (90 filles et 60 garçons), 27 filles et 12 garçons sont inscrits à l’option théâtre. On choisit au hasard un élève inscrit au théâtre : quelle est la probabilité que ce soit une fille ? (Fraction irréductible.)",
    expectedAnswer: "9/13",
    formatHint: "Fraction irréductible (ex. 3/7)",
    placeholder: "Ex. 3/7",
    explanation: "Il y a 27 + 12 = 39 inscrits dont 27 filles : 27/39 = 9/13.",
    trap: "Diviser par le total des 90 filles (27/90) ou des 150 élèves : l’univers est celui des inscrits.",
    spec: N("9/13", { form: "irreducible" }),
  },
  {
    id: "techno-12",
    chapter: "Probabilités",
    prompt:
      "Un sac contient 3 jetons rouges, 5 verts et 4 bleus. On tire un jeton au hasard. Quelle est la probabilité qu’il ne soit pas vert ? (Fraction irréductible.)",
    expectedAnswer: "7/12",
    formatHint: "Fraction irréductible (ex. 3/7)",
    placeholder: "Ex. 3/7",
    explanation: "Il y a 12 jetons ; 5 sont verts. P(non vert) = 1 − 5/12 = 7/12 (ou 3 + 4 = 7 jetons sur 12).",
    trap: "Répondre 5/12 (la probabilité de l’événement lui-même) ou 7/5.",
    spec: N("7/12", { form: "irreducible" }),
  },
];
