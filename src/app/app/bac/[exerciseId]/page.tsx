import { notFound } from "next/navigation";
import { requireTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { getTerminaleExercise } from "@/lib/terminaleContent.server";
import { GuidedExerciseClient } from "./GuidedExerciseClient";

export const dynamic = "force-dynamic";

export default async function GuidedExercisePage({
  params,
}: {
  params: Promise<{ exerciseId: string }>;
}) {
  const { exerciseId } = await params;
  // Garde AVANT toute lecture de données ou test d'existence de l'identifiant (aucun oracle).
  const access = await requireTerminaleAppAccess({ returnTo: `/app/bac/${exerciseId}` });
  const exercise = access.examGoal === "terminale" ? getTerminaleExercise(exerciseId) : null;
  if (!exercise) {
    notFound();
  }
  return (
    <GuidedExerciseClient
      exercise={exercise}
      initialProfile={toVerifiedStudentProfile(access)}
    />
  );
}
