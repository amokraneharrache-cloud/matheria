import "server-only";

import type Stripe from "stripe";
import {
  createAccessCodeForEmail,
  findAccessCodeByPaymentIntentId,
  revokeAccessCodeById,
} from "@/lib/accessCodes";
import { PACK_REVISION_EXPRESS_OFFER_ID } from "@/lib/offers";
import { alertCopieRefund } from "@/lib/opsAlerts";
import { stripe } from "@/lib/stripe";
import {
  getStripeOfferMode,
  resolveWebhookOfferFromStripeSession,
} from "@/lib/stripeOffers";
import { getCheckoutCustomFieldValue, getCustomerEmail } from "@/lib/stripeSession";
import { COPIE_OFFER_ID, STAGE_OFFER_ID } from "@/lib/teacherOffers";
import {
  findTeacherOrderByPaymentIntentId,
  markTeacherOrderRefundAlertSent,
  markTeacherOrderRefundedById,
  recordTeacherOrder,
} from "@/lib/teacherOrders";

// Remboursement Stripe → fermeture du droit d'accès (CGV : l'accès cesse à la date du remboursement).
// Règles : seul un remboursement INTÉGRAL d'un paiement d'une offre connue révoque ; un remboursement
// partiel ne révoque rien ; l'événement est toujours confronté à l'API Stripe (jamais cru sur parole) ;
// un remboursement arrivé avant la création du code laisse une pierre tombale « révoquée » que le
// webhook d'achat, ensuite, ne transforme pas en accès. Pour une copie corrigée : aucune révocation,
// alerte interne « Copie remboursée ». Tout est idempotent (rejeux Stripe).

export const REFUND_EVENT_TYPES: ReadonlySet<string> = new Set([
  "charge.refunded",
  "refund.created",
  "refund.updated",
  "charge.refund.updated",
]);

export type RefundOutcome =
  | { readonly kind: "ignored"; readonly reason: string }
  | { readonly kind: "revoked"; readonly alreadyRevoked: boolean; readonly beforeCodeCreation: boolean }
  | { readonly kind: "copie_refunded"; readonly duplicate: boolean }
  | { readonly kind: "stage_refunded_no_code"; readonly duplicate: boolean };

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

  const eventTimestamp = new Date(
    (event.created ?? Math.floor(Date.now() / 1000)) * 1000,
  ).toISOString();

  const existing = await findAccessCodeByPaymentIntentId(paymentIntentId);
  if (existing) {
    const revokedNow = await revokeAccessCodeById(existing.id);
    // Si ce paiement correspond aussi à une inscription stage enregistrée, on la marque remboursée
    // au mieux afin de garder juste le compteur d'inscrits payés.
    try {
      const stageOrder = await findTeacherOrderByPaymentIntentId(paymentIntentId);
      if (stageOrder.order) {
        await markTeacherOrderRefundedById(stageOrder.order.id);
      }
    } catch {
      // Non bloquant : la révocation du code d'accès est déjà effectuée.
    }
    return { kind: "revoked", alreadyRevoked: !revokedNow, beforeCodeCreation: false };
  }

  // Cas d'une commande professeur déjà tracée en base sans code créé pour ce paiement
  // (copie corrigée, ou stage d'un acheteur qui possédait déjà un accès Terminale actif).
  const existingTeacherOrder = await findTeacherOrderByPaymentIntentId(paymentIntentId);
  if (existingTeacherOrder.order) {
    const order = existingTeacherOrder.order;
    const newlyRefunded = await markTeacherOrderRefundedById(order.id);
    if (order.offerId === COPIE_OFFER_ID) {
      const alreadyAlerted = Boolean(order.refundAlertSentAt);
      if (!alreadyAlerted) {
        const alerted = await alertCopieRefund({
          paymentIntentId,
          stripeSessionId: order.stripeSessionId,
          declaredClass: order.customFieldValue,
          customerEmail: order.customerEmail,
          timestamp: eventTimestamp,
        });
        if (alerted) {
          await markTeacherOrderRefundAlertSent({ orderId: order.id }).catch(() => {});
        }
      }
      return { kind: "copie_refunded", duplicate: !newlyRefunded && alreadyAlerted };
    }
    if (order.offerId === STAGE_OFFER_ID) {
      return { kind: "stage_refunded_no_code", duplicate: !newlyRefunded };
    }
  }

  // Aucun code ni commande professeur trouvés : on retrouve la session payée pour savoir si
  // c'est une de nos offres. `line_items` ne s'étend que sur `retrieve` (l'API Stripe réelle
  // refuse `data.line_items` sur `list`) : on liste sans `expand`, puis on relit la session.
  // Un remboursement qui ne concerne aucune de nos offres est acquitté (ignoré, HTTP 200) :
  // seule une vraie erreur de l'API (réseau, 5xx) remonte, pour que Stripe réessaie.
  const sessions = await stripe.checkout.sessions.list({
    payment_intent: paymentIntentId,
    limit: 1,
  });
  const listed = sessions.data[0];
  if (!listed) {
    return { kind: "ignored", reason: "no_checkout_session" };
  }
  const session = await stripe.checkout.sessions.retrieve(listed.id, { expand: ["line_items"] });
  const resolved = resolveWebhookOfferFromStripeSession(session, offerMode, process.env);
  if (!resolved.ok) {
    return { kind: "ignored", reason: "not_a_known_offer" };
  }

  if (resolved.kind === "teacher") {
    if (resolved.offerId === COPIE_OFFER_ID) {
      const declaredClass = getCheckoutCustomFieldValue(
        session,
        /classe|niveau|premi[eè]re|terminale/i,
      );
      const customerEmail = getCustomerEmail(session);
      const recorded = await recordTeacherOrder({
        offerId: COPIE_OFFER_ID,
        stripeSessionId: session.id,
        stripePaymentIntentId: paymentIntentId,
        customerEmail,
        customFieldValue: declaredClass,
        amountTotal: session.amount_total,
        currency: session.currency,
        initialStatus: "refunded",
      });
      let alreadyRefunded = false;
      if (recorded.order && recorded.alreadyExisted) {
        const transitioned = await markTeacherOrderRefundedById(recorded.order.id);
        alreadyRefunded = !transitioned;
      }
      const alreadyAlerted = Boolean(recorded.order?.refundAlertSentAt);
      if (!alreadyAlerted) {
        const alerted = await alertCopieRefund({
          paymentIntentId,
          stripeSessionId: session.id,
          declaredClass,
          customerEmail,
          timestamp: eventTimestamp,
        });
        if (alerted && recorded.order) {
          await markTeacherOrderRefundAlertSent({ orderId: recorded.order.id }).catch(() => {});
        }
      }
      return { kind: "copie_refunded", duplicate: alreadyRefunded && alreadyAlerted };
    }

    const studentFirstName = getCheckoutCustomFieldValue(
      session,
      /pr[eé]nom|eleve|élève|student/i,
    );
    const customerEmail = getCustomerEmail(session);
    const recorded = await recordTeacherOrder({
      offerId: STAGE_OFFER_ID,
      stripeSessionId: session.id,
      stripePaymentIntentId: paymentIntentId,
      customerEmail,
      customFieldValue: studentFirstName,
      amountTotal: session.amount_total,
      currency: session.currency,
      initialStatus: "refunded",
    });
    if (recorded.order && recorded.alreadyExisted) {
      await markTeacherOrderRefundedById(recorded.order.id).catch(() => {});
    }
    const tombstone = await createAccessCodeForEmail({
      parentEmail: customerEmail,
      source: "stripe",
      offerId: PACK_REVISION_EXPRESS_OFFER_ID,
      stripeSessionId: session.id,
      stripePaymentIntentId: paymentIntentId,
      amountTotal: session.amount_total,
      currency: session.currency,
      initialStatus: "revoked",
    });
    if (tombstone.alreadyExisted) {
      const revokedNow = await revokeAccessCodeById(tombstone.id);
      return { kind: "revoked", alreadyRevoked: !revokedNow, beforeCodeCreation: false };
    }
    return { kind: "revoked", alreadyRevoked: false, beforeCodeCreation: true };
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
