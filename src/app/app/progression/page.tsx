import { requireTerminaleAppAccess } from "@/lib/paidAccess";
import { ProgressionClient } from "./ProgressionClient";

export const dynamic = "force-dynamic";

export default async function ProgressionPage() {
  await requireTerminaleAppAccess({ returnTo: "/app/progression" });
  return <ProgressionClient />;
}
