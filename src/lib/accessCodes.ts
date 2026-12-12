import { randomInt } from "crypto";
import { isOfferId, type OfferId } from "@/lib/serverOffers";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export type AccessCodeSource = "manual" | "stripe";

export type ExistingAccessCode = {
  id: string;
  code: string;
  offerId: OfferId | null;
  parentEmail: string | null;
};

export type CreatedAccessCode = {
  id: string;
  code: string;
  offerId: OfferId | null;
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
};

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const UNIQUE_VIOLATION_CODE = "23505";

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
    .select("id, code, offer_id, parent_email")
    .eq("stripe_session_id", stripeSessionId)
    .maybeSingle();

  if (error) {
    throw new Error(`Impossible de vérifier l'idempotence Stripe: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id as string,
    code: data.code as string,
    offerId: normalizeStoredOfferId(data.offer_id),
    parentEmail: typeof data.parent_email === "string" ? data.parent_email : null,
  };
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

  const parentEmail = normalizeEmail(params.parentEmail);
  const stripeSessionId = params.stripeSessionId?.trim() || null;

  if (params.source === "stripe" && stripeSessionId) {
    const existingCode = await findAccessCodeByStripeSessionId(stripeSessionId);
    if (existingCode) {
      return {
        id: existingCode.id,
        code: existingCode.code,
        offerId: existingCode.offerId,
        alreadyExisted: true,
      };
    }
  }

  const offerField = params.offerId !== undefined ? { offer_id: params.offerId } : {};

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = generateAccessCodeValue();
    const { data, error } = await supabaseAdmin
      .from("access_codes")
      .insert({
        code,
        parent_email: parentEmail,
        status: "unused",
        source: params.source,
        ...offerField,
        stripe_session_id: stripeSessionId,
        stripe_payment_intent_id: params.stripePaymentIntentId?.trim() || null,
        amount_total: params.amountTotal ?? null,
        currency: normalizeCurrency(params.currency),
      })
      .select("id, code, offer_id")
      .single();

    if (!error && data?.id && data?.code) {
      return {
        id: data.id as string,
        code: data.code as string,
        offerId: normalizeStoredOfferId(data.offer_id),
        alreadyExisted: false,
      };
    }

    if (error?.code === UNIQUE_VIOLATION_CODE) {
      if (stripeSessionId) {
        const existingCode = await findAccessCodeByStripeSessionId(stripeSessionId);
        if (existingCode) {
          return {
            id: existingCode.id,
            code: existingCode.code,
            offerId: existingCode.offerId,
            alreadyExisted: true,
          };
        }
      }

      continue;
    }

    throw new Error(error?.message || "Impossible de générer le code d'accès.");
  }

  throw new Error("Collision de code répétée. Relancez la génération.");
}
