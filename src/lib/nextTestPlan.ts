import type { ExamGoal } from "@/data/questions";
import type { RevisionPlan, RevisionTask } from "@/data/revisionPlans";

export type NextTestPlanConfig = {
  topic: string;
  testDateIso: string;
  createdAtIso: string;
};

function localDateIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dateTimestamp(iso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const timestamp = Date.parse(`${iso}T00:00:00Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === iso
    ? timestamp
    : null;
}

/** Compare calendar days, independently of daylight-saving time changes. */
export function getNextTestDaysLeft(
  testDateIso: string,
  todayIso: string = localDateIso(new Date()),
): number | null {
  const test = dateTimestamp(testDateIso);
  const today = dateTimestamp(todayIso);
  return test === null || today === null ? null : Math.round((test - today) / 86_400_000);
}

export function getDefaultNextTestDateIso(today: Date = new Date()): string {
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  return localDateIso(nextWeek);
}

export function buildNextTestPlan(
  examGoal: ExamGoal,
  topic: string,
  topicLabel: string,
  testDateIso: string,
  todayIso?: string,
): RevisionPlan {
  const daysLeft = getNextTestDaysLeft(testDateIso, todayIso);
  const days = daysLeft === null ? 7 : Math.max(1, Math.min(7, daysLeft));
  const stages: Pick<RevisionTask, "title" | "description" | "estimatedMinutes" | "taskType">[] = [
    { title: "Diagnostic ciblé du chapitre", description: "Fais une session pour repérer tes acquis et les bases à reprendre. Note les erreurs à revoir.", estimatedMinutes: 15, taskType: "session" },
    { title: "Automatismes et bases", description: "Revois les définitions et les formules utiles, puis entraîne-toi sur le chapitre.", estimatedMinutes: 15, taskType: "session" },
    { title: "Méthode et rédaction type contrôle", description: "Avant de répondre, écris la méthode choisie et les étapes de ton raisonnement sur papier.", estimatedMinutes: 15, taskType: "session" },
    { title: "Exercice guidé progressif", description: "Avance question par question : cherche sur papier, lis la correction expliquée, puis reprends ce qui bloque.", estimatedMinutes: 15, taskType: "session" },
    { title: "Points de vigilance et pièges fréquents", description: "Relis tes erreurs précédentes et vérifie les conditions d’application des formules avant chaque réponse.", estimatedMinutes: 15, taskType: "session" },
    { title: "Mini-contrôle en conditions réelles", description: "Prévois 20 minutes avec une feuille et un chronomètre. Cherche sans aide avant de lire chaque correction.", estimatedMinutes: 20, taskType: "review" },
    { title: "Révision légère veille de DS", description: "Relis tes formules et tes erreurs, puis vérifie quelques automatismes. Garde du temps pour te reposer.", estimatedMinutes: 10, taskType: "review" },
  ];

  // Keep the opening diagnostic and the final review when time is short.
  const stageIndices: Record<number, number[]> = {
    2: [0, 6], 3: [0, 5, 6], 4: [0, 3, 5, 6],
    5: [0, 1, 3, 5, 6], 6: [0, 1, 2, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6],
  };
  const selectedStages = days === 1
    ? [{ title: "Diagnostic, bases et révision express", description: "Repère les bases à revoir avec quelques questions, puis relis les formules et tes erreurs. Termine par un bref bilan sans aide, sans chercher à tout rattraper.", estimatedMinutes: 15, taskType: "review" as const }]
    : stageIndices[days].map(index => ({ ...stages[index] }));
  if (days === 2) {
    selectedStages[1] = { title: "Mini-contrôle et révision légère", description: "Fais un bref bilan sans aide, puis relis tes erreurs et tes formules avant le contrôle.", estimatedMinutes: 15, taskType: "review" };
  }

  let subtitle = "Un seul chapitre, environ 15 min par jour en autonomie avant ton DS.";
  if (daysLeft === null) subtitle = "Date invalide : plan proposé sur 7 jours. Choisis une nouvelle date pour ajuster le compte à rebours.";
  else if (daysLeft <= 0) subtitle = "La date est aujourd’hui ou passée : révision express en 1 jour. Modifie la date pour préparer ton prochain contrôle.";
  else if (daysLeft > 7) subtitle = "Un plan sur les 7 derniers jours avant ton contrôle : commence à J-7 et termine la veille du DS.";
  else if (days < 7) subtitle = `Plan adapté aux ${days} jour${days > 1 ? "s" : ""} disponible${days > 1 ? "s" : ""} avant ton contrôle, sans surcharger les séances.`;

  return {
    examGoal,
    duration: "7-days",
    title: `Prochain contrôle — ${topicLabel}`,
    subtitle,
    tasks: selectedStages.map((stage, index) => ({
      ...stage,
      id: `next-test-${examGoal}-${topic}-${index + 1}`,
      day: index + 1,
      examGoal,
      topic,
    })),
  };
}
