import "server-only";

import { isTeacherOfferId, type TeacherOfferId } from "@/lib/serverOffers";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export type TeacherOrderStatus = "paid" | "refunded";

export type TeacherOrderRecord = {
  readonly id: string;
  readonly offerId: TeacherOfferId;
  readonly stripeSessionId: string;
  readonly stripePaymentIntentId: string | null;
  readonly customerEmail: string | null;
  readonly customFieldValue: string | null;
  readonly status: TeacherOrderStatus;
  readonly confirmationEmailSentAt: string | null;
  readonly confirmationEmailProviderId: string | null;
  readonly internalAlertSentAt: string | null;
  readonly refundAlertSentAt: string | null;
  readonly meetLinksSentAt: string | null;
  readonly createdAt: string | null;
};

export type PaidTeacherOrdersResult =
  | {
      readonly tableAvailable: true;
      readonly meetColumnAvailable: boolean;
      readonly orders: TeacherOrderRecord[];
    }
  | {
      readonly tableAvailable: false;
      readonly meetColumnAvailable: false;
      readonly orders: [];
    };

export type TeacherOrderLookupResult =
  | { readonly tableAvailable: true; readonly order: TeacherOrderRecord | null }
  | { readonly tableAvailable: false; readonly order: null };

export type TeacherOrderRecordResult =
  | { readonly tableAvailable: true; readonly order: TeacherOrderRecord; readonly alreadyExisted: boolean }
  | { readonly tableAvailable: false; readonly order: null; readonly alreadyExisted: false };

const TABLE_NAME = "teacher_offer_orders";
const UNIQUE_VIOLATION_CODE = "23505";
const UNDEFINED_TABLE_CODES = new Set(["42P01", "PGRST205"]);
const UNDEFINED_COLUMN_CODES = new Set(["42703", "PGRST204"]);
const BASE_SELECT_COLUMNS =
  "id, offer_id, stripe_session_id, stripe_payment_intent_id, customer_email, custom_field_value, status, confirmation_email_sent_at, confirmation_email_provider_id, internal_alert_sent_at, refund_alert_sent_at, created_at";
const FULL_SELECT_COLUMNS = `${BASE_SELECT_COLUMNS}, meet_links_sent_at`;

function isMissingTableError(error: { code?: unknown; message?: unknown } | null | undefined): boolean {
  if (!error) return false;
  if (typeof error.code === "string" && UNDEFINED_TABLE_CODES.has(error.code)) {
    return true;
  }
  if (typeof error.message === "string" && /teacher_offer_orders.*does not exist/i.test(error.message)) {
    return true;
  }
  return false;
}

function isMissingMeetLinksColumnError(
  error: { code?: unknown; message?: unknown } | null | undefined,
): boolean {
  if (!error) return false;
  if (typeof error.code === "string" && UNDEFINED_COLUMN_CODES.has(error.code)) {
    return true;
  }
  if (
    typeof error.message === "string" &&
    /meet_links_sent_at/i.test(error.message) &&
    /(does not exist|could not find)/i.test(error.message)
  ) {
    return true;
  }
  return false;
}

function createSafeOrderError(message: string, sourceError?: { code?: unknown } | null): Error {
  const error = new Error(message) as Error & { code?: string };
  if (typeof sourceError?.code === "string" && sourceError.code.trim()) {
    error.code = sourceError.code.trim();
  }
  return error;
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function mapRow(row: Record<string, unknown>): TeacherOrderRecord | null {
  if (!isTeacherOfferId(row.offer_id)) {
    return null;
  }
  const id = asStringOrNull(row.id);
  const stripeSessionId = asStringOrNull(row.stripe_session_id);
  if (!id || !stripeSessionId) {
    return null;
  }
  return {
    id,
    offerId: row.offer_id,
    stripeSessionId,
    stripePaymentIntentId: asStringOrNull(row.stripe_payment_intent_id),
    customerEmail: asStringOrNull(row.customer_email),
    customFieldValue: asStringOrNull(row.custom_field_value),
    status: row.status === "refunded" ? "refunded" : "paid",
    confirmationEmailSentAt: asStringOrNull(row.confirmation_email_sent_at),
    confirmationEmailProviderId: asStringOrNull(row.confirmation_email_provider_id),
    internalAlertSentAt: asStringOrNull(row.internal_alert_sent_at),
    refundAlertSentAt: asStringOrNull(row.refund_alert_sent_at),
    meetLinksSentAt: asStringOrNull(row.meet_links_sent_at),
    createdAt: asStringOrNull(row.created_at),
  };
}

export async function findTeacherOrderByStripeSessionId(
  stripeSessionId: string,
): Promise<TeacherOrderLookupResult> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré.");
  }

  let data: Record<string, unknown> | null = null;
  const fullResult = await supabaseAdmin
    .from(TABLE_NAME)
    .select(FULL_SELECT_COLUMNS)
    .eq("stripe_session_id", stripeSessionId)
    .maybeSingle();
  let error = fullResult.error;
  data = fullResult.data as Record<string, unknown> | null;

  if (error && isMissingMeetLinksColumnError(error)) {
    const baseResult = await supabaseAdmin
      .from(TABLE_NAME)
      .select(BASE_SELECT_COLUMNS)
      .eq("stripe_session_id", stripeSessionId)
      .maybeSingle();
    data = baseResult.data as Record<string, unknown> | null;
    error = baseResult.error;
  }

  if (error) {
    if (isMissingTableError(error)) {
      return { tableAvailable: false, order: null };
    }
    throw createSafeOrderError("Impossible de rechercher la commande professeur.", error);
  }

  return {
    tableAvailable: true,
    order: data ? mapRow(data as Record<string, unknown>) : null,
  };
}

export async function findTeacherOrderByPaymentIntentId(
  paymentIntentId: string,
): Promise<TeacherOrderLookupResult> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré.");
  }

  let data: Record<string, unknown> | null = null;
  const fullResult = await supabaseAdmin
    .from(TABLE_NAME)
    .select(FULL_SELECT_COLUMNS)
    .eq("stripe_payment_intent_id", paymentIntentId)
    .limit(1)
    .maybeSingle();
  let error = fullResult.error;
  data = fullResult.data as Record<string, unknown> | null;

  if (error && isMissingMeetLinksColumnError(error)) {
    const baseResult = await supabaseAdmin
      .from(TABLE_NAME)
      .select(BASE_SELECT_COLUMNS)
      .eq("stripe_payment_intent_id", paymentIntentId)
      .limit(1)
      .maybeSingle();
    data = baseResult.data as Record<string, unknown> | null;
    error = baseResult.error;
  }

  if (error) {
    if (isMissingTableError(error)) {
      return { tableAvailable: false, order: null };
    }
    throw createSafeOrderError("Impossible de rechercher la commande professeur par paiement.", error);
  }

  return {
    tableAvailable: true,
    order: data ? mapRow(data as Record<string, unknown>) : null,
  };
}

export async function recordTeacherOrder(params: {
  offerId: TeacherOfferId;
  stripeSessionId: string;
  stripePaymentIntentId?: string | null;
  customerEmail?: string | null;
  customFieldValue?: string | null;
  amountTotal?: number | null;
  currency?: string | null;
  initialStatus?: TeacherOrderStatus;
}): Promise<TeacherOrderRecordResult> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré.");
  }

  const existing = await findTeacherOrderByStripeSessionId(params.stripeSessionId);
  if (!existing.tableAvailable) {
    return { tableAvailable: false, order: null, alreadyExisted: false };
  }
  if (existing.order) {
    return { tableAvailable: true, order: existing.order, alreadyExisted: true };
  }

  const insertPayload = {
    offer_id: params.offerId,
    stripe_session_id: params.stripeSessionId.trim(),
    stripe_payment_intent_id: params.stripePaymentIntentId?.trim() || null,
    customer_email: params.customerEmail?.trim().toLowerCase() || null,
    custom_field_value: params.customFieldValue?.trim() || null,
    amount_total: params.amountTotal ?? null,
    currency: params.currency?.trim().toLowerCase() || null,
    status: params.initialStatus ?? "paid",
  };

  let data: Record<string, unknown> | null = null;
  const fullResult = await supabaseAdmin
    .from(TABLE_NAME)
    .insert(insertPayload)
    .select(FULL_SELECT_COLUMNS)
    .single();
  let error = fullResult.error;
  data = fullResult.data as Record<string, unknown> | null;

  if (error && isMissingMeetLinksColumnError(error)) {
    const baseResult = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(insertPayload)
      .select(BASE_SELECT_COLUMNS)
      .single();
    data = baseResult.data as Record<string, unknown> | null;
    error = baseResult.error;
  }

  if (!error && data) {
    const mapped = mapRow(data as Record<string, unknown>);
    if (mapped) {
      return { tableAvailable: true, order: mapped, alreadyExisted: false };
    }
  }

  if (error && isMissingTableError(error)) {
    return { tableAvailable: false, order: null, alreadyExisted: false };
  }

  if (error?.code === UNIQUE_VIOLATION_CODE) {
    const reread = await findTeacherOrderByStripeSessionId(params.stripeSessionId);
    if (reread.tableAvailable && reread.order) {
      return { tableAvailable: true, order: reread.order, alreadyExisted: true };
    }
  }

  throw createSafeOrderError("Impossible d'enregistrer la commande professeur.", error);
}

export async function countPaidTeacherOrders(offerId: TeacherOfferId): Promise<number | null> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return null;
  }

  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select("id")
      .eq("offer_id", offerId)
      .eq("status", "paid");

    if (error) {
      return null;
    }

    return Array.isArray(data) ? data.length : null;
  } catch {
    return null;
  }
}

export async function markTeacherOrderConfirmationSent(params: {
  orderId: string;
  providerEmailId: string;
  sentAt?: string;
}): Promise<void> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return;
  }

  const { error } = await supabaseAdmin
    .from(TABLE_NAME)
    .update({
      confirmation_email_sent_at: params.sentAt ?? new Date(Date.now()).toISOString(),
      confirmation_email_provider_id: params.providerEmailId,
    })
    .eq("id", params.orderId)
    .is("confirmation_email_sent_at", null)
    .select("id")
    .maybeSingle();

  if (error && !isMissingTableError(error)) {
    throw createSafeOrderError("Impossible d'enregistrer l'envoi de confirmation professeur.", error);
  }
}

export async function markTeacherOrderInternalAlertSent(params: {
  orderId: string;
  sentAt?: string;
}): Promise<void> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return;
  }

  const { error } = await supabaseAdmin
    .from(TABLE_NAME)
    .update({
      internal_alert_sent_at: params.sentAt ?? new Date(Date.now()).toISOString(),
    })
    .eq("id", params.orderId)
    .is("internal_alert_sent_at", null)
    .select("id")
    .maybeSingle();

  if (error && !isMissingTableError(error)) {
    throw createSafeOrderError("Impossible d'enregistrer l'alerte interne professeur.", error);
  }
}

export async function markTeacherOrderRefundedById(orderId: string): Promise<boolean> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return false;
  }

  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .update({ status: "refunded" })
    .eq("id", orderId)
    .neq("status", "refunded")
    .select("id")
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) {
      return false;
    }
    throw createSafeOrderError("Impossible de marquer la commande professeur remboursée.", error);
  }

  return Boolean(data?.id);
}

export async function markTeacherOrderRefundAlertSent(params: {
  orderId: string;
  sentAt?: string;
}): Promise<void> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return;
  }

  const { error } = await supabaseAdmin
    .from(TABLE_NAME)
    .update({
      refund_alert_sent_at: params.sentAt ?? new Date(Date.now()).toISOString(),
    })
    .eq("id", params.orderId)
    .is("refund_alert_sent_at", null)
    .select("id")
    .maybeSingle();

  if (error && !isMissingTableError(error)) {
    throw createSafeOrderError("Impossible d'enregistrer l'alerte de remboursement professeur.", error);
  }
}

export async function listPaidTeacherOrders(
  offerId: TeacherOfferId,
): Promise<PaidTeacherOrdersResult> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error("Supabase Service Role non configuré.");
  }

  let meetColumnAvailable = true;
  let data: Record<string, unknown>[] | null = null;
  const fullResult = await supabaseAdmin
    .from(TABLE_NAME)
    .select(FULL_SELECT_COLUMNS)
    .eq("offer_id", offerId)
    .eq("status", "paid");
  let error = fullResult.error;
  data = fullResult.data as Record<string, unknown>[] | null;

  if (error && isMissingMeetLinksColumnError(error)) {
    meetColumnAvailable = false;
    const baseResult = await supabaseAdmin
      .from(TABLE_NAME)
      .select(BASE_SELECT_COLUMNS)
      .eq("offer_id", offerId)
      .eq("status", "paid");
    data = baseResult.data as Record<string, unknown>[] | null;
    error = baseResult.error;
  }

  if (error) {
    if (isMissingTableError(error)) {
      return { tableAvailable: false, meetColumnAvailable: false, orders: [] };
    }
    throw createSafeOrderError("Impossible de lister les commandes payées professeur.", error);
  }

  const orders = (Array.isArray(data) ? data : [])
    .map((row) => mapRow(row as Record<string, unknown>))
    .filter((row): row is TeacherOrderRecord => row !== null)
    .sort((a, b) => {
      const dateCmp = (a.createdAt ?? "").localeCompare(b.createdAt ?? "");
      if (dateCmp !== 0) return dateCmp;
      return a.stripeSessionId.localeCompare(b.stripeSessionId);
    });

  return {
    tableAvailable: true,
    meetColumnAvailable,
    orders,
  };
}

export async function markTeacherOrderMeetLinksSent(params: {
  orderId: string;
  sentAt?: string;
}): Promise<boolean> {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return false;
  }

  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .update({
      meet_links_sent_at: params.sentAt ?? new Date(Date.now()).toISOString(),
    })
    .eq("id", params.orderId)
    .is("meet_links_sent_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error) || isMissingMeetLinksColumnError(error)) {
      return false;
    }
    throw createSafeOrderError("Impossible d'enregistrer l'envoi des liens de visio du stage.", error);
  }

  return Boolean(data?.id);
}
