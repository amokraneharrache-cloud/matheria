import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import {
  buildConnexionRedirectUrl,
  PACK_PREMIERE_OFFER_ID,
  PACK_TERMINALE_OFFER_ID,
  type PaidAccessRedirectReason,
} from "@/lib/accessNavigation";
import {
  readAppSessionCookie,
  verifyAppSessionToken,
  type VerifyAppSessionTokenResult,
} from "@/lib/appSession";
import { isOfferId, OFFERS, type OfferId } from "@/lib/serverOffers";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export { PACK_PREMIERE_OFFER_ID, PACK_TERMINALE_OFFER_ID };

export type PaidAccessDenialReason =
  | "missing_session"
  | "invalid_session"
  | "expired_session"
  | "server_misconfigured"
  | "db_error"
  | "not_found"
  | "not_activated"
  | "revoked"
  | "legacy_no_offer"
  | "wrong_offer";

// DTO minimal côté serveur : ni email parent, ni code d'accès, ni secret.
export type VerifiedOfferAccess = {
  readonly betaAccessId: string;
  readonly accessCodeId: string;
  readonly offerId: OfferId;
  readonly offerLabel: string;
  readonly examGoal: "terminale" | "bac-premiere";
  readonly studentPseudo: string;
  readonly currentLevel: string;
  readonly sessionIssuedAt: number;
  readonly sessionExpiresAt: number;
};

export type OfferAccessCheckResult =
  | { readonly allowed: true; readonly access: VerifiedOfferAccess }
  | { readonly allowed: false; readonly reason: PaidAccessDenialReason };

export function isOfferSessionRequired(offerId: OfferId | null): boolean {
  return offerId === PACK_PREMIERE_OFFER_ID;
}

export function mapDenialReasonToRedirectReason(
  reason: PaidAccessDenialReason,
): PaidAccessRedirectReason {
  switch (reason) {
    case "missing_session":
      return "missing_session";
    case "expired_session":
      return "expired_session";
    case "revoked":
      return "revoked";
    case "legacy_no_offer":
      return "legacy_no_offer";
    case "wrong_offer":
      return "wrong_offer";
    case "server_misconfigured":
    case "db_error":
      return "unavailable";
    case "invalid_session":
    case "not_found":
    case "not_activated":
      return "invalid_session";
  }
}

function mapTokenFailureReason(
  tokenResult: Extract<VerifyAppSessionTokenResult, { valid: false }>,
): PaidAccessDenialReason {
  switch (tokenResult.reason) {
    case "missing":
      return "missing_session";
    case "misconfigured":
      return "server_misconfigured";
    case "expired":
      return "expired_session";
    case "malformed":
    case "invalid_signature":
      return "invalid_session";
  }
}

function normalizeCodeValue(code: unknown): string | null {
  if (typeof code !== "string") {
    return null;
  }

  const trimmed = code.trim().toUpperCase();
  return trimmed || null;
}

async function verifyOfferAccessFromVerifiedToken(
  requiredOfferId: OfferId,
  tokenResult: VerifyAppSessionTokenResult,
): Promise<OfferAccessCheckResult> {
  if (!isOfferId(requiredOfferId)) {
    return { allowed: false, reason: "wrong_offer" };
  }

  if (!tokenResult.valid) {
    return {
      allowed: false,
      reason: mapTokenFailureReason(tokenResult),
    };
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return { allowed: false, reason: "server_misconfigured" };
  }

  const { session } = tokenResult;

  const { data: codeRow, error: codeError } = await supabaseAdmin
    .from("access_codes")
    .select("id, code, status, offer_id, beta_access_id")
    .eq("id", session.aid)
    .maybeSingle();

  if (codeError) {
    console.error("paidAccess — access_codes lookup error:", codeError.code ?? "unknown");
    return { allowed: false, reason: "db_error" };
  }

  if (!codeRow) {
    return { allowed: false, reason: "not_found" };
  }

  if (codeRow.status === "revoked") {
    return { allowed: false, reason: "revoked" };
  }

  if (codeRow.status !== "used") {
    return { allowed: false, reason: "not_activated" };
  }

  if (
    typeof codeRow.beta_access_id !== "string" ||
    codeRow.beta_access_id.trim().toLowerCase() !== session.sub
  ) {
    return { allowed: false, reason: "not_found" };
  }

  // Un code historique sans offer_id (NULL) n'ouvre jamais un pack payant explicite.
  if (codeRow.offer_id === null || codeRow.offer_id === undefined) {
    return { allowed: false, reason: "legacy_no_offer" };
  }

  if (!isOfferId(codeRow.offer_id) || codeRow.offer_id !== requiredOfferId) {
    return { allowed: false, reason: "wrong_offer" };
  }

  const { data: accessRow, error: accessError } = await supabaseAdmin
    .from("beta_access")
    .select("id, student_pseudo, current_level, access_code")
    .eq("id", session.sub)
    .maybeSingle();

  if (accessError) {
    console.error("paidAccess — beta_access lookup error:", accessError.code ?? "unknown");
    return { allowed: false, reason: "db_error" };
  }

  if (!accessRow) {
    return { allowed: false, reason: "not_found" };
  }

  const expectedCode = normalizeCodeValue(codeRow.code);
  const storedCode = normalizeCodeValue(accessRow.access_code);
  if (!expectedCode || !storedCode || expectedCode !== storedCode) {
    return { allowed: false, reason: "not_found" };
  }

  const offer = OFFERS[requiredOfferId];

  return {
    allowed: true,
    access: {
      betaAccessId: accessRow.id as string,
      accessCodeId: codeRow.id as string,
      offerId: requiredOfferId,
      offerLabel: offer.label,
      examGoal: offer.examGoal,
      studentPseudo:
        typeof accessRow.student_pseudo === "string" ? accessRow.student_pseudo : "",
      currentLevel:
        typeof accessRow.current_level === "string" ? accessRow.current_level : "",
      sessionIssuedAt: session.iat,
      sessionExpiresAt: session.exp,
    },
  };
}

export async function verifyOfferAccessFromToken(
  requiredOfferId: OfferId,
  rawToken: string | null | undefined,
  options: { nowSeconds?: number } = {},
): Promise<OfferAccessCheckResult> {
  const tokenResult = verifyAppSessionToken(rawToken, options);
  return verifyOfferAccessFromVerifiedToken(requiredOfferId, tokenResult);
}

async function checkOfferAccessUncached(
  requiredOfferId: OfferId,
  options: { nowSeconds?: number } = {},
): Promise<OfferAccessCheckResult> {
  const tokenResult = await readAppSessionCookie(options);
  return verifyOfferAccessFromVerifiedToken(requiredOfferId, tokenResult);
}

const checkOfferAccessForRequest = cache(async (requiredOfferId: OfferId) =>
  checkOfferAccessUncached(requiredOfferId),
);

/**
 * Vérifie la session signée et le statut en base pour une offre payante donnée.
 * Fail-closed : ne redirige pas, utile pour les Route Handlers, Server Actions
 * ou Server Components qui choisissent leur rendu de refus.
 */
export async function checkOfferAccess(
  requiredOfferId: OfferId,
  options?: { nowSeconds?: number },
): Promise<OfferAccessCheckResult> {
  if (options?.nowSeconds !== undefined) {
    return checkOfferAccessUncached(requiredOfferId, options);
  }
  return checkOfferAccessForRequest(requiredOfferId);
}

/**
 * Garde non-bloquante pour le futur contenu payant Pack Première.
 */
export async function checkPackPremiereAccess(
  options?: { nowSeconds?: number },
): Promise<OfferAccessCheckResult> {
  return checkOfferAccess(PACK_PREMIERE_OFFER_ID, options);
}

/**
 * Garde serveur bloquante : redirige vers /connexion en cas de refus.
 * À appeler dans les Server Components des routes protégées (ne jamais s'appuyer
 * uniquement sur un layout parent qui ne se réexécute pas sur navigation client).
 */
export async function requireOfferAccess(
  requiredOfferId: OfferId,
  options: { returnTo?: string } = {},
): Promise<VerifiedOfferAccess> {
  const result = await checkOfferAccess(requiredOfferId);
  if (!result.allowed) {
    redirect(
      buildConnexionRedirectUrl({
        returnTo: options.returnTo,
        pack: requiredOfferId,
        reason: mapDenialReasonToRedirectReason(result.reason),
      }),
    );
  }

  return result.access;
}

/**
 * Garde serveur prête à l'emploi pour la future route /app/premiere et ses sous-routes.
 */
export async function requirePackPremiereAccess(
  options: { returnTo?: string } = {},
): Promise<VerifiedOfferAccess> {
  return requireOfferAccess(PACK_PREMIERE_OFFER_ID, {
    returnTo: options.returnTo ?? "/app/premiere",
  });
}
