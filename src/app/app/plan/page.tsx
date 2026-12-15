import { requireTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { getPlansForGoal } from "@/lib/terminaleContent.server";
import { PlanClient } from "./PlanClient";

export const dynamic = "force-dynamic";

export default async function PlanPage() {
  const access = await requireTerminaleAppAccess({ returnTo: "/app/plan" });
  return (
    <PlanClient
      plans={getPlansForGoal(access.examGoal)}
      initialProfile={toVerifiedStudentProfile(access)}
    />
  );
}
