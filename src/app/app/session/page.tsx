import { requireTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { pickSessionQuestions } from "@/lib/terminaleContent.server";
import { SessionClient } from "./SessionClient";

export const dynamic = "force-dynamic";

export default async function SessionPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string | string[] }>;
}) {
  // Le chemin de retour ne peut pas porter de paramètre (liste blanche de /connexion) : on revient à /app/session.
  const access = await requireTerminaleAppAccess({ returnTo: "/app/session" });
  const { topic } = await searchParams;
  const questions = pickSessionQuestions(access.examGoal, typeof topic === "string" ? topic : null);
  return (
    <SessionClient
      questions={questions}
      initialProfile={toVerifiedStudentProfile(access)}
    />
  );
}
