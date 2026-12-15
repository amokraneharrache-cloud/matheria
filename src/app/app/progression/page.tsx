import { requireTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { ProgressionClient } from "./ProgressionClient";

export const dynamic = "force-dynamic";

export default async function ProgressionPage() {
  const access = await requireTerminaleAppAccess({ returnTo: "/app/progression" });
  return <ProgressionClient initialProfile={toVerifiedStudentProfile(access)} />;
}
