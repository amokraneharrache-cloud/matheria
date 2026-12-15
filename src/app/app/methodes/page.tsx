import { checkTerminaleAppAccess, toVerifiedStudentProfile } from "@/lib/paidAccess";
import { MethodesClient } from "./MethodesClient";

export const dynamic = "force-dynamic";

export default async function MethodesPage() {
  const result = await checkTerminaleAppAccess();
  return (
    <MethodesClient
      initialProfile={result.allowed ? toVerifiedStudentProfile(result.access) : null}
    />
  );
}
