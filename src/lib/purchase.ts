import type Stripe from "stripe";

export type VerifiedPurchase = {
  transaction_id: string;
  value: number;
  currency: string;
  offer?: string;
  item_id?: string;
  item_name?: string;
  traffic_type?: "internal";
};

type VerifiedOfferSummary = {
  id: string;
  label: string;
};

// Stripe amounts use minor units (including the special ISK/UGX API format).
const ZERO_DECIMAL_CURRENCIES = new Set([
  "bif", "clp", "djf", "gnf", "jpy", "kmf", "krw", "mga",
  "pyg", "rwf", "vnd", "vuv", "xaf", "xof", "xpf",
]);

export function verifiedPurchaseFromResolvedSession(
  session: Pick<Stripe.Checkout.Session, "id" | "livemode" | "amount_total" | "currency">,
  offer: VerifiedOfferSummary,
): VerifiedPurchase | null {
  if (
    !/^cs_(live|test)_[a-zA-Z0-9]+$/.test(session.id) ||
    !Number.isSafeInteger(session.amount_total) ||
    (session.amount_total ?? 0) <= 0 ||
    !session.currency ||
    !/^[a-z]{3}$/i.test(session.currency) ||
    !offer.id ||
    !offer.label
  ) {
    return null;
  }

  return {
    transaction_id: session.id,
    value: session.amount_total! / (ZERO_DECIMAL_CURRENCIES.has(session.currency.toLowerCase()) ? 1 : 100),
    currency: session.currency.toUpperCase(),
    offer: offer.id,
    item_id: offer.id,
    item_name: offer.label,
    ...(!session.livemode ? { traffic_type: "internal" as const } : {}),
  };
}
