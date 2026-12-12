import type Stripe from "stripe";
import {
  createAccessCodeForEmail,
  findAccessCodeByStripeSessionId,
} from "@/lib/accessCodes";
import { sendAccessCodeEmail } from "@/lib/email/resend";
import { sendServerPurchaseToGa4 } from "@/lib/ga4MeasurementProtocol";
import { PACK_REVISION_EXPRESS_OFFER_ID } from "@/lib/offers";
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

function getCustomerEmail(session: Stripe.Checkout.Session) {
  const stripeEmail = session.customer_details?.email || session.customer_email;
  if (stripeEmail) {
    return stripeEmail;
  }

  if (process.env.NODE_ENV !== "production") {
    return process.env.SPRINTMATHS_TEST_CUSTOMER_EMAIL || null;
  }

  return null;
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
    sessionId: session.id,
    reason,
    expectedMode,
    livemode: session.livemode,
    paymentLinkId,
    priceId: firstPrice?.id ?? null,
    productId,
  };
}

function getSafeErrorLogDetails(error: unknown) {
  if (!(error instanceof Error)) {
    return { message: "Unknown error" };
  }

  const details: {
    name: string;
    message: string;
    type?: string;
    statusCode?: number;
    code?: string;
  } = {
    name: error.name,
    message: error.message,
  };
  const maybeError = error as Error & {
    type?: unknown;
    statusCode?: unknown;
    code?: unknown;
  };

  if (typeof maybeError.type === "string") {
    details.type = maybeError.type;
  }

  if (typeof maybeError.statusCode === "number") {
    details.statusCode = maybeError.statusCode;
  }

  if (typeof maybeError.code === "string") {
    details.code = maybeError.code;
  }

  return details;
}

async function deliverAccessCodeEmail(params: {
  customerEmail: string;
  accessCode: string;
  accessCodeId: string;
  offerId: OfferId | null;
  stripeSessionId: string;
  baseLogParams: Record<string, unknown>;
  duplicate: boolean;
}) {
  try {
    const emailResult = await sendAccessCodeEmail({
      to: params.customerEmail,
      customerEmail: params.customerEmail,
      accessCode: params.accessCode,
      siteUrl: getSiteUrl(),
      offerId: params.offerId,
    });

    if (emailResult.error) {
      console.error("access_code_email_failed", {
        stripeSessionId: params.stripeSessionId,
        accessCodeId: params.accessCodeId,
        offerId: params.offerId,
        error: getSafeErrorLogDetails(emailResult.error),
      });
      return false;
    }

    logServerFunnelEvent("access_code_email_sent", {
      ...params.baseLogParams,
      accessCodeId: params.accessCodeId,
      resendEmailId: emailResult.data.id,
      duplicate: params.duplicate,
    });
    return true;
  } catch (error) {
    console.error("access_code_email_failed", {
      stripeSessionId: params.stripeSessionId,
      accessCodeId: params.accessCodeId,
      offerId: params.offerId,
      error: getSafeErrorLogDetails(error),
    });
    return false;
  }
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

  if (!HANDLED_EVENTS.has(event.type)) {
    return Response.json({ received: true, ignored: true });
  }

  try {
    const eventSession = event.data.object as Stripe.Checkout.Session;

    if (!eventSession || typeof eventSession.id !== "string" || !eventSession.id.trim()) {
      return Response.json({ received: true, ignored: true, reason: "invalid_payment" });
    }

    if (eventSession.payment_status !== "paid") {
      console.info("Stripe checkout session ignored because payment is not paid:", {
        eventType: event.type,
        sessionId: eventSession.id,
        paymentStatus: eventSession.payment_status,
      });
      return Response.json({ received: true, ignored: true });
    }

    const existingCode = await findAccessCodeByStripeSessionId(eventSession.id);
    if (existingCode) {
      if (!shouldResendDuplicateEmail()) {
        console.info("Stripe webhook replay ignored, access code already exists:", {
          sessionId: eventSession.id,
          accessCodeId: existingCode.id,
          offerId: existingCode.offerId,
        });
        return Response.json({ received: true, duplicate: true });
      }

      const duplicateCustomerEmail =
        existingCode.parentEmail || getCustomerEmail(eventSession);
      if (!duplicateCustomerEmail) {
        console.error("Stripe webhook duplicate resend missing customer email:", {
          sessionId: eventSession.id,
          accessCodeId: existingCode.id,
        });
        return Response.json({ error: "Missing customer email" }, { status: 500 });
      }

      const emailSent = await deliverAccessCodeEmail({
        customerEmail: duplicateCustomerEmail,
        accessCode: existingCode.code,
        accessCodeId: existingCode.id,
        offerId: existingCode.offerId,
        stripeSessionId: eventSession.id,
        baseLogParams: {
          product: existingCode.offerId ?? PACK_REVISION_EXPRESS_OFFER_ID,
          stripeSessionId: eventSession.id,
          paymentIntentId: getPaymentIntentId(eventSession),
          amountTotal: eventSession.amount_total,
          currency: eventSession.currency,
          timestamp: getEventTimestamp(event),
        },
        duplicate: true,
      });

      return Response.json({
        received: true,
        accessCodeCreated: false,
        duplicate: true,
        emailSent,
      });
    }

    // Preuve serveur autoritaire : récupérer la session et ses lignes via l'API Stripe.
    const verifiedSession = await stripe.checkout.sessions.retrieve(eventSession.id, {
      expand: ["line_items"],
    });
    if (verifiedSession.id !== eventSession.id) {
      console.error("stripe_webhook_session_id_mismatch", {
        eventSessionId: eventSession.id,
        retrievedSessionId: verifiedSession.id,
      });
      return Response.json({ error: "Stripe session mismatch" }, { status: 500 });
    }

    const offerMode = getStripeOfferMode(process.env);
    const resolvedOffer = resolveOfferFromStripeSession(verifiedSession, offerMode);
    if (!resolvedOffer.ok) {
      const diagnostic = getSafeOfferDiagnostic(
        verifiedSession,
        resolvedOffer.reason,
        offerMode.mode,
      );
      if (resolvedOffer.reason === "offer_mismatch") {
        console.error("stripe_webhook_offer_mismatch", diagnostic);
        return Response.json(
          { error: "Stripe offer mismatch", reason: resolvedOffer.reason },
          { status: 500 },
        );
      }

      if (resolvedOffer.reason === "unrecognized_offer") {
        console.error("stripe_webhook_unrecognized_offer", diagnostic);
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

    const customerEmail = getCustomerEmail(verifiedSession);
    if (!customerEmail) {
      console.error("Stripe checkout session missing customer email:", {
        sessionId: verifiedSession.id,
        offerId: resolvedOffer.offerId,
      });
      return Response.json({ error: "Missing customer email" }, { status: 500 });
    }

    const paymentIntentId = getPaymentIntentId(verifiedSession);
    const baseLogParams = {
      product: resolvedOffer.offerId,
      stripeSessionId: verifiedSession.id,
      paymentIntentId,
      amountTotal: verifiedSession.amount_total,
      currency: verifiedSession.currency,
      timestamp: getEventTimestamp(event),
    };

    const createdCode = await createAccessCodeForEmail({
      parentEmail: customerEmail,
      source: "stripe",
      offerId: resolvedOffer.offerId,
      stripeSessionId: verifiedSession.id,
      stripePaymentIntentId: paymentIntentId,
      amountTotal: verifiedSession.amount_total,
      currency: verifiedSession.currency,
    });

    if (createdCode.alreadyExisted) {
      if (!shouldResendDuplicateEmail()) {
        console.info("Stripe webhook replay ignored, access code already exists:", {
          sessionId: verifiedSession.id,
          accessCodeId: createdCode.id,
          offerId: createdCode.offerId,
        });
        return Response.json({ received: true, duplicate: true });
      }

      const emailSent = await deliverAccessCodeEmail({
        customerEmail,
        accessCode: createdCode.code,
        accessCodeId: createdCode.id,
        offerId: createdCode.offerId ?? resolvedOffer.offerId,
        stripeSessionId: verifiedSession.id,
        baseLogParams,
        duplicate: true,
      });

      return Response.json({
        received: true,
        accessCodeCreated: false,
        duplicate: true,
        emailSent,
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

    const emailSent = await deliverAccessCodeEmail({
      customerEmail,
      accessCode: createdCode.code,
      accessCodeId: createdCode.id,
      offerId: resolvedOffer.offerId,
      stripeSessionId: verifiedSession.id,
      baseLogParams,
      duplicate: false,
    });

    return Response.json({
      received: true,
      accessCodeCreated: true,
      duplicate: false,
      emailSent,
    });
  } catch (error) {
    console.error("Stripe webhook checkout.session error:", getSafeErrorLogDetails(error));
    return Response.json({ error: "Stripe webhook internal error" }, { status: 500 });
  }
}
