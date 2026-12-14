// Types partagés entre les pages serveur de /app et leurs composants client : aucune donnée.
export type GuidedExerciseSummary = {
  id: string;
  topic: string;
  topicLabel: string;
  difficulty: "medium" | "hard";
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  stepCount: number;
};

export type MockBacSubjectSummary = {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
};
