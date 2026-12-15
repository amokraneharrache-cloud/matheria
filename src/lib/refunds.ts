import "server-only";

import type Stripe from "stripe";
import {
  createAccessCodeForEmail,
  findAccessCodeByPaymentIntentId,
  revokeAccessCodeById,
} from "@/lib/accessCodes";
import { stripe } from "@/lib/stripe";
import { getStripeOfferMode, resolveOfferFromStripeSession } from "@/lib/stripeOffers";
import { getCustomerEmail } from "@/lib/stripeSession";

// Remboursement Stripe → fermeture du droit d'accès (CGV : l'accès cesse à la date du remboursement).
// Règles : seul un remboursement INTÉGRAL d'un paiement d'une offre connue révoque ; un remboursement
// partiel ne révoque rien ; l'événement est toujours confronté à l'API Stripe (jamais cru sur parole) ;
// un remboursement arrivé avant la création du code laisse une pierre tombale « révoquée » que le
// webhook d'achat, ensuite, ne transforme pas en accès. Tout est idempotent (rejeux Stripe).

export const REFUND_EVENT_TYPES: ReadonlySet<string> = new Set([
  "charge.refunded",
  "refund.created",
  "refund.updated",
  "charge.refund.updated",
]);

export type RefundOutcome =
  | { readonly kind: "ignored"; readonly reason: string }
  | { readonly kind: "revoked"; readonly alreadyRevoked: boolean; readonly beforeCodeCreation: boolean };

function idOf(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

function isFullyRefunded(charge: Pick<Stripe.Charge, "amount" | "amount_refunded" | "refunded">) {
  return (
    charge.refunded === true ||
    (Number.isSafeInteger(charge.amount) && charge.amount > 0 && charge.amount_refunded >= charge.amount)
  );
}

export async function processRefundEvent(event: Stripe.Event): Promise<RefundOutcome> {
  const offerMode = getStripeOfferMode(process.env);
  if (event.livemode !== (offerMode.mode === "live")) {
    return { kind: "ignored", reason: "wrong_mode" };
  }

  let chargeId: string | null;
  let eventPaymentIntentId: string | null;
  if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    chargeId = charge.id;
    eventPaymentIntentId = idOf(charge.payment_intent);
  } else {
    const refund = event.data.object as Stripe.Refund;
    if (refund.status === "failed" || refund.status === "canceled") {
      return { kind: "ignored", reason: "refund_not_effective" };
    }
    chargeId = idOf(refund.charge);
    eventPaymentIntentId = idOf(refund.payment_intent);
  }

  // Vérité = API Stripe : montants cumulés remboursés du débit concerné.
  let charge: Stripe.Charge | null = null;
  if (chargeId) {
    charge = await stripe.charges.retrieve(chargeId);
  } else if (eventPaymentIntentId) {
    const intent = await stripe.paymentIntents.retrieve(eventPaymentIntentId, { expand: ["latest_charge"] });
    charge = typeof intent.latest_charge === "object" ? intent.latest_charge : null;
  }
  if (!charge) {
    return { kind: "ignored", reason: "charge_unavailable" };
  }
  if (charge.livemode !== (offerMode.mode === "live")) {
    return { kind: "ignored", reason: "wrong_mode" };
  }
  if (!isFullyRefunded(charge)) {
    return { kind: "ignored", reason: "partial_refund" };
  }

  const paymentIntentId = idOf(charge.payment_intent) ?? eventPaymentIntentId;
  if (!paymentIntentId) {
    return { kind: "ignored", reason: "no_payment_intent" };
  }

  const existing = await findAccessCodeByPaymentIntentId(paymentIntentId);
  if (existing) {
    const revokedNow = await revokeAccessCodeById(existing.id);
    return { kind: "revoked", alreadyRevoked: !revokedNow, beforeCodeCreation: false };
  }

  // Aucun code encore : on retrouve la session payée pour savoir si c'est une de nos offres.
  // `line_items` ne s'étend que sur `retrieve` (l'API Stripe réelle refuse `data.line_items` sur `list`) :
  // on liste sans `expand`, puis on relit la session trouvée avec ses lignes.
  // Un remboursement qui ne concerne aucune de nos offres est acquitté (ignoré) : seule une vraie erreur
  // de l'API (réseau, 5xx) remonte, pour que Stripe réessaie.
  const sessions = await stripe.checkout.sessions.list({
    payment_intent: paymentIntentId,
    limit: 1,
  });
  const listed = sessions.data[0];
  if (!listed) {
    return { kind: "ignored", reason: "no_checkout_session" };
  }
  const session = await stripe.checkout.sessions.retrieve(listed.id, { expand: ["line_items"] });
  const resolved = resolveOfferFromStripeSession(session, offerMode, { allowUnknownPaymentLink: true });
  if (!resolved.ok) {
    return { kind: "ignored", reason: "not_a_known_offer" };
  }

  const tombstone = await createAccessCodeForEmail({
    parentEmail: getCustomerEmail(session),
    source: "stripe",
    offerId: resolved.offerId,
    stripeSessionId: session.id,
    stripePaymentIntentId: paymentIntentId,
    amountTotal: session.amount_total,
    currency: session.currency,
    initialStatus: "revoked",
  });
  if (tombstone.alreadyExisted) {
    // Le webhook d'achat a inséré le code entre-temps : on le révoque.
    const revokedNow = await revokeAccessCodeById(tombstone.id);
    return { kind: "revoked", alreadyRevoked: !revokedNow, beforeCodeCreation: false };
  }
  return { kind: "revoked", alreadyRevoked: false, beforeCodeCreation: true };
}
