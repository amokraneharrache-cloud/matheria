import type Stripe from "stripe";
import {
  claimAccessCodeEmailDeliveryAttempt,
  createAccessCodeForEmail,
  findAccessCodeByStripeSessionId,
  markAccessCodeEmailFailed,
  markAccessCodeEmailSent,
  type ExistingAccessCode,
} from "@/lib/accessCodes";
import {
  buildAccessCodeEmailIdempotencyKey,
  sendAccessCodeEmail,
} from "@/lib/email/resend";
import { sendServerPurchaseToGa4 } from "@/lib/ga4MeasurementProtocol";
import { alertPurchaseIssue } from "@/lib/opsAlerts";
import { getCustomerEmail, truncateSessionId } from "@/lib/stripeSession";
import { PACK_REVISION_EXPRESS_OFFER_ID } from "@/lib/offers";
import { processRefundEvent, REFUND_EVENT_TYPES } from "@/lib/refunds";
import type { OfferId } from "@/lib/serverOffers";
import { stripe } from "@/lib/stripe";
import {
  getStripeOfferMode,
  resolveOfferFromStripeSession,
  type StripeOfferResult,
} from "@/lib/stripeOffers";

export const runtime = "nodejs";

const HANDLED_EVENTS = new Set<Stripe.Event.Type>([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

// Durée pendant laquelle une tentative `pending` est considérée comme en cours
// (supérieure au timeout webhook Stripe de 30 s, inférieure aux délais de retry Stripe).
const EMAIL_PENDING_LEASE_MS = 60 * 1000;

// Resend conserve les clés d'idempotence 24 h. Chaque tranche de 24 h depuis la
// création du code utilise sa propre clé (voir buildAccessCodeEmailIdempotencyKey) :
// une reprise tardive n'est jamais bloquée, au pire elle double un e-mail déjà
// parti dont la confirmation n'avait pas pu être écrite (même code, sans danger).
const RESEND_IDEMPOTENCY_WINDOW_MS = 24 * 60 * 60 * 1000;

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

function getIdempotencyWindowIndex(createdAt: string | null) {
  if (!createdAt) {
    return 0;
  }

  const createdAtMs = Date.parse(createdAt);
  if (!Number.isFinite(createdAtMs)) {
    return 0;
  }

  return Math.max(0, Math.floor((Date.now() - createdAtMs) / RESEND_IDEMPOTENCY_WINDOW_MS));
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
  reason: Extract<StripeOfferResult, { ok: false }>["reason"],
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
  offerId: OfferId | null,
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
  offerId: OfferId | null;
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
    getIdempotencyWindowIndex(params.createdAt),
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
  let paidContext: { sessionId: string; offerId: OfferId | null } | null = null;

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

    const existingCode = await findAccessCodeByStripeSessionId(eventSession.id);
    if (existingCode) {
      return handleExistingAccessCode({
        existingCode,
        session: eventSession,
        event,
      });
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
    const resolvedOffer = resolveOfferFromStripeSession(verifiedSession, offerMode, {
      allowUnknownPaymentLink: true,
    });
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

    if (resolvedOffer.viaUnknownPaymentLink) {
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
