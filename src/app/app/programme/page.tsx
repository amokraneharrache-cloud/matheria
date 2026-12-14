import { requireTerminaleAppAccess } from "@/lib/paidAccess";
import { ProgrammeClient } from "./ProgrammeClient";

export const dynamic = "force-dynamic";

export default async function ProgrammePage() {
  await requireTerminaleAppAccess({ returnTo: "/app/programme" });
  return <ProgrammeClient />;
}
