// Catalogue des chapitres et du nombre de questions par objectif : aucune question, aucune réponse.
// Il existe pour que les pages /app, côté navigateur, n'embarquent jamais la banque de questions elle-même.
// Généré depuis src/data/questions ; scripts/qa/paid-terminale-guard.test.mjs échoue si les deux divergent.
import type { ExamGoal } from "@/data/questions/types";

export type TopicCatalogEntry = { topic: string; label: string; count: number };

const TOPIC_CATALOG: Record<ExamGoal, readonly TopicCatalogEntry[]> = {
  "brevet": [
    { topic: "nombres-et-calculs", label: "Nombres et calculs", count: 8 },
    { topic: "fractions", label: "Fractions", count: 8 },
    { topic: "puissances", label: "Puissances", count: 8 },
    { topic: "calcul-litteral", label: "Calcul littéral", count: 8 },
    { topic: "equations", label: "Équations", count: 8 },
    { topic: "fonctions", label: "Fonctions", count: 8 },
    { topic: "proportionnalite", label: "Proportionnalité", count: 8 },
    { topic: "geometrie-plane", label: "Géométrie plane", count: 8 },
    { topic: "pythagore", label: "Théorème de Pythagore", count: 8 },
    { topic: "thales", label: "Théorème de Thalès", count: 8 },
    { topic: "transformations", label: "Transformations", count: 8 },
    { topic: "probabilites-statistiques", label: "Probabilités et statistiques", count: 8 },
    { topic: "algorithmique", label: "Algorithmique", count: 8 },
  ],
  "bac-premiere": [
    { topic: "calcul-algebrique", label: "Calcul algébrique", count: 12 },
    { topic: "pourcentages-evolutions", label: "Pourcentages et évolutions", count: 12 },
    { topic: "fonctions", label: "Fonctions", count: 12 },
    { topic: "second-degre", label: "Second degré", count: 12 },
    { topic: "derivation", label: "Dérivation", count: 12 },
    { topic: "variations", label: "Variations de fonctions", count: 12 },
    { topic: "suites", label: "Suites", count: 12 },
    { topic: "probabilites", label: "Probabilités", count: 12 },
    { topic: "statistiques", label: "Statistiques", count: 12 },
    { topic: "automatismes", label: "Automatismes", count: 12 },
    { topic: "geometrie-reperage", label: "Géométrie et repérage", count: 12 },
  ],
  "terminale": [
    { topic: "suites", label: "Suites", count: 11 },
    { topic: "limites", label: "Limites", count: 11 },
    { topic: "continuite", label: "Continuité", count: 11 },
    { topic: "derivation", label: "Dérivation", count: 11 },
    { topic: "convexite", label: "Convexité", count: 11 },
    { topic: "logarithme", label: "Logarithme népérien", count: 11 },
    { topic: "exponentielle", label: "Fonction exponentielle", count: 11 },
    { topic: "equations-differentielles", label: "Équations différentielles", count: 11 },
    { topic: "integrales", label: "Intégrales", count: 11 },
    { topic: "probabilites", label: "Probabilités", count: 11 },
    { topic: "loi-binomiale", label: "Loi binomiale", count: 11 },
    { topic: "variables-aleatoires", label: "Variables aléatoires", count: 11 },
    { topic: "geometrie-espace", label: "Géométrie dans l'espace", count: 11 },
    { topic: "vecteurs-droites-plans", label: "Vecteurs, droites et plans", count: 11 },
    { topic: "denombrement", label: "Dénombrement", count: 11 },
    { topic: "algorithmique", label: "Algorithmique", count: 11 },
  ],
};

export function getAvailableTopics(goal: ExamGoal): TopicCatalogEntry[] {
  return TOPIC_CATALOG[goal].map((entry) => ({ ...entry }));
}
