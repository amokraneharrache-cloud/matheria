import { randomInt } from "crypto";
import { isOfferId, type OfferId } from "@/lib/serverOffers";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export type AccessCodeSource = "manual" | "stripe";
export type AccessCodeEmailDeliveryStatus = "pending" | "sent" | "failed";
export type AccessCodeStatus = "unused" | "used" | "revoked";

export type ExistingAccessCode = {
  id: string;
  code: string;
  offerId: OfferId | null;
  parentEmail: string | null;
  createdAt: string | null;
  status: AccessCodeStatus | null;
  emailDeliveryStatus: AccessCodeEmailDeliveryStatus | null;
  emailSentAt: string | null;
  emailProviderId: string | null;
  emailLastAttemptAt: string | null;
};

export type CreatedAccessCode = ExistingAccessCode & {
  alreadyExisted: boolean;
};

export type CreateAccessCodeForEmailParams = {
  parentEmail?: string | null;
  source: AccessCodeSource;
  offerId?: OfferId | null;
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  amountTotal?: number | null;
  currency?: string | null;
  emailDeliveryStatus?: AccessCodeEmailDeliveryStatus | null;
  emailLastAttemptAt?: string | null;
  // « revoked » : pierre tombale créée par un remboursement arrivé avant le code (le webhook
  // d'achat qui suivra retrouve ce code révoqué et n'envoie rien).
  initialStatus?: "unused" | "revoked";
};

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const UNIQUE_VIOLATION_CODE = "23505";
const ACCESS_CODE_SELECT_COLUMNS =
  "id, code, offer_id, parent_email, created_at, status, email_delivery_status, email_sent_at, email_provider_id, email_last_attempt_at";

const VALID_EMAIL_DELIVERY_STATUSES = new Set<string>(["pending", "sent", "failed"]);

function normalizeEmail(email?: string | null) {
  const trimmed = email?.trim().toLowerCase();
  return trimmed || null;
}

function normalizeCurrency(currency?: string | null) {
  const trimmed = currency?.trim().toLowerCase();
  return trimmed || null;
}

function normalizeStoredOfferId(value: unknown): OfferId | null {
  return isOfferId(value) ? value : null;
}

function normalizeStoredString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

export function isAccessCodeEmailDeliveryStatus(
  value: unknown,
): value is AccessCodeEmailDeliveryStatus {
  return typeof value === "string" && VALID_EMAIL_DELIVERY_STATUSES.has(value);
}

function normalizeStoredStatus(value: unknown): AccessCodeStatus | null {
  return value === "unused" || value === "used" || value === "revoked" ? value : null;
}

function normalizeStoredEmailDeliveryStatus(
  value: unknown,
): AccessCodeEmailDeliveryStatus | null {
  return isAccessCodeEmailDeliveryStatus(value) ? value : null;
}

function createSafeAccessCodeError(
  message: string,
  sourceError?: { code?: unknown } | null,
): Error {
  const error = new Error(message) as Error & { code?: string };
  if (typeof sourceError?.code === "string" && sourceError.code.trim()) {
    error.code = sourceError.code.trim();
  }
  return error;
}

function mapAccessCodeRow(row: Record<string, unknown>): ExistingAccessCode {
  return {
    id: row.id as string,
    code: row.code as string,
    offerId: normalizeStoredOfferId(row.offer_id),
    parentEmail: normalizeStoredString(row.parent_email),
    createdAt: normalizeStoredString(row.created_at),
    status: normalizeStoredStatus(row.status),
    emailDeliveryStatus: normalizeStoredEmailDeliveryStatus(row.email_delivery_status),
    emailSentAt: normalizeStoredString(row.email_sent_at),
    emailProviderId: normalizeStoredString(row.email_provider_id),
    emailLastAttemptAt: normalizeStoredString(row.email_last_attempt_at),
  };
}

export function generateAccessCodeValue() {
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  }

  return `MATH-${suffix}`;
}

export async function findAccessCodeByStripeSessionId(
  stripeSessionId: string,
): Promise<ExistingAccessCode | null> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible de vérifier le code Stripe.");
  }

  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .select(ACCESS_CODE_SELECT_COLUMNS)
    .eq("stripe_session_id", stripeSessionId)
    .maybeSingle();

  if (error) {
    throw createSafeAccessCodeError("Impossible de vérifier l'idempotence Stripe.", error);
  }

  if (!data) {
    return null;
  }

  return mapAccessCodeRow(data as Record<string, unknown>);
}

export async function findAccessCodeByPaymentIntentId(
  paymentIntentId: string,
): Promise<ExistingAccessCode | null> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible de retrouver le paiement.");
  }

  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .select(ACCESS_CODE_SELECT_COLUMNS)
    .eq("stripe_payment_intent_id", paymentIntentId)
    .limit(1)
    .maybeSingle();

  if (error) {
    throw createSafeAccessCodeError("Impossible de retrouver le code lié au paiement.", error);
  }
  return data ? mapAccessCodeRow(data as Record<string, unknown>) : null;
}

/**
 * Indique si une adresse e-mail possède déjà un accès actif (`unused` ou `used`,
 * jamais `revoked`) pour un pack donné, en excluant éventuellement la session en cours
 * (pour qu'un rejeu de la même session ne se confonde pas avec un accès antérieur).
 */
export async function hasActiveAccessCodeForEmailAndOffer(params: {
  parentEmail: string;
  offerId: OfferId;
  excludeStripeSessionId?: string | null;
}): Promise<boolean> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible de vérifier l'accès existant.");
  }

  const normalized = normalizeEmail(params.parentEmail);
  if (!normalized) {
    return false;
  }

  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .select("id, status, stripe_session_id")
    .eq("parent_email", normalized)
    .eq("offer_id", params.offerId);

  if (error) {
    throw createSafeAccessCodeError("Impossible de vérifier les accès existants.", error);
  }

  const rows = (data ?? []) as Array<{
    status?: unknown;
    stripe_session_id?: unknown;
  }>;
  const excludeSession = params.excludeStripeSessionId?.trim() || null;

  return rows.some(
    (row) =>
      (row.status === "unused" || row.status === "used") &&
      (!excludeSession || row.stripe_session_id !== excludeSession),
  );
}

/**
 * Révoque un code, activé ou non (le droit s'arrête à la requête suivante : la garde relit la
 * base à chaque page). Idempotent : renvoie false si le code était déjà révoqué ou n'existe pas.
 */
export async function revokeAccessCodeById(accessCodeId: string): Promise<boolean> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible de révoquer le code.");
  }

  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .update({ status: "revoked" })
    .eq("id", accessCodeId)
    .neq("status", "revoked")
    .select("id")
    .maybeSingle();

  if (error) {
    throw createSafeAccessCodeError("Impossible de révoquer le code d'accès.", error);
  }
  return Boolean(data?.id);
}

export async function createAccessCodeForEmail(
  params: CreateAccessCodeForEmailParams,
): Promise<CreatedAccessCode> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible de générer un code.");
  }

  if (params.offerId !== undefined && params.offerId !== null && !isOfferId(params.offerId)) {
    throw new Error("Offre d'accès non reconnue.");
  }

  if (
    params.emailDeliveryStatus !== undefined &&
    params.emailDeliveryStatus !== null &&
    !isAccessCodeEmailDeliveryStatus(params.emailDeliveryStatus)
  ) {
    throw new Error("Statut de livraison d'e-mail non reconnu.");
  }

  const parentEmail = normalizeEmail(params.parentEmail);
  const stripeSessionId = params.stripeSessionId?.trim() || null;

  if (params.source === "stripe" && stripeSessionId) {
    const existingCode = await findAccessCodeByStripeSessionId(stripeSessionId);
    if (existingCode) {
      return {
        ...existingCode,
        alreadyExisted: true,
      };
    }
  }

  const offerField = params.offerId !== undefined ? { offer_id: params.offerId } : {};
  const emailDeliveryFields: Record<string, string | null> = {};
  if (params.emailDeliveryStatus !== undefined) {
    emailDeliveryFields.email_delivery_status = params.emailDeliveryStatus;
    if (params.emailDeliveryStatus === "pending") {
      emailDeliveryFields.email_last_attempt_at =
        params.emailLastAttemptAt ?? new Date(Date.now()).toISOString();
    } else if (params.emailLastAttemptAt !== undefined) {
      emailDeliveryFields.email_last_attempt_at = params.emailLastAttemptAt;
    }
  }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = generateAccessCodeValue();
    const { data, error } = await supabaseAdmin
      .from("access_codes")
      .insert({
        code,
        parent_email: parentEmail,
        status: params.initialStatus ?? "unused",
        source: params.source,
        ...offerField,
        ...emailDeliveryFields,
        stripe_session_id: stripeSessionId,
        stripe_payment_intent_id: params.stripePaymentIntentId?.trim() || null,
        amount_total: params.amountTotal ?? null,
        currency: normalizeCurrency(params.currency),
      })
      .select(ACCESS_CODE_SELECT_COLUMNS)
      .single();

    if (!error && data?.id && data?.code) {
      return {
        ...mapAccessCodeRow(data as Record<string, unknown>),
        alreadyExisted: false,
      };
    }

    if (error?.code === UNIQUE_VIOLATION_CODE) {
      if (stripeSessionId) {
        const existingCode = await findAccessCodeByStripeSessionId(stripeSessionId);
        if (existingCode) {
          return {
            ...existingCode,
            alreadyExisted: true,
          };
        }
      }

      continue;
    }

    throw createSafeAccessCodeError("Impossible de générer le code d'accès.", error);
  }

  throw new Error("Collision de code répétée. Relancez la génération.");
}

export async function claimAccessCodeEmailDeliveryAttempt(params: {
  accessCodeId: string;
  currentStatus: "pending" | "failed";
  previousAttemptAt: string | null;
  attemptedAt?: string;
}): Promise<boolean> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible de mettre à jour l'envoi.");
  }

  const attemptedAt = params.attemptedAt ?? new Date(Date.now()).toISOString();
  let query = supabaseAdmin
    .from("access_codes")
    .update({
      email_delivery_status: "pending",
      email_last_attempt_at: attemptedAt,
    })
    .eq("id", params.accessCodeId)
    .eq("email_delivery_status", params.currentStatus);

  if (params.currentStatus === "pending") {
    query =
      params.previousAttemptAt === null
        ? query.is("email_last_attempt_at", null)
        : query.eq("email_last_attempt_at", params.previousAttemptAt);
  }

  const { data, error } = await query.select("id").maybeSingle();
  if (error) {
    throw createSafeAccessCodeError(
      "Impossible de réserver la tentative d'envoi d'e-mail.",
      error,
    );
  }

  return Boolean(data?.id);
}

export async function markAccessCodeEmailSent(params: {
  accessCodeId: string;
  providerEmailId: string;
  sentAt?: string;
}): Promise<void> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible d'enregistrer l'envoi.");
  }

  const sentAt = params.sentAt ?? new Date(Date.now()).toISOString();
  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .update({
      email_delivery_status: "sent",
      email_sent_at: sentAt,
      email_provider_id: params.providerEmailId,
    })
    .eq("id", params.accessCodeId)
    .is("email_sent_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    throw createSafeAccessCodeError(
      "Impossible d'enregistrer la confirmation d'envoi d'e-mail.",
      error,
    );
  }

  if (data?.id) {
    return;
  }

  // Si un autre traitement a déjà enregistré la preuve du premier envoi réussi,
  // on la préserve sans l'écraser.
  const { data: existing, error: verifyError } = await supabaseAdmin
    .from("access_codes")
    .select("email_delivery_status, email_sent_at")
    .eq("id", params.accessCodeId)
    .maybeSingle();

  if (verifyError) {
    throw createSafeAccessCodeError(
      "Impossible de vérifier la confirmation d'envoi d'e-mail.",
      verifyError,
    );
  }

  if (existing?.email_delivery_status === "sent" && existing?.email_sent_at) {
    return;
  }

  throw createSafeAccessCodeError("Impossible d'enregistrer la confirmation d'envoi d'e-mail.");
}

export async function markAccessCodeEmailFailed(params: {
  accessCodeId: string;
  attemptedAt?: string;
}): Promise<void> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible d'enregistrer l'échec.");
  }

  const attemptedAt = params.attemptedAt ?? new Date(Date.now()).toISOString();
  const { error } = await supabaseAdmin
    .from("access_codes")
    .update({
      email_delivery_status: "failed",
      email_last_attempt_at: attemptedAt,
    })
    .eq("id", params.accessCodeId)
    .eq("email_delivery_status", "pending")
    .select("id")
    .maybeSingle();

  if (error) {
    throw createSafeAccessCodeError("Impossible d'enregistrer l'échec d'envoi d'e-mail.", error);
  }
}

const UNDEFINED_COLUMN_CODE = "42703";

export type ManualResendClaim =
  // firstSend : la livraison n'est pas encore prouvée (statut `failed` ou `pending`) ; le statut est
  // passé à `pending` dans la même écriture, comme le fait le webhook, et le premier envoi doit porter
  // la clé d'idempotence `access-code/<id>` pour qu'un clic et le webhook ne produisent qu'un e-mail.
  | { readonly kind: "reserved"; readonly firstSend: boolean }
  | { readonly kind: "too_soon" }
  | { readonly kind: "limit_reached" };

/**
 * Réserve un renvoi manuel d'e-mail (page /merci) : au plus un par fenêtre de
 * `cooldownMs` et `maxResends` au total par code. Compare-and-swap sur
 * email_last_attempt_at, sur le statut d'envoi et sur le compteur, donc deux demandes
 * simultanées (ou un clic et le webhook) ne passent pas ensemble. Le compteur vit dans
 * `email_manual_resend_count` (migration 2026-12-15-access-codes-manual-resend-count.sql) ;
 * tant que cette colonne n'existe pas en base, seul le délai s'applique.
 */
export async function claimAccessCodeManualResend(params: {
  accessCodeId: string;
  cooldownMs: number;
  maxResends?: number;
  nowMs?: number;
}): Promise<ManualResendClaim> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré. Impossible de réserver le renvoi.");
  }

  const nowMs = params.nowMs ?? Date.now();
  let countColumn = true;
  let { data: row, error: readError } = await supabaseAdmin
    .from("access_codes")
    .select("email_last_attempt_at, email_delivery_status, email_manual_resend_count")
    .eq("id", params.accessCodeId)
    .maybeSingle();
  if (readError?.code === UNDEFINED_COLUMN_CODE) {
    countColumn = false;
    ({ data: row, error: readError } = await supabaseAdmin
      .from("access_codes")
      .select("email_last_attempt_at, email_delivery_status")
      .eq("id", params.accessCodeId)
      .maybeSingle());
  }
  if (readError) {
    throw createSafeAccessCodeError("Impossible de lire la dernière tentative d'envoi.", readError);
  }
  if (!row) {
    return { kind: "too_soon" };
  }

  const previous = normalizeStoredString(row.email_last_attempt_at);
  const previousMs = previous ? Date.parse(previous) : NaN;
  const previousStatus = normalizeStoredEmailDeliveryStatus(row.email_delivery_status);
  const firstSend = previousStatus === "failed" || previousStatus === "pending";
  const rawCount = countColumn ? Number((row as Record<string, unknown>).email_manual_resend_count) : 0;
  const previousCount = Number.isInteger(rawCount) && rawCount > 0 ? rawCount : 0;

  if (countColumn && params.maxResends !== undefined && previousCount >= params.maxResends) {
    return { kind: "limit_reached" };
  }
  // Un envoi « en cours » plus récent que le délai (webhook ou clic précédent) bloque aussi.
  if (Number.isFinite(previousMs) && nowMs - previousMs < params.cooldownMs) {
    return { kind: "too_soon" };
  }

  let query = supabaseAdmin
    .from("access_codes")
    .update({
      email_last_attempt_at: new Date(nowMs).toISOString(),
      ...(firstSend ? { email_delivery_status: "pending" } : {}),
      ...(countColumn ? { email_manual_resend_count: previousCount + 1 } : {}),
    })
    .eq("id", params.accessCodeId);
  query = previous === null ? query.is("email_last_attempt_at", null) : query.eq("email_last_attempt_at", previous);
  query = previousStatus === null ? query.is("email_delivery_status", null) : query.eq("email_delivery_status", previousStatus);
  if (countColumn) {
    query = query.eq("email_manual_resend_count", previousCount);
  }

  const { data, error } = await query.select("id").maybeSingle();
  if (error) {
    throw createSafeAccessCodeError("Impossible de réserver le renvoi d'e-mail.", error);
  }
  return data?.id ? { kind: "reserved", firstSend } : { kind: "too_soon" };
}
