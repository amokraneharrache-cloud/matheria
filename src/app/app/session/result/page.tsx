import { requireTerminaleAppAccess } from "@/lib/paidAccess";
import { SessionResultClient } from "./SessionResultClient";

export const dynamic = "force-dynamic";

export default async function SessionResultPage() {
  await requireTerminaleAppAccess({ returnTo: "/app/session/result" });
  return <SessionResultClient />;
}
