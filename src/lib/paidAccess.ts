import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import {
  buildConnexionRedirectUrl,
  isLegacyExamGoal,
  PACK_PREMIERE_HOME_PATH,
  PACK_PREMIERE_OFFER_ID,
  PACK_TERMINALE_OFFER_ID,
  type LegacyExamGoal,
  type PaidAccessRedirectReason,
} from "@/lib/accessNavigation";
import {
  readAppSessionCookie,
  verifyAppSessionToken,
  type VerifyAppSessionTokenResult,
} from "@/lib/appSession";
import { isOfferAccessEnded, isOfferId, OFFERS, type OfferId } from "@/lib/serverOffers";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { VerifiedStudentProfile } from "@/lib/terminaleAppTypes";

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
  | "wrong_offer"
  | "offer_ended";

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

// Accès à l'espace /app (Terminale et anciens codes) : `offerId` vaut null pour un code
// historique sans offre explicite (les six codes d'avant les packs gardent leur accès).
export type VerifiedAppAccess = {
  readonly betaAccessId: string;
  readonly accessCodeId: string;
  readonly offerId: OfferId | null;
  readonly examGoal: LegacyExamGoal;
  readonly studentPseudo: string;
  readonly currentLevel: string;
};

export function toVerifiedStudentProfile(access: VerifiedAppAccess): VerifiedStudentProfile {
  return {
    betaAccessId: access.betaAccessId,
    studentPseudo: access.studentPseudo,
    examGoal: access.examGoal,
    currentLevel: access.currentLevel,
  };
}

export type AppAccessCheckResult =
  | { readonly allowed: true; readonly access: VerifiedAppAccess }
  | {
      readonly allowed: false;
      readonly reason: PaidAccessDenialReason;
      // Renseigné quand la session est valide mais appartient à un autre pack.
      readonly sessionOfferId?: OfferId;
    };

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
    case "offer_ended":
      return "offer_ended";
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

type VerifiedRecords = {
  readonly codeRow: { id: string; code: unknown; offer_id: unknown };
  readonly accessRow: {
    id: string;
    student_pseudo: unknown;
    current_level: unknown;
    exam_goal: unknown;
  };
};

type RecordsResult =
  | { readonly ok: true; readonly records: VerifiedRecords }
  | { readonly ok: false; readonly reason: PaidAccessDenialReason };

// Session signée + code `used` + espace élève cohérents. Ne décide PAS de l'offre : l'appelant
// choisit ce qu'il accepte (pack explicite seul, ou pack Terminale + anciens codes).
async function loadVerifiedRecords(
  tokenResult: VerifyAppSessionTokenResult,
): Promise<RecordsResult> {
  if (!tokenResult.valid) {
    return { ok: false, reason: mapTokenFailureReason(tokenResult) };
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return { ok: false, reason: "server_misconfigured" };
  }

  const { session } = tokenResult;

  const { data: codeRow, error: codeError } = await supabaseAdmin
    .from("access_codes")
    .select("id, code, status, offer_id, beta_access_id")
    .eq("id", session.aid)
    .maybeSingle();

  if (codeError) {
    console.error("paidAccess — access_codes lookup error:", codeError.code ?? "unknown");
    return { ok: false, reason: "db_error" };
  }
  if (!codeRow) {
    return { ok: false, reason: "not_found" };
  }
  if (codeRow.status === "revoked") {
    return { ok: false, reason: "revoked" };
  }
  if (codeRow.status !== "used") {
    return { ok: false, reason: "not_activated" };
  }
  if (
    typeof codeRow.beta_access_id !== "string" ||
    codeRow.beta_access_id.trim().toLowerCase() !== session.sub
  ) {
    return { ok: false, reason: "not_found" };
  }

  const { data: accessRow, error: accessError } = await supabaseAdmin
    .from("beta_access")
    .select("id, student_pseudo, current_level, access_code, exam_goal")
    .eq("id", session.sub)
    .maybeSingle();

  if (accessError) {
    console.error("paidAccess — beta_access lookup error:", accessError.code ?? "unknown");
    return { ok: false, reason: "db_error" };
  }
  if (!accessRow) {
    return { ok: false, reason: "not_found" };
  }

  // Cohérence code ↔ espace exigée pour les packs explicites. Un code historique (sans offre) en est
  // dispensé, exactement comme à la reconnexion (`restoreBetaAccess`) : sinon un acheteur d'avant le
  // chantier se reconnecterait puis serait renvoyé en boucle vers /connexion. Le rattachement
  // `access_codes.beta_access_id` ↔ session reste, lui, toujours vérifié ci-dessus.
  const isHistoricalCode = codeRow.offer_id === null || codeRow.offer_id === undefined;
  if (!isHistoricalCode) {
    const expectedCode = normalizeCodeValue(codeRow.code);
    const storedCode = normalizeCodeValue(accessRow.access_code);
    if (!expectedCode || !storedCode || expectedCode !== storedCode) {
      return { ok: false, reason: "not_found" };
    }
  }

  return {
    ok: true,
    records: {
      codeRow: { id: codeRow.id as string, code: codeRow.code, offer_id: codeRow.offer_id },
      accessRow: {
        id: accessRow.id as string,
        student_pseudo: accessRow.student_pseudo,
        current_level: accessRow.current_level,
        exam_goal: accessRow.exam_goal,
      },
    },
  };
}

async function verifyAppAccessFromVerifiedToken(
  tokenResult: VerifyAppSessionTokenResult,
  nowMs: number = Date.now(),
): Promise<AppAccessCheckResult> {
  const loaded = await loadVerifiedRecords(tokenResult);
  if (!loaded.ok) {
    return { allowed: false, reason: loaded.reason };
  }
  const { codeRow, accessRow } = loaded.records;

  const rawOffer = codeRow.offer_id;
  let offerId: OfferId | null = null;
  let examGoal: LegacyExamGoal;
  if (rawOffer === null || rawOffer === undefined) {
    // Code historique : garde son accès, avec l'objectif choisi à l'activation. Comme à la
    // reconnexion, un objectif absent de la liste ne ferme pas l'accès (l'objectif de repli est
    // « terminale », le niveau de l'espace gratuit historique) ; la reconnexion ne le refuse pas non plus.
    examGoal = isLegacyExamGoal(accessRow.exam_goal) ? accessRow.exam_goal : "terminale";
  } else if (rawOffer === PACK_TERMINALE_OFFER_ID) {
    if (isOfferAccessEnded(PACK_TERMINALE_OFFER_ID, nowMs)) {
      return { allowed: false, reason: "offer_ended" };
    }
    offerId = PACK_TERMINALE_OFFER_ID;
    examGoal = OFFERS[PACK_TERMINALE_OFFER_ID].examGoal;
  } else if (isOfferId(rawOffer)) {
    return { allowed: false, reason: "wrong_offer", sessionOfferId: rawOffer };
  } else {
    return { allowed: false, reason: "wrong_offer" };
  }

  return {
    allowed: true,
    access: {
      betaAccessId: accessRow.id,
      accessCodeId: codeRow.id,
      offerId,
      examGoal,
      studentPseudo:
        typeof accessRow.student_pseudo === "string" ? accessRow.student_pseudo : "",
      currentLevel:
        typeof accessRow.current_level === "string" ? accessRow.current_level : "",
    },
  };
}

async function verifyOfferAccessFromVerifiedToken(
  requiredOfferId: OfferId,
  tokenResult: VerifyAppSessionTokenResult,
  nowMs: number = Date.now(),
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

  // Échéance de l'offre (CGV) : appliquée ici, là où chaque page relit le droit en base.
  if (isOfferAccessEnded(requiredOfferId, nowMs)) {
    return { allowed: false, reason: "offer_ended" };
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
  return verifyOfferAccessFromVerifiedToken(
    requiredOfferId,
    tokenResult,
    options.nowSeconds !== undefined ? options.nowSeconds * 1000 : Date.now(),
  );
}

async function checkOfferAccessUncached(
  requiredOfferId: OfferId,
  options: { nowSeconds?: number } = {},
): Promise<OfferAccessCheckResult> {
  const tokenResult = await readAppSessionCookie(options);
  return verifyOfferAccessFromVerifiedToken(
    requiredOfferId,
    tokenResult,
    options.nowSeconds !== undefined ? options.nowSeconds * 1000 : Date.now(),
  );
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

const checkAppAccessForRequest = cache(async () => {
  const tokenResult = await readAppSessionCookie();
  return verifyAppAccessFromVerifiedToken(tokenResult);
});

/**
 * Droit d'entrée dans l'espace /app (Pack Terminale et anciens codes sans offre).
 * Fail-closed ; un code d'un autre pack renvoie `wrong_offer` avec `sessionOfferId`.
 */
export async function checkTerminaleAppAccess(
  options?: { nowSeconds?: number },
): Promise<AppAccessCheckResult> {
  if (options?.nowSeconds !== undefined) {
    const tokenResult = await readAppSessionCookie(options);
    return verifyAppAccessFromVerifiedToken(tokenResult, options.nowSeconds * 1000);
  }
  return checkAppAccessForRequest();
}

/**
 * Garde serveur bloquante des pages payantes de /app. À appeler dans CHAQUE page (un layout
 * ne se réexécute pas à chaque navigation) AVANT de lire ou de renvoyer la moindre donnée.
 * Un code du Pack Première est renvoyé vers son propre espace ; tout autre refus mène à /connexion.
 */
export async function requireTerminaleAppAccess(
  options: { returnTo?: string } = {},
): Promise<VerifiedAppAccess> {
  const result = await checkTerminaleAppAccess();
  if (!result.allowed) {
    if (result.reason === "wrong_offer" && result.sessionOfferId === PACK_PREMIERE_OFFER_ID) {
      redirect(PACK_PREMIERE_HOME_PATH);
    }
    redirect(
      buildConnexionRedirectUrl({
        returnTo: options.returnTo ?? "/app",
        pack: PACK_TERMINALE_OFFER_ID,
        reason: mapDenialReasonToRedirectReason(result.reason),
      }),
    );
  }

  return result.access;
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
