import { requireTerminaleAppAccess } from "@/lib/paidAccess";
import { AppDashboardClient } from "./AppDashboardClient";

// Garde serveur propre à chaque page de /app : un layout ne se réexécute pas à chaque navigation.
export const dynamic = "force-dynamic";

export default async function AppDashboardPage() {
  await requireTerminaleAppAccess({ returnTo: "/app" });
  return <AppDashboardClient />;
}
