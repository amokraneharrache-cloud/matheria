import type Stripe from "stripe";
import {
  claimAccessCodeEmailDeliveryAttempt,
  createAccessCodeForEmail,
  findAccessCodeByStripeSessionId,
  hasActiveAccessCodeForEmailAndOffer,
  markAccessCodeEmailFailed,
  markAccessCodeEmailSent,
  type ExistingAccessCode,
} from "@/lib/accessCodes";
import {
  buildAccessCodeEmailIdempotencyKey,
  buildStageMeetEmailIdempotencyKey,
  buildTeacherEmailIdempotencyKey,
  getAccessCodeEmailIdempotencyWindowIndex,
  isResendIdempotencyConflict,
  sendAccessCodeEmail,
  sendCopieConfirmationEmail,
  sendStageConfirmationEmail,
  sendStageMeetLinksEmail,
} from "@/lib/email/resend";
import { sendServerPurchaseToGa4 } from "@/lib/ga4MeasurementProtocol";
import {
  alertCopieOrder,
  alertPurchaseIssue,
  alertStageRegistration,
} from "@/lib/opsAlerts";
import {
  getCheckoutCustomFieldValue,
  getCustomerEmail,
  truncateSessionId,
} from "@/lib/stripeSession";
import { PACK_REVISION_EXPRESS_OFFER_ID } from "@/lib/offers";
import { processRefundEvent, REFUND_EVENT_TYPES } from "@/lib/refunds";
import type { AnyOfferId, OfferId } from "@/lib/serverOffers";
import { stripe } from "@/lib/stripe";
import {
  getStripeOfferMode,
  resolveWebhookOfferFromStripeSession,
  type WebhookStripeOfferResult,
} from "@/lib/stripeOffers";
import {
  areStageRegistrationsClosed,
  COPIE_OFFER_ID,
  STAGE_OFFER_ID,
} from "@/lib/teacherOffers";
import {
  countPaidTeacherOrders,
  findTeacherOrderByStripeSessionId,
  markTeacherOrderConfirmationSent,
  markTeacherOrderInternalAlertSent,
  markTeacherOrderMeetLinksSent,
  recordTeacherOrder,
  type TeacherOrderRecord,
} from "@/lib/teacherOrders";

export const runtime = "nodejs";

const HANDLED_EVENTS = new Set<Stripe.Event.Type>([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

// Durée pendant laquelle une tentative `pending` est considérée comme en cours
// (supérieure au timeout webhook Stripe de 30 s, inférieure aux délais de retry Stripe).
const EMAIL_PENDING_LEASE_MS = 60 * 1000;

// Clés d'idempotence Resend par tranche de 24 h : voir getAccessCodeEmailIdempotencyWindowIndex.

// N'autorise que des jetons courts sans espace ni '@' dans les logs d'erreur.
const SAFE_ERROR_TOKEN_REGEX = /^[A-Za-z0-9_.:/-]{1,64}$/;

function getWebhookSecret() {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET non configuré côté serveur.");
  }

  return webhookSecret;
}

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.sprintmaths.com").replace(/\/+$/, "");
}

function getPaymentIntentId(session: Stripe.Checkout.Session) {
  if (!session.payment_intent) {
    return null;
  }

  if (typeof session.payment_intent === "string") {
    return session.payment_intent;
  }

  return session.payment_intent.id;
}

function getEventTimestamp(event: Stripe.Event) {
  return new Date((event.created ?? Math.floor(Date.now() / 1000)) * 1000).toISOString();
}

function shouldResendDuplicateEmail() {
  return process.env.RESEND_ACCESS_CODE_ON_DUPLICATE === "true";
}

function isPendingLeaseActive(lastAttemptAt: string | null) {
  if (!lastAttemptAt) {
    return false;
  }

  const lastAttemptMs = Date.parse(lastAttemptAt);
  if (!Number.isFinite(lastAttemptMs)) {
    return false;
  }

  return Date.now() - lastAttemptMs < EMAIL_PENDING_LEASE_MS;
}

function logServerFunnelEvent(event: string, params: Record<string, unknown>) {
  console.info("SprintMaths server funnel event:", {
    event,
    ...params,
  });
}

function getSafeOfferDiagnostic(
  session: Stripe.Checkout.Session,
  reason: Extract<WebhookStripeOfferResult, { ok: false }>["reason"],
  expectedMode: "live" | "test",
) {
  const firstPrice = session.line_items?.data?.[0]?.price;
  const productId =
    typeof firstPrice?.product === "string"
      ? firstPrice.product
      : firstPrice?.product?.id ?? null;
  const paymentLinkId =
    typeof session.payment_link === "string"
      ? session.payment_link
      : session.payment_link?.id ?? null;

  return {
    sessionId: truncateSessionId(session.id),
    reason,
    expectedMode,
    livemode: session.livemode,
    paymentLinkId,
    priceId: firstPrice?.id ?? null,
    productId,
  };
}

function sanitizeLogToken(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return SAFE_ERROR_TOKEN_REGEX.test(trimmed) ? trimmed : undefined;
}

function getSafeErrorLogDetails(error: unknown) {
  if (!error || typeof error !== "object") {
    return { kind: "unknown" };
  }

  const candidate = error as {
    name?: unknown;
    type?: unknown;
    code?: unknown;
    statusCode?: unknown;
    status?: unknown;
  };
  const details: {
    name?: string;
    type?: string;
    code?: string;
    statusCode?: number;
  } = {};

  const name = sanitizeLogToken(candidate.name);
  if (name) {
    details.name = name;
  }

  const type = sanitizeLogToken(candidate.type);
  if (type) {
    details.type = type;
  }

  const code = sanitizeLogToken(candidate.code);
  if (code) {
    details.code = code;
  }

  if (typeof candidate.statusCode === "number" && Number.isInteger(candidate.statusCode)) {
    details.statusCode = candidate.statusCode;
  } else if (typeof candidate.status === "number" && Number.isInteger(candidate.status)) {
    details.statusCode = candidate.status;
  }

  return Object.keys(details).length > 0 ? details : { kind: "unknown" };
}

function buildBaseLogParams(
  event: Stripe.Event,
  session: Stripe.Checkout.Session,
  offerId: AnyOfferId | null,
) {
  return {
    product: offerId ?? PACK_REVISION_EXPRESS_OFFER_ID,
    stripeSessionId: truncateSessionId(session.id),
    paymentIntentId: getPaymentIntentId(session),
    amountTotal: session.amount_total,
    currency: session.currency,
    timestamp: getEventTimestamp(event),
  };
}

async function safelyMarkEmailFailed(params: {
  accessCodeId: string;
  stripeSessionId: string;
  offerId: OfferId | null;
}) {
  try {
    await markAccessCodeEmailFailed({ accessCodeId: params.accessCodeId });
  } catch (persistError) {
    console.error("access_code_email_status_persist_failed", {
      stripeSessionId: params.stripeSessionId,
      accessCodeId: params.accessCodeId,
      offerId: params.offerId,
      targetStatus: "failed",
      error: getSafeErrorLogDetails(persistError),
    });
  }
}

async function alertEmailFailure(params: {
  stripeSessionId: string;
  offerId: AnyOfferId | null;
  customerEmail: string | null;
  detail: string;
}) {
  await alertPurchaseIssue({
    kind: "access_email_failed",
    stripeSessionId: params.stripeSessionId,
    offerId: params.offerId,
    customerEmail: params.customerEmail,
    detail: params.detail,
  });
}

async function deliverTrackedAccessCodeEmail(params: {
  customerEmail: string;
  accessCode: string;
  accessCodeId: string;
  offerId: OfferId | null;
  stripeSessionId: string;
  baseLogParams: Record<string, unknown>;
  isFirstCreation: boolean;
  createdAt: string | null;
}) {
  const idempotencyKey = buildAccessCodeEmailIdempotencyKey(
    params.accessCodeId,
    getAccessCodeEmailIdempotencyWindowIndex(params.createdAt),
  );

  let resendEmailId: string;
  try {
    const emailResult = await sendAccessCodeEmail({
      to: params.customerEmail,
      customerEmail: params.customerEmail,
      accessCode: params.accessCode,
      siteUrl: getSiteUrl(),
      offerId: params.offerId,
      idempotencyKey,
    });

    if (emailResult.error || !emailResult.data?.id) {
      await safelyMarkEmailFailed({
        accessCodeId: params.accessCodeId,
        stripeSessionId: params.stripeSessionId,
        offerId: params.offerId,
      });
      console.error("access_code_email_failed", {
        stripeSessionId: truncateSessionId(params.stripeSessionId),
        accessCodeId: params.accessCodeId,
        offerId: params.offerId,
        duplicate: !params.isFirstCreation,
        error: getSafeErrorLogDetails(emailResult.error ?? { name: "missing_email_id" }),
      });
      await alertEmailFailure({
        stripeSessionId: params.stripeSessionId,
        offerId: params.offerId,
        customerEmail: params.customerEmail,
        detail: "Resend a refusé l'envoi ; Stripe réessaiera, l'acheteur peut aussi renvoyer l'e-mail depuis /merci.",
      });
      return Response.json(
        { error: "Access code email delivery failed", retryable: true },
        { status: 503 },
      );
    }

    resendEmailId = emailResult.data.id;
  } catch (error) {
    await safelyMarkEmailFailed({
      accessCodeId: params.accessCodeId,
      stripeSessionId: params.stripeSessionId,
      offerId: params.offerId,
    });
    console.error("access_code_email_failed", {
      stripeSessionId: truncateSessionId(params.stripeSessionId),
      accessCodeId: params.accessCodeId,
      offerId: params.offerId,
      duplicate: !params.isFirstCreation,
      error: getSafeErrorLogDetails(error),
    });
    await alertEmailFailure({
      stripeSessionId: params.stripeSessionId,
      offerId: params.offerId,
      customerEmail: params.customerEmail,
      detail: "Erreur réseau ou exception pendant l'envoi ; Stripe réessaiera, l'acheteur peut aussi renvoyer l'e-mail depuis /merci.",
    });
    return Response.json(
      { error: "Access code email delivery failed", retryable: true },
      { status: 503 },
    );
  }

  try {
    await markAccessCodeEmailSent({
      accessCodeId: params.accessCodeId,
      providerEmailId: resendEmailId,
    });
  } catch (persistError) {
    // Resend a accepté l'e-mail mais l'écriture en base a échoué : on laisse
    // le statut à `pending` (sans passer à `failed`) pour qu'un retry dans la
    // fenêtre d'idempotence Resend réutilise la même clé sans second envoi.
    console.error("access_code_email_status_persist_failed", {
      stripeSessionId: truncateSessionId(params.stripeSessionId),
      accessCodeId: params.accessCodeId,
      offerId: params.offerId,
      resendEmailId,
      targetStatus: "sent",
      duplicate: !params.isFirstCreation,
      error: getSafeErrorLogDetails(persistError),
    });
    return Response.json(
      { error: "Access code email status persistence failed", retryable: true },
      { status: 503 },
    );
  }

  logServerFunnelEvent("access_code_email_sent", {
    ...params.baseLogParams,
    accessCodeId: params.accessCodeId,
    resendEmailId,
    duplicate: !params.isFirstCreation,
  });

  return Response.json({
    received: true,
    accessCodeCreated: params.isFirstCreation,
    duplicate: !params.isFirstCreation,
    emailSent: true,
  });
}

// Renvoi manuel voulu par l'opérateur (RESEND_ACCESS_CODE_ON_DUPLICATE=true) pour un
// code historique sans suivi d'envoi (statut NULL) ou déjà confirmé (`sent`) : pas de
// clé d'idempotence, sinon Resend dédupliquerait le renvoi demandé. L'écriture de la
// preuve d'envoi est au mieux : l'e-mail est parti, un 5xx ferait en doubler un autre.
async function deliverManualResend(params: {
  existingCode: ExistingAccessCode;
  session: Stripe.Checkout.Session;
  event: Stripe.Event;
}) {
  const historical = params.existingCode.emailDeliveryStatus === null;
  const customerEmail = params.existingCode.parentEmail || getCustomerEmail(params.session);
  if (!customerEmail) {
    console.error("Stripe webhook duplicate resend missing customer email:", {
      sessionId: truncateSessionId(params.session.id),
      accessCodeId: params.existingCode.id,
    });
    return Response.json({ error: "Missing customer email" }, { status: 500 });
  }

  let resendEmailId: string;
  try {
    const emailResult = await sendAccessCodeEmail({
      to: customerEmail,
      customerEmail,
      accessCode: params.existingCode.code,
      siteUrl: getSiteUrl(),
      offerId: params.existingCode.offerId,
    });

    if (emailResult.error || !emailResult.data?.id) {
      console.error("access_code_email_failed", {
        stripeSessionId: truncateSessionId(params.session.id),
        accessCodeId: params.existingCode.id,
        offerId: params.existingCode.offerId,
        duplicate: true,
        historical,
        error: getSafeErrorLogDetails(emailResult.error ?? { name: "missing_email_id" }),
      });
      return Response.json(
        { error: "Access code email delivery failed", retryable: true },
        { status: 503 },
      );
    }

    resendEmailId = emailResult.data.id;
  } catch (error) {
    console.error("access_code_email_failed", {
      stripeSessionId: truncateSessionId(params.session.id),
      accessCodeId: params.existingCode.id,
      offerId: params.existingCode.offerId,
      duplicate: true,
      historical,
      error: getSafeErrorLogDetails(error),
    });
    return Response.json(
      { error: "Access code email delivery failed", retryable: true },
      { status: 503 },
    );
  }

  if (historical) {
    try {
      await markAccessCodeEmailSent({
        accessCodeId: params.existingCode.id,
        providerEmailId: resendEmailId,
      });
    } catch (persistError) {
      console.error("access_code_email_status_persist_failed", {
        stripeSessionId: truncateSessionId(params.session.id),
        accessCodeId: params.existingCode.id,
        offerId: params.existingCode.offerId,
        resendEmailId,
        targetStatus: "sent",
        duplicate: true,
        historical,
        error: getSafeErrorLogDetails(persistError),
      });
    }
  }

  logServerFunnelEvent("access_code_email_sent", {
    ...buildBaseLogParams(params.event, params.session, params.existingCode.offerId),
    accessCodeId: params.existingCode.id,
    resendEmailId,
    duplicate: true,
    historical,
  });

  return Response.json({
    received: true,
    accessCodeCreated: false,
    duplicate: true,
    emailSent: true,
  });
}

async function handleExistingAccessCode(params: {
  existingCode: ExistingAccessCode;
  session: Stripe.Checkout.Session;
  event: Stripe.Event;
}) {
  const { existingCode, session, event } = params;

  // Accès révoqué (remboursement, révocation manuelle) : jamais d'e-mail ni de reprise d'envoi.
  if (existingCode.status === "revoked") {
    console.info("Stripe webhook ignored, access code revoked:", {
      sessionId: truncateSessionId(session.id),
      accessCodeId: existingCode.id,
    });
    return Response.json({ received: true, ignored: true, reason: "access_revoked" });
  }

  // Statut `sent` (livraison prouvée) ou NULL (code historique/manuel, livraison inconnue) :
  // un rejeu n'envoie rien, sauf renvoi voulu par l'opérateur via le drapeau historique.
  if (existingCode.emailDeliveryStatus === "sent" || existingCode.emailDeliveryStatus === null) {
    if (!shouldResendDuplicateEmail()) {
      console.info(
        existingCode.emailDeliveryStatus === "sent"
          ? "Stripe webhook replay ignored, access code email already sent:"
          : "Stripe webhook replay ignored, historical access code email status unknown:",
        {
          sessionId: truncateSessionId(session.id),
          accessCodeId: existingCode.id,
          offerId: existingCode.offerId,
        },
      );
      return Response.json({ received: true, duplicate: true });
    }

    return deliverManualResend({ existingCode, session, event });
  }

  if (
    existingCode.emailDeliveryStatus === "pending" &&
    isPendingLeaseActive(existingCode.emailLastAttemptAt)
  ) {
    console.info("access_code_email_delivery_in_progress", {
      stripeSessionId: truncateSessionId(session.id),
      accessCodeId: existingCode.id,
      offerId: existingCode.offerId,
    });
    return Response.json(
      { error: "Access code email delivery in progress", retryable: true },
      { status: 503 },
    );
  }

  const claimed = await claimAccessCodeEmailDeliveryAttempt({
    accessCodeId: existingCode.id,
    currentStatus: existingCode.emailDeliveryStatus,
    previousAttemptAt: existingCode.emailLastAttemptAt,
  });

  if (!claimed) {
    const refreshed = await findAccessCodeByStripeSessionId(session.id);
    if (refreshed?.emailDeliveryStatus === "sent") {
      console.info("Stripe webhook replay ignored, access code email already sent:", {
        sessionId: truncateSessionId(session.id),
        accessCodeId: refreshed.id,
        offerId: refreshed.offerId,
      });
      return Response.json({ received: true, duplicate: true });
    }

    console.info("access_code_email_delivery_in_progress", {
      stripeSessionId: truncateSessionId(session.id),
      accessCodeId: existingCode.id,
      offerId: existingCode.offerId,
    });
    return Response.json(
      { error: "Access code email delivery in progress", retryable: true },
      { status: 503 },
    );
  }

  const customerEmail = existingCode.parentEmail || getCustomerEmail(session);
  if (!customerEmail) {
    await safelyMarkEmailFailed({
      accessCodeId: existingCode.id,
      stripeSessionId: session.id,
      offerId: existingCode.offerId,
    });
    console.error("Stripe webhook retry missing customer email:", {
      sessionId: truncateSessionId(session.id),
      accessCodeId: existingCode.id,
    });
    return Response.json({ error: "Missing customer email" }, { status: 500 });
  }

  return deliverTrackedAccessCodeEmail({
    customerEmail,
    accessCode: existingCode.code,
    accessCodeId: existingCode.id,
    offerId: existingCode.offerId,
    stripeSessionId: session.id,
    baseLogParams: buildBaseLogParams(event, session, existingCode.offerId),
    isFirstCreation: false,
    createdAt: existingCode.createdAt,
  });
}

async function handleStageCheckoutSession(params: {
  event: Stripe.Event;
  session: Stripe.Checkout.Session;
  customerEmail: string;
}) {
  const { event, session, customerEmail } = params;
  const studentFirstName = getCheckoutCustomFieldValue(
    session,
    /pr[eé]nom|eleve|élève|student/i,
  );
  const paymentIntentId = getPaymentIntentId(session);
  const baseLogParams = buildBaseLogParams(event, session, STAGE_OFFER_ID);

  const recorded = await recordTeacherOrder({
    offerId: STAGE_OFFER_ID,
    stripeSessionId: session.id,
    stripePaymentIntentId: paymentIntentId,
    customerEmail,
    customFieldValue: studentFirstName,
    amountTotal: session.amount_total,
    currency: session.currency,
  });

  if (recorded.order?.status === "refunded") {
    console.info("Stripe webhook ignored, stage order refunded:", {
      sessionId: truncateSessionId(session.id),
      orderId: recorded.order.id,
    });
    return Response.json({ received: true, ignored: true, reason: "order_refunded" });
  }

  const order: TeacherOrderRecord | null = recorded.order;
  if (!recorded.alreadyExisted) {
    logServerFunnelEvent("purchase", {
      ...baseLogParams,
      paymentStatus: session.payment_status,
    });
    await sendServerPurchaseToGa4({
      event: {
        livemode: Boolean(event.livemode && session.livemode),
        created: event.created,
      },
      session,
      offerId: STAGE_OFFER_ID,
    });
  }

  // (a) Code d'accès au Pack Terminale inclus, sauf si l'e-mail a déjà un accès Terminale actif.
  let accessCodeCreated = false;
  let accessCodeEmailSent = false;
  let hasExistingTerminaleAccess = false;
  let accessCodeFailureResponse: Response | null = null;

  const existingStageCode = await findAccessCodeByStripeSessionId(session.id);
  if (existingStageCode) {
    if (existingStageCode.status === "revoked") {
      console.info("Stripe webhook ignored, stage access code revoked:", {
        sessionId: truncateSessionId(session.id),
        accessCodeId: existingStageCode.id,
      });
      return Response.json({ received: true, ignored: true, reason: "access_revoked" });
    }
    if (
      existingStageCode.emailDeliveryStatus === "pending" ||
      existingStageCode.emailDeliveryStatus === "failed"
    ) {
      const retryResponse = await handleExistingAccessCode({
        existingCode: existingStageCode,
        session,
        event,
      });
      if (retryResponse.status !== 200) {
        accessCodeFailureResponse = retryResponse;
      } else {
        accessCodeEmailSent = true;
      }
    }
  } else {
    hasExistingTerminaleAccess = await hasActiveAccessCodeForEmailAndOffer({
      parentEmail: customerEmail,
      offerId: PACK_REVISION_EXPRESS_OFFER_ID,
      excludeStripeSessionId: session.id,
    });

    if (!hasExistingTerminaleAccess) {
      const createdCode = await createAccessCodeForEmail({
        parentEmail: customerEmail,
        source: "stripe",
        offerId: PACK_REVISION_EXPRESS_OFFER_ID,
        stripeSessionId: session.id,
        stripePaymentIntentId: paymentIntentId,
        amountTotal: session.amount_total,
        currency: session.currency,
        emailDeliveryStatus: "pending",
      });

      if (createdCode.alreadyExisted) {
        if (createdCode.status === "revoked") {
          return Response.json({ received: true, ignored: true, reason: "access_revoked" });
        }
        if (
          createdCode.emailDeliveryStatus === "pending" ||
          createdCode.emailDeliveryStatus === "failed"
        ) {
          const retryResponse = await handleExistingAccessCode({
            existingCode: createdCode,
            session,
            event,
          });
          if (retryResponse.status !== 200) {
            accessCodeFailureResponse = retryResponse;
          } else {
            accessCodeEmailSent = true;
          }
        }
      } else {
        accessCodeCreated = true;
        const terminaleLogParams = buildBaseLogParams(
          event,
          session,
          PACK_REVISION_EXPRESS_OFFER_ID,
        );
        logServerFunnelEvent("access_code_created", {
          ...terminaleLogParams,
          accessCodeId: createdCode.id,
          viaOffer: STAGE_OFFER_ID,
        });
        const deliverResponse = await deliverTrackedAccessCodeEmail({
          customerEmail: createdCode.parentEmail || customerEmail,
          accessCode: createdCode.code,
          accessCodeId: createdCode.id,
          offerId: PACK_REVISION_EXPRESS_OFFER_ID,
          stripeSessionId: session.id,
          baseLogParams: terminaleLogParams,
          isFirstCreation: true,
          createdAt: createdCode.createdAt,
        });
        if (deliverResponse.status !== 200) {
          accessCodeFailureResponse = deliverResponse;
        } else {
          accessCodeEmailSent = true;
        }
      }
    }
  }

  const isLateStageRegistration = areStageRegistrationsClosed();

  // (b) E-mail de confirmation du stage à l'acheteur.
  let stageConfirmationSent = false;
  let stageConfirmFailed = false;
  if (!order?.confirmationEmailSentAt) {
    try {
      const emailResult = await sendStageConfirmationEmail({
        to: customerEmail,
        hasExistingTerminaleAccess,
        meetLinksSentImmediately: isLateStageRegistration,
        idempotencyKey: buildTeacherEmailIdempotencyKey("stage-confirm", session.id),
      });
      if (emailResult.error || !emailResult.data?.id) {
        stageConfirmFailed = true;
        console.error("stage_confirmation_email_failed", {
          stripeSessionId: truncateSessionId(session.id),
          offerId: STAGE_OFFER_ID,
          error: getSafeErrorLogDetails(emailResult.error ?? { name: "missing_email_id" }),
        });
        await alertEmailFailure({
          stripeSessionId: session.id,
          offerId: STAGE_OFFER_ID,
          customerEmail,
          detail: "Resend a refusé l'envoi de l'e-mail de confirmation du stage ; Stripe réessaiera.",
        });
      } else {
        stageConfirmationSent = true;
        if (order) {
          try {
            await markTeacherOrderConfirmationSent({
              orderId: order.id,
              providerEmailId: emailResult.data.id,
            });
          } catch (persistError) {
            console.error("stage_confirmation_email_status_persist_failed", {
              stripeSessionId: truncateSessionId(session.id),
              orderId: order.id,
              error: getSafeErrorLogDetails(persistError),
            });
          }
        }
        logServerFunnelEvent("stage_confirmation_email_sent", {
          ...baseLogParams,
          resendEmailId: emailResult.data.id,
        });
      }
    } catch (error) {
      stageConfirmFailed = true;
      console.error("stage_confirmation_email_failed", {
        stripeSessionId: truncateSessionId(session.id),
        offerId: STAGE_OFFER_ID,
        error: getSafeErrorLogDetails(error),
      });
      await alertEmailFailure({
        stripeSessionId: session.id,
        offerId: STAGE_OFFER_ID,
        customerEmail,
        detail: "Erreur réseau ou exception pendant l'envoi de la confirmation du stage ; Stripe réessaiera.",
      });
    }
  }

  // (b-bis) Inscription tardive (à partir de l'échéance du stage) : envoi immédiat
  // des liens de visio avec la même garde d'idempotence que le cron de clôture.
  let stageMeetLinksSent = false;
  let stageMeetLinksFailed = false;
  if (isLateStageRegistration && !order?.meetLinksSentAt) {
    try {
      const meetEmailResult = await sendStageMeetLinksEmail({
        to: customerEmail,
        studentFirstName,
        siteUrl: getSiteUrl(),
        idempotencyKey: buildStageMeetEmailIdempotencyKey(session.id),
      });
      if (!meetEmailResult.error && meetEmailResult.data?.id) {
        stageMeetLinksSent = true;
        if (order) {
          try {
            await markTeacherOrderMeetLinksSent({ orderId: order.id });
          } catch (persistError) {
            console.error("stage_meet_links_email_status_persist_failed", {
              stripeSessionId: truncateSessionId(session.id),
              orderId: order.id,
              error: getSafeErrorLogDetails(persistError),
            });
          }
        }
        logServerFunnelEvent("stage_meet_links_email_sent", {
          ...baseLogParams,
          resendEmailId: meetEmailResult.data.id,
        });
      } else if (isResendIdempotencyConflict(meetEmailResult.error)) {
        // Conflit d'idempotence (409 / clé déjà utilisée) : l'e-mail est déjà parti.
        if (order) {
          try {
            await markTeacherOrderMeetLinksSent({ orderId: order.id });
          } catch (persistError) {
            console.error("stage_meet_links_email_status_persist_failed", {
              stripeSessionId: truncateSessionId(session.id),
              orderId: order.id,
              error: getSafeErrorLogDetails(persistError),
            });
          }
        }
        logServerFunnelEvent("stage_meet_links_email_already_sent", baseLogParams);
      } else {
        stageMeetLinksFailed = true;
        console.error("stage_meet_links_email_failed", {
          stripeSessionId: truncateSessionId(session.id),
          offerId: STAGE_OFFER_ID,
          error: getSafeErrorLogDetails(meetEmailResult.error ?? { name: "missing_email_id" }),
        });
        await alertEmailFailure({
          stripeSessionId: session.id,
          offerId: STAGE_OFFER_ID,
          customerEmail,
          detail:
            "Resend a refusé l'envoi immédiat des liens de visio (inscription tardive) ; Stripe réessaiera.",
        });
      }
    } catch (error) {
      if (isResendIdempotencyConflict(error)) {
        if (order) {
          try {
            await markTeacherOrderMeetLinksSent({ orderId: order.id });
          } catch (persistError) {
            console.error("stage_meet_links_email_status_persist_failed", {
              stripeSessionId: truncateSessionId(session.id),
              orderId: order.id,
              error: getSafeErrorLogDetails(persistError),
            });
          }
        }
        logServerFunnelEvent("stage_meet_links_email_already_sent", baseLogParams);
      } else {
        stageMeetLinksFailed = true;
        console.error("stage_meet_links_email_failed", {
          stripeSessionId: truncateSessionId(session.id),
          offerId: STAGE_OFFER_ID,
          error: getSafeErrorLogDetails(error),
        });
        await alertEmailFailure({
          stripeSessionId: session.id,
          offerId: STAGE_OFFER_ID,
          customerEmail,
          detail:
            "Erreur réseau ou exception pendant l'envoi immédiat des liens de visio (inscription tardive) ; Stripe réessaiera.",
        });
      }
    }
  }

  // (c) Alerte interne à contact@sprintmaths.com.
  if (!order?.internalAlertSentAt) {
    const paidCount = recorded.tableAvailable
      ? await countPaidTeacherOrders(STAGE_OFFER_ID)
      : null;
    const alerted = await alertStageRegistration({
      stripeSessionId: session.id,
      studentFirstName,
      customerEmail,
      paidCount,
      hasExistingTerminaleAccess,
      timestamp: getEventTimestamp(event),
    });
    if (alerted && order) {
      try {
        await markTeacherOrderInternalAlertSent({ orderId: order.id });
      } catch (persistError) {
        console.error("stage_internal_alert_status_persist_failed", {
          stripeSessionId: truncateSessionId(session.id),
          orderId: order.id,
          error: getSafeErrorLogDetails(persistError),
        });
      }
    }
  }

  if (stageConfirmFailed) {
    return Response.json(
      { error: "Stage confirmation email delivery failed", retryable: true },
      { status: 503 },
    );
  }
  if (stageMeetLinksFailed) {
    return Response.json(
      { error: "Stage meet links email delivery failed", retryable: true },
      { status: 503 },
    );
  }
  if (accessCodeFailureResponse) {
    return accessCodeFailureResponse;
  }

  return Response.json({
    received: true,
    offerId: STAGE_OFFER_ID,
    accessCodeCreated,
    accessCodeSkippedExisting: hasExistingTerminaleAccess,
    accessCodeEmailSent,
    stageConfirmationSent,
    stageMeetLinksSent,
    duplicate: Boolean(
      recorded.alreadyExisted &&
        !accessCodeCreated &&
        !accessCodeEmailSent &&
        !stageConfirmationSent &&
        !stageMeetLinksSent,
    ),
  });
}

async function handleCopieCheckoutSession(params: {
  event: Stripe.Event;
  session: Stripe.Checkout.Session;
  customerEmail: string;
}) {
  const { event, session, customerEmail } = params;
  const declaredClass = getCheckoutCustomFieldValue(
    session,
    /classe|niveau|premi[eè]re|terminale/i,
  );
  const paymentIntentId = getPaymentIntentId(session);
  const baseLogParams = buildBaseLogParams(event, session, COPIE_OFFER_ID);

  const recorded = await recordTeacherOrder({
    offerId: COPIE_OFFER_ID,
    stripeSessionId: session.id,
    stripePaymentIntentId: paymentIntentId,
    customerEmail,
    customFieldValue: declaredClass,
    amountTotal: session.amount_total,
    currency: session.currency,
  });

  if (recorded.order?.status === "refunded") {
    console.info("Stripe webhook ignored, copie order refunded:", {
      sessionId: truncateSessionId(session.id),
      orderId: recorded.order.id,
    });
    return Response.json({ received: true, ignored: true, reason: "order_refunded" });
  }

  const order: TeacherOrderRecord | null = recorded.order;
  if (!recorded.alreadyExisted) {
    logServerFunnelEvent("purchase", {
      ...baseLogParams,
      paymentStatus: session.payment_status,
    });
    await sendServerPurchaseToGa4({
      event: {
        livemode: Boolean(event.livemode && session.livemode),
        created: event.created,
      },
      session,
      offerId: COPIE_OFFER_ID,
    });
  }

  // (a) Aucun code d'accès créé pour une copie corrigée.
  // (b) E-mail à l'acheteur avec Reply-To: contact@sprintmaths.com.
  let copieConfirmationSent = false;
  let copieConfirmFailed = false;
  if (!order?.confirmationEmailSentAt) {
    try {
      const emailResult = await sendCopieConfirmationEmail({
        to: customerEmail,
        idempotencyKey: buildTeacherEmailIdempotencyKey("copie-confirm", session.id),
      });
      if (emailResult.error || !emailResult.data?.id) {
        copieConfirmFailed = true;
        console.error("copie_confirmation_email_failed", {
          stripeSessionId: truncateSessionId(session.id),
          offerId: COPIE_OFFER_ID,
          error: getSafeErrorLogDetails(emailResult.error ?? { name: "missing_email_id" }),
        });
        await alertEmailFailure({
          stripeSessionId: session.id,
          offerId: COPIE_OFFER_ID,
          customerEmail,
          detail: "Resend a refusé l'envoi de l'e-mail de confirmation de la copie ; Stripe réessaiera.",
        });
      } else {
        copieConfirmationSent = true;
        if (order) {
          try {
            await markTeacherOrderConfirmationSent({
              orderId: order.id,
              providerEmailId: emailResult.data.id,
            });
          } catch (persistError) {
            console.error("copie_confirmation_email_status_persist_failed", {
              stripeSessionId: truncateSessionId(session.id),
              orderId: order.id,
              error: getSafeErrorLogDetails(persistError),
            });
          }
        }
        logServerFunnelEvent("copie_confirmation_email_sent", {
          ...baseLogParams,
          resendEmailId: emailResult.data.id,
        });
      }
    } catch (error) {
      copieConfirmFailed = true;
      console.error("copie_confirmation_email_failed", {
        stripeSessionId: truncateSessionId(session.id),
        offerId: COPIE_OFFER_ID,
        error: getSafeErrorLogDetails(error),
      });
      await alertEmailFailure({
        stripeSessionId: session.id,
        offerId: COPIE_OFFER_ID,
        customerEmail,
        detail: "Erreur réseau ou exception pendant l'envoi de la confirmation de la copie ; Stripe réessaiera.",
      });
    }
  }

  // (c) Alerte interne « Nouvelle copie à corriger ».
  if (!order?.internalAlertSentAt) {
    const alerted = await alertCopieOrder({
      stripeSessionId: session.id,
      declaredClass,
      customerEmail,
      timestamp: getEventTimestamp(event),
    });
    if (alerted && order) {
      try {
        await markTeacherOrderInternalAlertSent({ orderId: order.id });
      } catch (persistError) {
        console.error("copie_internal_alert_status_persist_failed", {
          stripeSessionId: truncateSessionId(session.id),
          orderId: order.id,
          error: getSafeErrorLogDetails(persistError),
        });
      }
    }
  }

  if (copieConfirmFailed) {
    return Response.json(
      { error: "Copie confirmation email delivery failed", retryable: true },
      { status: 503 },
    );
  }

  return Response.json({
    received: true,
    offerId: COPIE_OFFER_ID,
    accessCodeCreated: false,
    copieConfirmationSent,
    duplicate: Boolean(recorded.alreadyExisted && !copieConfirmationSent),
  });
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Missing Stripe signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  let webhookSecret: string;

  try {
    webhookSecret = getWebhookSecret();
  } catch (error) {
    console.error("Stripe webhook configuration error:", getSafeErrorLogDetails(error));
    return Response.json({ error: "Stripe webhook configuration error" }, { status: 500 });
  }

  try {
    const rawBody = await request.text();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", getSafeErrorLogDetails(error));
    return Response.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }

  if (REFUND_EVENT_TYPES.has(event.type)) {
    try {
      const outcome = await processRefundEvent(event);
      if (outcome.kind === "revoked") {
        console.info("access_revoked_after_refund", {
          eventType: event.type,
          alreadyRevoked: outcome.alreadyRevoked,
          beforeCodeCreation: outcome.beforeCodeCreation,
        });
        return Response.json({ received: true, revoked: true, duplicate: outcome.alreadyRevoked });
      }
      if (outcome.kind === "copie_refunded") {
        console.info("copie_refunded", {
          eventType: event.type,
          duplicate: outcome.duplicate,
        });
        return Response.json({
          received: true,
          refunded: true,
          offerId: COPIE_OFFER_ID,
          revoked: false,
          duplicate: outcome.duplicate,
        });
      }
      if (outcome.kind === "stage_refunded_no_code") {
        console.info("stage_refunded_without_access_code", {
          eventType: event.type,
          duplicate: outcome.duplicate,
        });
        return Response.json({
          received: true,
          refunded: true,
          offerId: STAGE_OFFER_ID,
          revoked: false,
          duplicate: outcome.duplicate,
        });
      }
      console.info("refund_event_ignored", { eventType: event.type, reason: outcome.reason });
      return Response.json({ received: true, ignored: true, reason: outcome.reason });
    } catch (error) {
      // 5xx : Stripe réessaiera (sinon un remboursement pourrait laisser l'accès ouvert).
      console.error("Stripe webhook refund error:", getSafeErrorLogDetails(error));
      return Response.json({ error: "Stripe webhook internal error" }, { status: 500 });
    }
  }

  if (!HANDLED_EVENTS.has(event.type)) {
    return Response.json({ received: true, ignored: true });
  }

  // Renseigné dès qu'un paiement réel est identifié : sert l'alerte du bloc catch.
  let paidContext: { sessionId: string; offerId: AnyOfferId | null } | null = null;

  try {
    const eventSession = event.data.object as Stripe.Checkout.Session;

    if (!eventSession || typeof eventSession.id !== "string" || !eventSession.id.trim()) {
      return Response.json({ received: true, ignored: true, reason: "invalid_payment" });
    }

    if (eventSession.payment_status !== "paid") {
      console.info("Stripe checkout session ignored because payment is not paid:", {
        eventType: event.type,
        sessionId: truncateSessionId(eventSession.id),
        paymentStatus: eventSession.payment_status,
      });
      return Response.json({ received: true, ignored: true });
    }

    paidContext = { sessionId: eventSession.id, offerId: null };

    const existingTeacherOrder = await findTeacherOrderByStripeSessionId(eventSession.id);
    if (existingTeacherOrder.order) {
      if (existingTeacherOrder.order.status === "refunded") {
        console.info("Stripe webhook ignored, teacher order refunded:", {
          sessionId: truncateSessionId(eventSession.id),
          orderId: existingTeacherOrder.order.id,
          offerId: existingTeacherOrder.order.offerId,
        });
        return Response.json({ received: true, ignored: true, reason: "order_refunded" });
      }
      const stageNeedsMeetLinks =
        existingTeacherOrder.order.offerId === STAGE_OFFER_ID &&
        areStageRegistrationsClosed() &&
        !existingTeacherOrder.order.meetLinksSentAt;
      if (
        existingTeacherOrder.order.confirmationEmailSentAt &&
        existingTeacherOrder.order.internalAlertSentAt &&
        !stageNeedsMeetLinks
      ) {
        if (existingTeacherOrder.order.offerId === STAGE_OFFER_ID) {
          const stageCode = await findAccessCodeByStripeSessionId(eventSession.id);
          if (
            stageCode &&
            stageCode.status !== "revoked" &&
            (stageCode.emailDeliveryStatus === "pending" ||
              stageCode.emailDeliveryStatus === "failed")
          ) {
            return handleExistingAccessCode({
              existingCode: stageCode,
              session: eventSession,
              event,
            });
          }
        }
        console.info("Stripe webhook replay ignored, teacher order already processed:", {
          sessionId: truncateSessionId(eventSession.id),
          orderId: existingTeacherOrder.order.id,
          offerId: existingTeacherOrder.order.offerId,
        });
        return Response.json({ received: true, duplicate: true });
      }
    } else {
      const existingCode = await findAccessCodeByStripeSessionId(eventSession.id);
      if (existingCode) {
        return handleExistingAccessCode({
          existingCode,
          session: eventSession,
          event,
        });
      }
    }

    // Preuve serveur autoritaire : récupérer la session et ses lignes via l'API Stripe.
    const verifiedSession = await stripe.checkout.sessions.retrieve(eventSession.id, {
      expand: ["line_items"],
    });
    if (verifiedSession.id !== eventSession.id) {
      console.error("stripe_webhook_session_id_mismatch", {
        eventSessionId: truncateSessionId(eventSession.id),
        retrievedSessionId: truncateSessionId(verifiedSession.id),
      });
      return Response.json({ error: "Stripe session mismatch" }, { status: 500 });
    }

    const offerMode = getStripeOfferMode(process.env);
    const resolvedOffer = resolveWebhookOfferFromStripeSession(
      verifiedSession,
      offerMode,
      process.env,
    );
    if (!resolvedOffer.ok) {
      const diagnostic = getSafeOfferDiagnostic(
        verifiedSession,
        resolvedOffer.reason,
        offerMode.mode,
      );
      if (resolvedOffer.reason === "offer_mismatch") {
        console.error("stripe_webhook_offer_mismatch", diagnostic);
        await alertPurchaseIssue({
          kind: "access_code_not_created",
          stripeSessionId: verifiedSession.id,
          offerId: null,
          customerEmail: getCustomerEmail(verifiedSession),
          detail: "Prix, produit ou lien de paiement désignent des offres différentes (offer_mismatch).",
        });
        return Response.json(
          { error: "Stripe offer mismatch", reason: resolvedOffer.reason },
          { status: 500 },
        );
      }

      if (resolvedOffer.reason === "unrecognized_offer") {
        console.error("stripe_webhook_unrecognized_offer", diagnostic);
        // Paiement réel (live, payé) d'un article inconnu : aucun accès n'est créé, l'équipe doit le savoir.
        if (verifiedSession.livemode && verifiedSession.payment_status === "paid") {
          await alertPurchaseIssue({
            kind: "access_code_not_created",
            stripeSessionId: verifiedSession.id,
            offerId: null,
            customerEmail: getCustomerEmail(verifiedSession),
            detail: "Ni le prix ni le produit ne correspondent à une offre SprintMaths connue.",
          });
        }
      } else if (resolvedOffer.reason === "wrong_mode") {
        console.warn("stripe_webhook_wrong_mode", diagnostic);
      } else if (resolvedOffer.reason === "invalid_line_items") {
        console.error("stripe_webhook_invalid_line_items", diagnostic);
      } else {
        console.info("stripe_webhook_invalid_payment", diagnostic);
      }

      return Response.json({
        received: true,
        ignored: true,
        reason: resolvedOffer.reason,
      });
    }

    paidContext = { sessionId: eventSession.id, offerId: resolvedOffer.offerId };

    if (resolvedOffer.kind === "pack" && resolvedOffer.viaUnknownPaymentLink) {
      console.warn("stripe_webhook_unknown_payment_link", {
        offerId: resolvedOffer.offerId,
        paymentLinkId: resolvedOffer.paymentLinkId,
        priceId: resolvedOffer.priceId,
        productId: resolvedOffer.productId,
      });
    }

    const customerEmail = getCustomerEmail(verifiedSession);
    if (!customerEmail) {
      console.error("Stripe checkout session missing customer email:", {
        sessionId: truncateSessionId(verifiedSession.id),
        offerId: resolvedOffer.offerId,
      });
      await alertPurchaseIssue({
        kind: "access_code_not_created",
        stripeSessionId: verifiedSession.id,
        offerId: resolvedOffer.offerId,
        detail: "Aucune adresse e-mail dans la session Stripe.",
      });
      return Response.json({ error: "Missing customer email" }, { status: 500 });
    }

    if (resolvedOffer.kind === "teacher") {
      if (resolvedOffer.offerId === STAGE_OFFER_ID) {
        return handleStageCheckoutSession({
          event,
          session: verifiedSession,
          customerEmail,
        });
      }
      return handleCopieCheckoutSession({
        event,
        session: verifiedSession,
        customerEmail,
      });
    }

    const paymentIntentId = getPaymentIntentId(verifiedSession);
    const baseLogParams = buildBaseLogParams(event, verifiedSession, resolvedOffer.offerId);

    const createdCode = await createAccessCodeForEmail({
      parentEmail: customerEmail,
      source: "stripe",
      offerId: resolvedOffer.offerId,
      stripeSessionId: verifiedSession.id,
      stripePaymentIntentId: paymentIntentId,
      amountTotal: verifiedSession.amount_total,
      currency: verifiedSession.currency,
      emailDeliveryStatus: "pending",
    });

    if (createdCode.alreadyExisted) {
      return handleExistingAccessCode({
        existingCode: createdCode,
        session: verifiedSession,
        event,
      });
    }

    if (resolvedOffer.viaUnknownPaymentLink) {
      await alertPurchaseIssue({
        kind: "unknown_payment_link",
        stripeSessionId: verifiedSession.id,
        offerId: resolvedOffer.offerId,
        detail: `Lien ${resolvedOffer.paymentLinkId ?? "inconnu"} absent de src/lib/serverOffers.ts ; accès créé grâce au prix/produit. Ajoutez ce lien au catalogue.`,
      });
    }

    logServerFunnelEvent("purchase", {
      ...baseLogParams,
      paymentStatus: verifiedSession.payment_status,
    });
    logServerFunnelEvent("access_code_created", {
      ...baseLogParams,
      accessCodeId: createdCode.id,
    });
    // First processing only; never throws, bounded delay, inert without the GA4 secret.
    await sendServerPurchaseToGa4({
      event: {
        livemode: Boolean(event.livemode && verifiedSession.livemode),
        created: event.created,
      },
      session: verifiedSession,
      offerId: resolvedOffer.offerId,
    });

    return deliverTrackedAccessCodeEmail({
      customerEmail: createdCode.parentEmail || customerEmail,
      accessCode: createdCode.code,
      accessCodeId: createdCode.id,
      offerId: createdCode.offerId ?? resolvedOffer.offerId,
      stripeSessionId: verifiedSession.id,
      baseLogParams,
      isFirstCreation: true,
      createdAt: createdCode.createdAt,
    });
  } catch (error) {
    console.error("Stripe webhook checkout.session error:", getSafeErrorLogDetails(error));
    if (paidContext) {
      await alertPurchaseIssue({
        kind: "access_code_not_created",
        stripeSessionId: paidContext.sessionId,
        offerId: paidContext.offerId,
        detail: "Erreur interne du webhook pendant le traitement ; Stripe réessaiera automatiquement.",
      });
    }
    return Response.json({ error: "Stripe webhook internal error" }, { status: 500 });
  }
}
