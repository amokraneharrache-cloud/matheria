import { requireTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { ChapitresClient } from "./ChapitresClient";

export const dynamic = "force-dynamic";

export default async function ChapitresPage() {
  const access = await requireTerminaleAppAccess({ returnTo: "/app/chapitres" });
  return <ChapitresClient initialProfile={toVerifiedStudentProfile(access)} />;
}
