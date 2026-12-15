import { requireTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { listMockBacSubjectSummaries, listTerminaleExerciseSummaries } from "@/lib/terminaleContent.server";
import { BacModeClient } from "./BacModeClient";

export const dynamic = "force-dynamic";

export default async function BacModePage() {
  const access = await requireTerminaleAppAccess({ returnTo: "/app/bac" });
  // Seul un accès Terminale voit les listes ; les anciens codes Brevet / Première gardent le message « Réservé aux Terminales ».
  const isTerminale = access.examGoal === "terminale";
  return (
    <BacModeClient
      exercises={isTerminale ? listTerminaleExerciseSummaries() : []}
      subjects={isTerminale ? listMockBacSubjectSummaries() : []}
      initialProfile={toVerifiedStudentProfile(access)}
    />
  );
}
