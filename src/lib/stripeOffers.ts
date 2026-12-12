import "server-only";

import type Stripe from "stripe";
import { OFFERS, type OfferId, type StripeOfferIdentity } from "@/lib/serverOffers";

type OfferIdentity = StripeOfferIdentity & { readonly offerId: OfferId };
type StripeOfferMode =
  | { mode: "live" }
  | { mode: "test"; testIdentities: readonly OfferIdentity[] };

type CheckoutSession = Pick<
  Stripe.Checkout.Session,
  "mode" | "status" | "payment_status" | "currency" | "amount_total" | "livemode" |
  "line_items" | "payment_link"
>;

type StripeOfferResult =
  | { ok: true; offerId: OfferId; paymentLinkId: string | null; priceId: string; productId: string }
  | {
      ok: false;
      reason: "wrong_mode" | "invalid_payment" | "invalid_line_items" |
        "unrecognized_offer" | "offer_mismatch";
    };

const LIVE_IDENTITIES = (Object.keys(OFFERS) as OfferId[]).flatMap((offerId) =>
  OFFERS[offerId].stripeLive.map((identity) => ({ ...identity, offerId })),
);

/**
 * Passer une session récupérée par l’API Stripe authentifiée avec expand: ["line_items"].
 * Le mode et, en test, le catalogue de test viennent de la configuration serveur.
 */
export function resolveOfferFromStripeSession(
  session: CheckoutSession,
  config: StripeOfferMode,
): StripeOfferResult {
  if (session.livemode !== (config.mode === "live")) {
    return { ok: false, reason: "wrong_mode" };
  }

  const amount = session.amount_total;
  if (
    session.mode !== "payment" || session.status !== "complete" ||
    session.payment_status !== "paid" || session.currency?.toLowerCase() !== "eur" ||
    amount === null || !Number.isSafeInteger(amount) || amount <= 0
  ) {
    return { ok: false, reason: "invalid_payment" };
  }

  const items = session.line_items;
  const item = items?.data[0];
  const price = item?.price;
  if (items?.has_more !== false || items.data.length !== 1 || item?.quantity !== 1 || !price) {
    return { ok: false, reason: "invalid_line_items" };
  }

  const priceId = price.id;
  const productId = typeof price.product === "string" ? price.product : price.product?.id;
  const link = session.payment_link;
  const paymentLinkId = typeof link === "string" ? link : link?.id;
  if (!priceId || !productId || (link !== null && !paymentLinkId)) {
    return { ok: false, reason: "unrecognized_offer" };
  }

  const identities = config.mode === "live" ? LIVE_IDENTITIES : config.testIdentities;
  const byPrice = identities.filter((entry) => entry.priceId === priceId);
  const byProduct = identities.filter((entry) => entry.productId === productId);
  const byLink = paymentLinkId
    ? identities.filter((entry) => entry.paymentLinkId === paymentLinkId)
    : [];
  if (!byPrice.length || !byProduct.length || (paymentLinkId && !byLink.length)) {
    return { ok: false, reason: "unrecognized_offer" };
  }

  const candidates = new Set([...byPrice, ...byProduct, ...byLink].map((entry) => entry.offerId));
  const match = byPrice.find((entry) =>
    entry.productId === productId && (!paymentLinkId || entry.paymentLinkId === paymentLinkId),
  );
  if (candidates.size !== 1 || !match) {
    return { ok: false, reason: "offer_mismatch" };
  }

  return { ok: true, offerId: match.offerId, paymentLinkId: paymentLinkId ?? null, priceId, productId };
}
