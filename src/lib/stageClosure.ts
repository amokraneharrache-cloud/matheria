import "server-only";

import {
  buildStageClosureSummaryIdempotencyKey,
  buildStageMeetEmailIdempotencyKey,
  isResendIdempotencyConflict,
  resolveStageSummaryRecipients,
  sendStageClosureSummaryEmail,
  sendStageMeetLinksEmail,
  type StageStripeDeactivationSummary,
} from "@/lib/email/resend";
import { getErrorLogDetails, logStep } from "@/lib/safeLog";
import { TEACHER_OFFERS } from "@/lib/serverOffers";
import { absoluteUrl } from "@/lib/site";
import { stripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { STAGE_OFFER_ID, STAGE_REGISTRATION_DEADLINE } from "@/lib/teacherOffers";
import {
  listPaidTeacherOrders,
  markTeacherOrderMeetLinksSent,
} from "@/lib/teacherOrders";

const SCOPE = "stage-closure";

export const STAGE_CLOSURE_EARLY_WINDOW_MS = 50_000;
export const STAGE_CLOSURE_DEADLINE_BUFFER_MS = 1_000;
// Cadence Resend (limite par défaut : 2 requêtes/s) : 600 ms entre deux envois consécutifs.
export const STAGE_MEET_EMAIL_PACE_MS = 600;

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type StageClosureResult =
  | {
      readonly ok: true;
      readonly skipped: "before_deadline";
    }
  | {
      readonly ok: false;
      readonly status: 503;
      readonly error: "supabase_not_configured" | "orders_read_failed";
      readonly stripeLinkStatus: StageStripeDeactivationSummary["status"];
    }
  | {
      readonly ok: true;
      readonly stripeLinkStatus: StageStripeDeactivationSummary["status"];
      readonly tableAvailable: boolean;
      readonly meetColumnAvailable: boolean;
      readonly paidOrders: number;
      readonly meetEmailsAlreadySent: number;
      readonly meetEmailsSent: number;
      readonly meetEmailsFailed: number;
      readonly summaryStatus: "sent" | "already_sent" | "failed";
      readonly summaryRecipientCount: number;
    };

function getStagePaymentLinkId(): string {
  const identity = TEACHER_OFFERS[STAGE_OFFER_ID].stripeLive[0];
  if (!identity?.paymentLinkId) {
    throw new Error("Identifiant du lien de paiement Stripe du stage absent de la configuration serveur.");
  }
  return identity.paymentLinkId;
}

function formatSafeStripeErrorSummary(error: unknown): string {
  const details = getErrorLogDetails(error);
  const parts = [details.errorName, details.code, details.status ? `HTTP ${details.status}` : null]
    .filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(" / ") : "erreur Stripe";
}

async function deactivateStagePaymentLink(): Promise<StageStripeDeactivationSummary> {
  try {
    const paymentLinkId = getStagePaymentLinkId();
    const existing = await stripe.paymentLinks.retrieve(paymentLinkId);
    if (existing.active === false) {
      return { status: "already_inactive" };
    }
    await stripe.paymentLinks.update(paymentLinkId, { active: false });
    return { status: "deactivated" };
  } catch (error) {
    logStep(SCOPE, "stripe_payment_link_deactivate_failed", error);
    return {
      status: "error",
      errorSummary: formatSafeStripeErrorSummary(error),
    };
  }
}

export async function runStageClosure(options?: {
  siteUrl?: string;
  allowEarlyWait?: boolean;
  paceDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
}): Promise<StageClosureResult> {
  const sleep = options?.sleep ?? defaultSleep;
  const allowEarlyWait = options?.allowEarlyWait ?? false;
  const paceDelayMs = options?.paceDelayMs ?? STAGE_MEET_EMAIL_PACE_MS;
  const deadlineMs = Date.parse(STAGE_REGISTRATION_DEADLINE.iso);
  const remainingMs = deadlineMs - Date.now();

  if (remainingMs > 0) {
    if (!allowEarlyWait || remainingMs >= STAGE_CLOSURE_EARLY_WINDOW_MS) {
      return { ok: true, skipped: "before_deadline" };
    }
    await sleep(remainingMs + STAGE_CLOSURE_DEADLINE_BUFFER_MS);
  }

  const stripeDeactivation = await deactivateStagePaymentLink();

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    logStep(SCOPE, "supabase_not_configured", new Error("service role key manquante"));
    return {
      ok: false,
      status: 503,
      error: "supabase_not_configured",
      stripeLinkStatus: stripeDeactivation.status,
    };
  }

  let ordersResult;
  try {
    ordersResult = await listPaidTeacherOrders(STAGE_OFFER_ID);
  } catch (error) {
    logStep(SCOPE, "list_paid_orders_failed", error);
    return {
      ok: false,
      status: 503,
      error: "orders_read_failed",
      stripeLinkStatus: stripeDeactivation.status,
    };
  }

  const siteUrl = options?.siteUrl ?? absoluteUrl("/");
  const paidOrders = ordersResult.orders;

  let meetEmailsAlreadySent = 0;
  let meetEmailsSentNow = 0;
  let meetEmailsFailed = 0;
  let missingEmailCount = 0;
  let meetSendAttempts = 0;

  for (const order of paidOrders) {
    if (order.meetLinksSentAt) {
      meetEmailsAlreadySent += 1;
      continue;
    }

    if (!order.customerEmail) {
      meetEmailsFailed += 1;
      missingEmailCount += 1;
      continue;
    }

    if (meetSendAttempts > 0 && paceDelayMs > 0) {
      await sleep(paceDelayMs);
    }
    meetSendAttempts += 1;

    try {
      const emailResult = await sendStageMeetLinksEmail({
        to: order.customerEmail,
        studentFirstName: order.customFieldValue,
        siteUrl,
        idempotencyKey: buildStageMeetEmailIdempotencyKey(order.stripeSessionId),
      });

      if (!emailResult.error && emailResult.data?.id) {
        meetEmailsSentNow += 1;
        try {
          await markTeacherOrderMeetLinksSent({ orderId: order.id });
        } catch (persistError) {
          logStep(SCOPE, "meet_links_sent_at_persist_failed", persistError);
        }
      } else if (isResendIdempotencyConflict(emailResult.error)) {
        // Conflit d'idempotence (409 / clé déjà utilisée) : traité comme déjà envoyé.
        meetEmailsAlreadySent += 1;
        try {
          await markTeacherOrderMeetLinksSent({ orderId: order.id });
        } catch (persistError) {
          logStep(SCOPE, "meet_links_sent_at_persist_failed", persistError);
        }
      } else {
        meetEmailsFailed += 1;
        logStep(
          SCOPE,
          "meet_links_email_failed",
          emailResult.error ?? new Error("missing_email_id"),
        );
      }
    } catch (error) {
      if (isResendIdempotencyConflict(error)) {
        meetEmailsAlreadySent += 1;
        try {
          await markTeacherOrderMeetLinksSent({ orderId: order.id });
        } catch (persistError) {
          logStep(SCOPE, "meet_links_sent_at_persist_failed", persistError);
        }
      } else {
        meetEmailsFailed += 1;
        logStep(SCOPE, "meet_links_email_exception", error);
      }
    }
  }

  const meetEmailsTotalSent = meetEmailsAlreadySent + meetEmailsSentNow;
  const recipients = resolveStageSummaryRecipients();
  const summaryRecipientCount = Array.isArray(recipients) ? recipients.length : 1;

  const summaryIdempotencyKey = buildStageClosureSummaryIdempotencyKey({
    paidCount: paidOrders.length,
    meetEmailsSentCount: meetEmailsTotalSent,
    meetEmailsFailedCount: meetEmailsFailed,
    stripeLinkState: stripeDeactivation.status === "error" ? "error" : "inactive",
  });

  let summaryStatus: "sent" | "already_sent" | "failed" = "failed";
  if (meetSendAttempts > 0 && paceDelayMs > 0) {
    await sleep(paceDelayMs);
  }
  try {
    const summaryResult = await sendStageClosureSummaryEmail({
      paidCount: paidOrders.length,
      studentFirstNames: paidOrders.map((order) => order.customFieldValue),
      stripeDeactivation,
      meetEmailsSentCount: meetEmailsTotalSent,
      meetEmailsFailedCount: meetEmailsFailed,
      missingEmailCount,
      siteUrl,
      idempotencyKey: summaryIdempotencyKey,
    });

    if (!summaryResult.error && summaryResult.data?.id) {
      summaryStatus = "sent";
    } else if (isResendIdempotencyConflict(summaryResult.error)) {
      summaryStatus = "already_sent";
    } else {
      logStep(
        SCOPE,
        "summary_email_failed",
        summaryResult.error ?? new Error("missing_summary_email_id"),
      );
    }
  } catch (error) {
    logStep(SCOPE, "summary_email_exception", error);
  }

  return {
    ok: true,
    stripeLinkStatus: stripeDeactivation.status,
    tableAvailable: ordersResult.tableAvailable,
    meetColumnAvailable: ordersResult.meetColumnAvailable,
    paidOrders: paidOrders.length,
    meetEmailsAlreadySent,
    meetEmailsSent: meetEmailsSentNow,
    meetEmailsFailed,
    summaryStatus,
    summaryRecipientCount,
  };
}
