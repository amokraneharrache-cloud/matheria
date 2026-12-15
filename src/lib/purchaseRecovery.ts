import "server-only";

import {
  claimAccessCodeManualResend,
  createAccessCodeForEmail,
  findAccessCodeByStripeSessionId,
  markAccessCodeEmailFailed,
  markAccessCodeEmailSent,
  type ExistingAccessCode,
} from "@/lib/accessCodes";
import {
  buildAccessCodeEmailIdempotencyKey,
  getAccessCodeEmailIdempotencyWindowIndex,
  sendAccessCodeEmail,
} from "@/lib/email/resend";
import { sendServerPurchaseToGa4 } from "@/lib/ga4MeasurementProtocol";
import { alertPurchaseIssue } from "@/lib/opsAlerts";
import { OFFERS, type OfferId } from "@/lib/serverOffers";
import { stripe } from "@/lib/stripe";
import { getStripeOfferMode, resolveOfferFromStripeSession } from "@/lib/stripeOffers";
import { getCustomerEmail, maskEmail } from "@/lib/stripeSession";

// Récupération d'un achat payé depuis la page de retour /merci?session_id=…
// L'identifiant de session n'est jamais journalisé ni renvoyé : il sert uniquement à
// interroger l'API Stripe authentifiée, qui prouve paiement, offre et adresse.

export const SESSION_ID_PATTERN = /^cs_(live|test)_[a-zA-Z0-9]{8,200}$/;
export const MANUAL_RESEND_COOLDOWN_MS = 2 * 60 * 1000;
// Plafond TOTAL de renvois manuels par code (en plus du délai ci-dessus), compté en base.
export const MANUAL_RESEND_MAX_PER_CODE = 5;
// Au-delà de cet âge de la session Stripe, ou dès que l'espace est activé, la page de retour
// ne montre plus le code en clair : l'identifiant de session ne vaut pas preuve perpétuelle.
export const CODE_DISPLAY_MAX_AGE_MS = 48 * 60 * 60 * 1000;

export type RecoveredPurchase =
  | {
      readonly status: "ready";
      readonly offerId: OfferId;
      readonly offerLabel: string;
      readonly accessCode: string;
      readonly maskedEmail: string | null;
    }
  // Code non affiché : espace déjà activé, ou achat de plus de 48 h. Seuls la connexion
  // (e-mail + code) et le renvoi d'e-mail restent proposés.
  | {
      readonly status: "hidden";
      readonly reason: "activated" | "expired";
      readonly offerId: OfferId;
      readonly offerLabel: string;
      readonly maskedEmail: string | null;
    }
  | { readonly status: "pending" }
  | { readonly status: "unverified" }
  | { readonly status: "unavailable" };

export type ResendPurchaseEmailResult =
  | { readonly status: "sent"; readonly maskedEmail: string | null }
  | { readonly status: "too_soon" }
  | { readonly status: "limit_reached" }
  | { readonly status: "unverified" }
  | { readonly status: "unavailable" };

type VerifiedPurchase = {
  readonly sessionId: string;
  readonly offerId: OfferId;
  readonly email: string | null;
  readonly livemode: boolean;
  readonly unknownLink: boolean;
  readonly session: Awaited<ReturnType<typeof stripe.checkout.sessions.retrieve>>;
};

type Verification =
  | { readonly kind: "ok"; readonly purchase: VerifiedPurchase }
  | { readonly kind: "pending" | "unverified" | "unavailable" };

async function verifyPaidSession(rawSessionId: unknown): Promise<Verification> {
  if (typeof rawSessionId !== "string" || !SESSION_ID_PATTERN.test(rawSessionId)) {
    return { kind: "unverified" };
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return { kind: "unavailable" };
  }

  const offerMode = getStripeOfferMode(process.env);
  const expectedPrefix = offerMode.mode === "live" ? "cs_live_" : "cs_test_";
  if (!rawSessionId.startsWith(expectedPrefix)) {
    return { kind: "unverified" };
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(rawSessionId, {
      expand: ["line_items"],
    });
    if (session.id !== rawSessionId) {
      return { kind: "unverified" };
    }
    if (session.status === "complete" && session.payment_status === "unpaid") {
      // Paiement différé (virement, prélèvement) : l'accès ne s'ouvre qu'une fois payé.
      return { kind: "pending" };
    }
    const resolved = resolveOfferFromStripeSession(session, offerMode, {
      allowUnknownPaymentLink: true,
    });
    if (!resolved.ok) {
      return { kind: "unverified" };
    }
    return {
      kind: "ok",
      purchase: {
        sessionId: session.id,
        offerId: resolved.offerId,
        email: getCustomerEmail(session),
        livemode: session.livemode,
        unknownLink: resolved.viaUnknownPaymentLink === true,
        session,
      },
    };
  } catch {
    return { kind: "unavailable" };
  }
}

function toReady(
  code: ExistingAccessCode,
  offerId: OfferId,
  email: string | null,
  sessionCreatedSeconds: number | null | undefined,
  nowMs: number,
): RecoveredPurchase {
  const base = {
    offerId,
    offerLabel: OFFERS[offerId].label,
    maskedEmail: maskEmail(code.parentEmail ?? email),
  };
  if (code.status === "used") {
    return { status: "hidden", reason: "activated", ...base };
  }
  const createdMs = typeof sessionCreatedSeconds === "number" ? sessionCreatedSeconds * 1000 : NaN;
  if (!Number.isFinite(createdMs) || nowMs - createdMs >= CODE_DISPLAY_MAX_AGE_MS) {
    return { status: "hidden", reason: "expired", ...base };
  }
  return { status: "ready", accessCode: code.code, ...base };
}

export async function recoverPurchase(sessionId: unknown): Promise<RecoveredPurchase> {
  const verification = await verifyPaidSession(sessionId);
  if (verification.kind !== "ok") {
    return { status: verification.kind };
  }
  const { purchase } = verification;

  try {
    let code = await findAccessCodeByStripeSessionId(purchase.sessionId);
    if (code?.status === "revoked") {
      // Remboursé ou révoqué : la page de retour ne rouvre rien.
      return { status: "unverified" };
    }
    if (!code) {
      if (!purchase.email) {
        await alertPurchaseIssue({
          kind: "access_code_not_created",
          stripeSessionId: purchase.sessionId,
          offerId: purchase.offerId,
          detail: "Retour sur /merci : aucune adresse e-mail dans la session Stripe.",
        });
        return { status: "unavailable" };
      }
      // Le webhook n'a pas (encore) créé le code : la session Stripe vérifiée suffit.
      // Statut d'envoi « failed » : si le webhook arrive ensuite, il réclame la tentative
      // et envoie l'e-mail ; la création reste idempotente (index unique sur la session).
      const created = await createAccessCodeForEmail({
        parentEmail: purchase.email,
        source: "stripe",
        offerId: purchase.offerId,
        stripeSessionId: purchase.sessionId,
        stripePaymentIntentId:
          typeof purchase.session.payment_intent === "string"
            ? purchase.session.payment_intent
            : purchase.session.payment_intent?.id ?? null,
        amountTotal: purchase.session.amount_total,
        currency: purchase.session.currency,
        emailDeliveryStatus: "failed",
      });
      code = created;
      if (!created.alreadyExisted) {
        // Même mesure serveur que le webhook, qui ne la rejouera pas (code déjà existant).
        await sendServerPurchaseToGa4({
          event: { livemode: purchase.livemode, created: Math.floor(Date.now() / 1000) },
          session: purchase.session,
          offerId: purchase.offerId,
        });
        if (purchase.unknownLink) {
          await alertPurchaseIssue({
            kind: "unknown_payment_link",
            stripeSessionId: purchase.sessionId,
            offerId: purchase.offerId,
            detail: "Lien de paiement absent de src/lib/serverOffers.ts ; accès créé grâce au prix/produit.",
          });
        }
      }
    }
    if (code.status === "revoked") {
      return { status: "unverified" };
    }
    return toReady(code, purchase.offerId, purchase.email, purchase.session.created, Date.now());
  } catch {
    return { status: "unavailable" };
  }
}

export async function resendPurchaseEmail(sessionId: unknown): Promise<ResendPurchaseEmailResult> {
  const verification = await verifyPaidSession(sessionId);
  if (verification.kind === "pending" || verification.kind === "unverified") {
    return { status: "unverified" };
  }
  if (verification.kind !== "ok") {
    return { status: "unavailable" };
  }
  const { purchase } = verification;

  try {
    const code = await findAccessCodeByStripeSessionId(purchase.sessionId);
    if (!code || code.status === "revoked") {
      return { status: "unverified" };
    }
    // Toujours l'adresse de la session Stripe / du code : jamais une adresse fournie par le navigateur.
    const to = code.parentEmail ?? purchase.email;
    if (!to) {
      return { status: "unavailable" };
    }

    // Même revendication que le webhook : tant que la livraison n'est pas prouvée (`failed`/`pending`),
    // le statut passe à `pending` dans la même écriture, et le premier envoi porte la clé d'idempotence
    // `access-code/<id>` du webhook. Un clic et le webhook qui se croisent n'envoient donc qu'un e-mail.
    const reserved = await claimAccessCodeManualResend({
      accessCodeId: code.id,
      cooldownMs: MANUAL_RESEND_COOLDOWN_MS,
      maxResends: MANUAL_RESEND_MAX_PER_CODE,
    });
    if (reserved.kind !== "reserved") {
      return { status: reserved.kind };
    }
    const { firstSend } = reserved;

    const markFailed = async () => {
      if (!firstSend) return;
      try {
        await markAccessCodeEmailFailed({ accessCodeId: code.id });
      } catch {
        // Le statut reste « pending » : le délai de reprise le libérera.
      }
    };

    let result: Awaited<ReturnType<typeof sendAccessCodeEmail>>;
    try {
      result = await sendAccessCodeEmail({
        to,
        customerEmail: to,
        accessCode: code.code,
        siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.sprintmaths.com").replace(/\/+$/, ""),
        offerId: code.offerId ?? purchase.offerId,
        ...(firstSend
          ? {
              idempotencyKey: buildAccessCodeEmailIdempotencyKey(
                code.id,
                getAccessCodeEmailIdempotencyWindowIndex(code.createdAt),
              ),
            }
          : {}),
      });
    } catch {
      await markFailed();
      return { status: "unavailable" };
    }
    if (result.error || !result.data?.id) {
      await markFailed();
      await alertPurchaseIssue({
        kind: "access_email_failed",
        stripeSessionId: purchase.sessionId,
        offerId: purchase.offerId,
        customerEmail: to,
        detail: "Renvoi manuel depuis /merci refusé par le service d'e-mail.",
      });
      return { status: "unavailable" };
    }

    if (firstSend || code.emailDeliveryStatus === null) {
      try {
        await markAccessCodeEmailSent({ accessCodeId: code.id, providerEmailId: result.data.id });
      } catch {
        // L'e-mail est parti : la preuve d'envoi est au mieux, un échec ici ne doit pas l'annuler.
      }
    }
    return { status: "sent", maskedEmail: maskEmail(to) };
  } catch {
    return { status: "unavailable" };
  }
}
