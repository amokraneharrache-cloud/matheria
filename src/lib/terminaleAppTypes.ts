// Types partagés entre les pages serveur de /app et leurs composants client : aucune donnée.
import type { LegacyExamGoal } from "@/lib/accessNavigation";

// Profil élève minimal vérifié côté serveur (ni e-mail parent, ni code d'accès, ni secret).
export type VerifiedStudentProfile = {
  readonly betaAccessId: string;
  readonly studentPseudo: string;
  readonly examGoal: LegacyExamGoal;
  readonly currentLevel: string;
};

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
