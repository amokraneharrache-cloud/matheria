import {
  buildConnexionRedirectUrl,
  isLegacyExamGoal,
  PACK_TERMINALE_OFFER_ID,
} from "@/lib/accessNavigation";
import type { VerifiedStudentProfile } from "@/lib/terminaleAppTypes";

export type ResolvedStudentProfile = VerifiedStudentProfile & {
  readonly parentEmail?: string;
};

function parseProfileJson(raw: string | null | undefined): Partial<ResolvedStudentProfile> | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Partial<ResolvedStudentProfile>)
      : null;
  } catch {
    return null;
  }
}

/**
 * Résout le profil élève côté client dans /app :
 * - Si la page serveur a vérifié la session (cookie HttpOnly + base), ce profil fait foi
 *   immédiatement même si `localStorage.studentProfile` est absent ou corrompu.
 * - Sinon (page sans garde bloquante), on retombe sur `localStorage` s'il est valide.
 * - S'il manque vraiment des deux côtés, renvoie null : l'appelant redirige vers /connexion?next=….
 */
export function resolveStudentProfile(params: {
  serverProfile?: VerifiedStudentProfile | null;
  storedProfileJson: string | null | undefined;
}): ResolvedStudentProfile | null {
  const stored = parseProfileJson(params.storedProfileJson);
  const storedEmail =
    typeof stored?.parentEmail === "string" && stored.parentEmail.trim()
      ? stored.parentEmail.trim()
      : undefined;

  if (params.serverProfile) {
    const sameSpace =
      !stored?.betaAccessId || stored.betaAccessId === params.serverProfile.betaAccessId;
    return {
      ...params.serverProfile,
      ...(sameSpace && storedEmail ? { parentEmail: storedEmail } : {}),
    };
  }

  if (stored && isLegacyExamGoal(stored.examGoal)) {
    return {
      betaAccessId: typeof stored.betaAccessId === "string" ? stored.betaAccessId : "",
      studentPseudo: typeof stored.studentPseudo === "string" ? stored.studentPseudo : "",
      examGoal: stored.examGoal,
      currentLevel: typeof stored.currentLevel === "string" ? stored.currentLevel : "",
      ...(storedEmail ? { parentEmail: storedEmail } : {}),
    };
  }

  return null;
}

/** Destination de repli quand aucun profil n'est disponible : toujours /connexion?next=…, jamais /merci. */
export function getMissingProfileRedirectUrl(returnTo: string): string {
  return buildConnexionRedirectUrl({
    returnTo,
    pack: PACK_TERMINALE_OFFER_ID,
    reason: "missing_session",
  });
}
