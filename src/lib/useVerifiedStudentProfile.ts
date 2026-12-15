"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  getMissingProfileRedirectUrl,
  resolveStudentProfile,
  type ResolvedStudentProfile,
} from "@/lib/studentProfile";
import type { VerifiedStudentProfile } from "@/lib/terminaleAppTypes";
import { useStorageItemValue } from "@/lib/useStorageItemValue";

export type { ResolvedStudentProfile, VerifiedStudentProfile };

/**
 * Hook centralisé de résolution du profil élève dans /app.
 * Privilégie toujours le profil vérifié côté serveur ; si absent des deux côtés,
 * redirige vers `/connexion?next=…` (jamais vers `/merci`).
 */
export function useVerifiedStudentProfile(params: {
  initialProfile?: VerifiedStudentProfile | null;
  returnTo: string;
}): ResolvedStudentProfile | null {
  const router = useRouter();
  const storedProfileJson = useStorageItemValue("studentProfile");

  const profile = useMemo(
    () =>
      resolveStudentProfile({
        serverProfile: params.initialProfile,
        storedProfileJson,
      }),
    [params.initialProfile, storedProfileJson],
  );

  useEffect(() => {
    if (!params.initialProfile && storedProfileJson !== undefined && !profile) {
      router.replace(getMissingProfileRedirectUrl(params.returnTo));
    }
  }, [params.initialProfile, params.returnTo, profile, router, storedProfileJson]);

  return profile;
}
