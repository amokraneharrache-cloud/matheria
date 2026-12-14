import { requireTerminaleAppAccess } from "@/lib/paidAccess";
import { ChapitresClient } from "./ChapitresClient";

export const dynamic = "force-dynamic";

export default async function ChapitresPage() {
  await requireTerminaleAppAccess({ returnTo: "/app/chapitres" });
  return <ChapitresClient />;
}
