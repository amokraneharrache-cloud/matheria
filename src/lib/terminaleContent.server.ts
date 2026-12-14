import "server-only";

import { guidedExercises, type GuidedExercise } from "@/data/guidedExercises";
import { mockBacSubjects, type MockBacSubject } from "@/data/mockBacSubjects";
import {
  getQuestionsByExamGoal,
  getQuestionsByTopic,
  pickRandomQuestions,
  type ExamGoal,
  type Question,
} from "@/data/questions";
import { getAvailableDurations, getPlan, type PlanDuration, type RevisionPlan } from "@/data/revisionPlans";
import type { GuidedExerciseSummary, MockBacSubjectSummary } from "@/lib/terminaleAppTypes";

// Contenu payant de l'espace /app (Terminale et anciens codes). Ce module est `server-only` :
// il ne peut pas être importé par un composant client, donc banque de questions, exercices
// guidés et plans de révision ne partent vers le navigateur que par les pages qui ont passé
// `requireTerminaleAppAccess`, et seulement sous forme de props.

const SESSION_QUESTION_COUNT = 5;
const TOPIC_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function listTerminaleExerciseSummaries(): GuidedExerciseSummary[] {
  return guidedExercises
    .filter((exercise) => exercise.examGoal === "terminale")
    .map((exercise) => ({
      id: exercise.id,
      topic: exercise.topic,
      topicLabel: exercise.topicLabel,
      difficulty: exercise.difficulty,
      title: exercise.title,
      subtitle: exercise.subtitle,
      estimatedMinutes: exercise.estimatedMinutes,
      stepCount: exercise.steps.length,
    }));
}

export function listMockBacSubjectSummaries(): MockBacSubjectSummary[] {
  return mockBacSubjects.map((subject) => ({
    id: subject.id,
    title: subject.title,
    description: subject.description,
    estimatedMinutes: subject.estimatedMinutes,
  }));
}

export function getTerminaleExercise(exerciseId: string): GuidedExercise | null {
  return (
    guidedExercises.find((exercise) => exercise.id === exerciseId && exercise.examGoal === "terminale") ?? null
  );
}

// Sujet type bac demandé (premier sujet par défaut) et ses exercices, dans l'ordre du sujet.
export function getMockBacSubjectWithExercises(subjectId: string | null | undefined): {
  subject: MockBacSubject;
  exercises: GuidedExercise[];
} {
  const subject = mockBacSubjects.find((item) => item.id === subjectId) ?? mockBacSubjects[0];
  const exercises = subject.exerciseIds
    .map((exerciseId) => guidedExercises.find((exercise) => exercise.id === exerciseId))
    .filter((exercise): exercise is GuidedExercise => Boolean(exercise));
  return { subject, exercises };
}

// Tirage côté serveur : seules les 5 questions de la séance quittent le serveur.
export function pickSessionQuestions(goal: ExamGoal, topic: string | null | undefined): Question[] {
  const requested = typeof topic === "string" && TOPIC_PATTERN.test(topic) ? topic : null;
  const pool = requested ? getQuestionsByTopic(goal, requested) : getQuestionsByExamGoal(goal);
  return pickRandomQuestions(pool, SESSION_QUESTION_COUNT);
}

export function getPlansForGoal(goal: ExamGoal): Partial<Record<PlanDuration, RevisionPlan>> {
  const plans: Partial<Record<PlanDuration, RevisionPlan>> = {};
  for (const duration of getAvailableDurations(goal)) {
    const plan = getPlan(goal, duration);
    if (plan) {
      plans[duration] = plan;
    }
  }
  return plans;
}
