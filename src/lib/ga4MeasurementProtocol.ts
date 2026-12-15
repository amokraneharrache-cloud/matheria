import { createHash } from "node:crypto";
import type Stripe from "stripe";
import { PACK_REVISION_EXPRESS_OFFER_ID } from "@/lib/offers";
import {
  getAnyOfferLabel,
  isOfferId,
  isTeacherOfferId,
  type AnyOfferId,
} from "@/lib/serverOffers";
import { GA4_MEASUREMENT_ID } from "@/lib/googleTag";
import { purchaseTransactionId } from "@/lib/purchaseFingerprint";

// Server-side GA4 `purchase` (Measurement Protocol), sent once from the Stripe
// webhook. Requires explicit enablement, the API secret, a live Stripe event
// and a Vercel Production deployment.
// EU collection endpoint documented by Google (region1).
export const GA4_MP_ENDPOINT = "https://region1.google-analytics.com/mp/collect";
export const GA4_MP_TIMEOUT_MS = 2500;

export type ServerPurchaseResult =
  | { status: "sent"; httpStatus: number }
  | { status: "skipped"; reason: string }
  | { status: "failed"; reason: string; httpStatus?: number };

type Env = Record<string, string | undefined>;

type ServerPurchaseInput = {
  event: Pick<Stripe.Event, "livemode" | "created">;
  session: Pick<Stripe.Checkout.Session, "id" | "amount_total" | "currency" | "payment_status">;
  offerId?: AnyOfferId | null;
  env?: Env;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: number;
};

// Pseudonymous GA4 client_id ("<number>.<number>", the recommended format),
// derived one-way from the Stripe session id: no email, name, access code or
// Stripe customer id. It does not match the browser _ga cookie, so this event
// does not claim the visitor's traffic source.
export function pseudonymousClientId(sessionId: string) {
  const digest = createHash("sha256").update(`sprintmaths-ga4-mp:${sessionId}`).digest();
  return `${digest.readUInt32BE(0) + 1}.${digest.readUInt32BE(4) + 1}`;
}

export function getServerPurchaseSkipReason(
  event: ServerPurchaseInput["event"],
  session: ServerPurchaseInput["session"],
  env: Env,
) {
  if (env.GA4_SERVER_PURCHASE_ENABLED !== "true" || env.NEXT_PUBLIC_TRACKING_MODE === "off") return "disabled";
  if (!env.GA4_MEASUREMENT_PROTOCOL_API_SECRET?.trim()) return "no_api_secret";
  if (env.VERCEL_ENV !== "production") return "not_production";
  if (event.livemode !== true) return "stripe_test_mode";
  if (session.payment_status !== "paid") return "not_paid";
  if (!/^cs_live_[a-zA-Z0-9]+$/.test(session.id)) return "invalid_transaction_id";
  if (!Number.isSafeInteger(session.amount_total) || (session.amount_total ?? 0) <= 0) return "invalid_amount";
  // The only product is sold in EUR; other currencies are refused rather than mis-valued.
  if (session.currency?.toLowerCase() !== "eur") return "unsupported_currency";
  return null;
}

export function buildServerPurchasePayload(
  event: ServerPurchaseInput["event"],
  session: ServerPurchaseInput["session"],
  now = Date.now(),
  offerId?: AnyOfferId | null,
) {
  const resolvedOfferId: AnyOfferId =
    isOfferId(offerId) || isTeacherOfferId(offerId)
      ? offerId
      : PACK_REVISION_EXPRESS_OFFER_ID;
  const offerLabel = getAnyOfferLabel(resolvedOfferId);
  const value = session.amount_total! / 100;
  const eventMicros = (event.created ?? 0) * 1_000_000;
  // Measurement Protocol accepts backdating up to 72 hours only.
  const useEventTime = eventMicros > 0 && now * 1000 - eventMicros < 71 * 3600 * 1_000_000;
  return {
    client_id: pseudonymousClientId(session.id),
    ...(useEventTime ? { timestamp_micros: eventMicros } : {}),
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [
      {
        name: "purchase",
        params: {
          transaction_id: purchaseTransactionId(session.id),
          value,
          currency: "EUR",
          payment_provider: "stripe",
          tracking_origin: "server_webhook",
          items: [
            {
              item_id: resolvedOfferId,
              item_name: offerLabel,
              price: value,
              quantity: 1,
            },
          ],
        },
      },
    ],
  };
}

// Never throws and never logs the secret, the URL or the request body.
export async function sendServerPurchaseToGa4({
  event,
  session,
  offerId,
  env = process.env,
  fetchImpl = fetch,
  timeoutMs = GA4_MP_TIMEOUT_MS,
  now = Date.now(),
}: ServerPurchaseInput): Promise<ServerPurchaseResult> {
  let result: ServerPurchaseResult;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const skipReason = getServerPurchaseSkipReason(event, session, env);
    if (skipReason) {
      result = { status: "skipped", reason: skipReason };
    } else {
      const url = new URL(GA4_MP_ENDPOINT);
      url.searchParams.set("measurement_id", GA4_MEASUREMENT_ID);
      url.searchParams.set("api_secret", env.GA4_MEASUREMENT_PROTOCOL_API_SECRET!.trim());
      const response = await fetchImpl(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(buildServerPurchasePayload(event, session, now, offerId)),
        signal: controller.signal,
        cache: "no-store",
      });
      response.body?.cancel().catch(() => {});
      // Google returns 2xx when received; a non-2xx request must not be retried as-is.
      result = response.ok
        ? { status: "sent", httpStatus: response.status }
        : { status: "failed", reason: "http_error", httpStatus: response.status };
    }
  } catch (error) {
    result = {
      status: "failed",
      reason: controller.signal.aborted || (error as Error)?.name === "AbortError" ? "timeout" : "network_error",
    };
  } finally {
    clearTimeout(timer);
  }

  try {
    if (result.status === "sent") console.info("ga4_mp_sent", { httpStatus: result.httpStatus });
    else if (result.status === "skipped") console.info("ga4_mp_skipped", { reason: result.reason });
    else console.warn("ga4_mp_failed", { reason: result.reason, httpStatus: result.httpStatus });
  } catch {
    /* Logging must never affect the webhook. */
  }
  return result;
}
