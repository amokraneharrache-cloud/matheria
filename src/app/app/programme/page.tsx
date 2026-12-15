import { requireTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { ProgrammeClient } from "./ProgrammeClient";

export const dynamic = "force-dynamic";

export default async function ProgrammePage() {
  const access = await requireTerminaleAppAccess({ returnTo: "/app/programme" });
  return <ProgrammeClient initialProfile={toVerifiedStudentProfile(access)} />;
}
