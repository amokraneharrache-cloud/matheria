import { notFound } from "next/navigation";
import {
  getPremiereGuidedExerciseById,
  getPremiereGuidedExerciseSummaries,
} from "@/lib/premiere/guidedExercises.server";
import { requirePackPremiereAccess } from "@/lib/paidAccess";
import { isPremiereGuidesLocalPreviewEnabled } from "@/lib/premiere/localPreviewGate";
import { PREMIERE_TRAINING_METADATA } from "@/lib/premiere/trainingMetadata";
import { PremiereGuidedExerciseClient } from "./PremiereGuidedExerciseClient";

export const dynamic = "force-dynamic";

// Métadonnées génériques : jamais de titre d'exercice avant le contrôle d'accès.
export const metadata = PREMIERE_TRAINING_METADATA;

export default async function PremiereGuidedExerciseDetailPage({
  params,
}: {
  params: Promise<{ exerciseId: string }>;
}) {
  const { exerciseId } = await params;

  // Garde serveur AVANT toute lecture des données ou test d'existence de l'identifiant
  // (aucun oracle : un visiteur sans droit est redirigé, quel que soit l'identifiant).
  // L'aperçu local n'existe jamais en production (voir localPreviewGate).
  if (!isPremiereGuidesLocalPreviewEnabled()) {
    await requirePackPremiereAccess({
      returnTo: `/app/premiere/entrainement/${exerciseId}`,
    });
  }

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
