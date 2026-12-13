import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPremiereGuidedExerciseById,
  getPremiereGuidedExerciseSummaries,
} from "@/lib/premiere/guidedExercises.server";
import { isPremiereGuidesLocalPreviewEnabled } from "@/lib/premiere/localPreviewGate";
import { sharedNoindexRobots } from "@/lib/site";
import { PremiereGuidedExerciseClient } from "./PremiereGuidedExerciseClient";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  if (!isPremiereGuidesLocalPreviewEnabled()) {
    notFound();
  }

  return {
    title: "Exercice guidé — Première spécialité",
    robots: sharedNoindexRobots,
  };
}

export default async function PremiereGuidedExerciseDetailPage({
  params,
}: {
  params: Promise<{ exerciseId: string }>;
}) {
  if (!isPremiereGuidesLocalPreviewEnabled()) {
    notFound();
  }

  const { exerciseId } = await params;
  const exercise = getPremiereGuidedExerciseById(exerciseId);

  if (!exercise) {
    notFound();
  }

  const otherExercises = getPremiereGuidedExerciseSummaries()
    .filter((item) => item.id !== exercise.id)
    .map((item) => ({
      id: item.id,
      order: item.order,
      chapterLabel: item.chapterLabel,
      focusLabel: item.focusLabel,
      title: item.title,
    }));

  return (
    <PremiereGuidedExerciseClient
      exercise={exercise}
      otherExercises={otherExercises}
    />
  );
}
