import "server-only";

import type Stripe from "stripe";
import {
  isOfferId,
  isTeacherOfferId,
  OFFERS,
  TEACHER_OFFERS,
  type AnyOfferId,
  type OfferId,
  type StripeOfferIdentity,
  type TeacherOfferId,
} from "@/lib/serverOffers";

export type OfferIdentity = StripeOfferIdentity & { readonly offerId: OfferId };
export type TeacherOfferIdentity = StripeOfferIdentity & { readonly offerId: TeacherOfferId };
export type StripeOfferMode =
  | { mode: "live" }
  | { mode: "test"; testIdentities: readonly OfferIdentity[] };

type ServerEnv = Readonly<Record<string, string | undefined>>;

type CheckoutSession = Pick<
  Stripe.Checkout.Session,
  "mode" | "status" | "payment_status" | "currency" | "amount_total" | "livemode" |
  "line_items" | "payment_link"
>;

export type StripeOfferResult =
  | {
      ok: true;
      offerId: OfferId;
      paymentLinkId: string | null;
      priceId: string;
      productId: string;
      // Vrai quand l'offre est reconnue par son prix et/ou son produit alors que le
      // lien de paiement est absent du catalogue (voir allowUnknownPaymentLink).
      viaUnknownPaymentLink?: true;
    }
  | {
      ok: false;
      reason: "wrong_mode" | "invalid_payment" | "invalid_line_items" |
        "unrecognized_offer" | "offer_mismatch";
    };

const LIVE_IDENTITIES = (Object.keys(OFFERS) as OfferId[]).flatMap((offerId) =>
  OFFERS[offerId].stripeLive.map((identity) => ({ ...identity, offerId })),
);

const TEACHER_LIVE_IDENTITIES: readonly TeacherOfferIdentity[] = (
  Object.keys(TEACHER_OFFERS) as TeacherOfferId[]
).flatMap((offerId) =>
  TEACHER_OFFERS[offerId].stripeLive.map((identity) => ({ ...identity, offerId })),
);

const TEACHER_TEST_ENV_KEYS: Readonly<Record<TeacherOfferId, {
  readonly paymentLinkId: string;
  readonly priceId: string;
  readonly productId: string;
}>> = {
  stage_bac_blanc_terminale_2027_01: {
    paymentLinkId: "STRIPE_TEST_STAGE_PAYMENT_LINK_ID",
    priceId: "STRIPE_TEST_STAGE_PRICE_ID",
    productId: "STRIPE_TEST_STAGE_PRODUCT_ID",
  },
  copie_corrigee_maths: {
    paymentLinkId: "STRIPE_TEST_COPIE_PAYMENT_LINK_ID",
    priceId: "STRIPE_TEST_COPIE_PRICE_ID",
    productId: "STRIPE_TEST_COPIE_PRODUCT_ID",
  },
};

const TEST_ENV_KEYS: Readonly<Record<OfferId, {
  readonly paymentLinkId: string;
  readonly priceId: string;
  readonly productId: string;
}>> = {
  pack_revision_express_bac_2027: {
    paymentLinkId: "STRIPE_TEST_TERMINALE_PAYMENT_LINK_ID",
    priceId: "STRIPE_TEST_TERMINALE_PRICE_ID",
    productId: "STRIPE_TEST_TERMINALE_PRODUCT_ID",
  },
  pack_premiere_maths_2027: {
    paymentLinkId: "STRIPE_TEST_PREMIERE_PAYMENT_LINK_ID",
    priceId: "STRIPE_TEST_PREMIERE_PRICE_ID",
    productId: "STRIPE_TEST_PREMIERE_PRODUCT_ID",
  },
};

export function isStripeProductionEnv(env: ServerEnv = process.env): boolean {
  return env.VERCEL_ENV
    ? env.VERCEL_ENV === "production"
    : env.NODE_ENV === "production";
}

export function getStripeTestOfferIdentities(env: ServerEnv = process.env): OfferIdentity[] {
  if (isStripeProductionEnv(env)) {
    return [];
  }

  const identities: OfferIdentity[] = [];
  for (const offerId of Object.keys(TEST_ENV_KEYS) as OfferId[]) {
    const keys = TEST_ENV_KEYS[offerId];
    const paymentLinkId = env[keys.paymentLinkId]?.trim();
    const priceId = env[keys.priceId]?.trim();
    const productId = env[keys.productId]?.trim();
    if (paymentLinkId && priceId && productId) {
      identities.push({ offerId, paymentLinkId, priceId, productId });
    }
  }
  return identities;
}

export function getStripeOfferMode(env: ServerEnv = process.env): StripeOfferMode {
  if (isStripeProductionEnv(env)) {
    return { mode: "live" };
  }

  const secretKey = env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (/^(sk|rk)_test_/.test(secretKey)) {
    return { mode: "test", testIdentities: getStripeTestOfferIdentities(env) };
  }

  return { mode: "live" };
}

/**
 * Passer une session récupérée par l’API Stripe authentifiée avec expand: ["line_items"].
 * Le mode et, en test, le catalogue de test viennent de la configuration serveur.
 */
export type ResolveOfferOptions = {
  /**
   * Webhook et récupération d'un achat payé : un nouveau lien de paiement créé dans
   * Stripe pour un prix ou un produit déjà connu ne doit pas laisser un acheteur sans
   * accès. Le lien inconnu est alors toléré tant que prix et produit connus désignent
   * une seule et même offre ; un conflit entre offres reste un « offer_mismatch ».
   */
  readonly allowUnknownPaymentLink?: boolean;
};

export function resolveOfferFromStripeSession(
  session: CheckoutSession,
  config: StripeOfferMode,
  options: ResolveOfferOptions = {},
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
  if (options.allowUnknownPaymentLink && paymentLinkId) {
    const linkKnown = identities.some((entry) => entry.paymentLinkId === paymentLinkId);
    if (!linkKnown) {
      return resolveByPriceOrProduct(identities, priceId, productId, paymentLinkId);
    }
  }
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

function resolveByPriceOrProduct(
  identities: readonly OfferIdentity[],
  priceId: string,
  productId: string,
  paymentLinkId: string,
): StripeOfferResult {
  const byPrice = identities.filter((entry) => entry.priceId === priceId);
  const byProduct = identities.filter((entry) => entry.productId === productId);
  const candidates = new Set([...byPrice, ...byProduct].map((entry) => entry.offerId));
  if (candidates.size === 0) {
    return { ok: false, reason: "unrecognized_offer" };
  }
  if (candidates.size !== 1) {
    return { ok: false, reason: "offer_mismatch" };
  }
  const [offerId] = [...candidates];
  return {
    ok: true,
    offerId,
    paymentLinkId,
    priceId,
    productId,
    viaUnknownPaymentLink: true,
  };
}

export function getStripeTestTeacherOfferIdentities(
  env: ServerEnv = process.env,
): TeacherOfferIdentity[] {
  if (isStripeProductionEnv(env)) {
    return [];
  }

  const identities: TeacherOfferIdentity[] = [];
  for (const offerId of Object.keys(TEACHER_TEST_ENV_KEYS) as TeacherOfferId[]) {
    const keys = TEACHER_TEST_ENV_KEYS[offerId];
    const paymentLinkId = env[keys.paymentLinkId]?.trim();
    const priceId = env[keys.priceId]?.trim();
    const productId = env[keys.productId]?.trim();
    if (paymentLinkId && priceId && productId) {
      identities.push({ offerId, paymentLinkId, priceId, productId });
    }
  }
  return identities;
}

export type WebhookStripeOfferResult =
  | {
      ok: true;
      kind: "pack";
      offerId: OfferId;
      paymentLinkId: string | null;
      priceId: string;
      productId: string;
      viaUnknownPaymentLink?: true;
    }
  | {
      ok: true;
      kind: "teacher";
      offerId: TeacherOfferId;
      paymentLinkId: string | null;
      priceId: string;
      productId: string;
    }
  | {
      ok: false;
      reason:
        | "wrong_mode"
        | "invalid_payment"
        | "invalid_line_items"
        | "unrecognized_offer"
        | "offer_mismatch";
    };

/**
 * Résolution serveur complète pour le webhook et les remboursements :
 * couvre les deux packs web-app ET les offres avec le professeur (stage, copie).
 * - Les packs gardent exactement leurs règles de résolution (y compris la cohérence tarifaire).
 * - Les offres professeur sont reconnues par produit, prix ou lien de paiement, tant qu'aucun
 *   identifiant ne contredit une autre offre connue.
 */
export function resolveWebhookOfferFromStripeSession(
  session: CheckoutSession,
  config: StripeOfferMode,
  env: ServerEnv = process.env,
): WebhookStripeOfferResult {
  if (session.livemode !== (config.mode === "live")) {
    return { ok: false, reason: "wrong_mode" };
  }

  const amount = session.amount_total;
  if (
    session.mode !== "payment" ||
    session.status !== "complete" ||
    session.payment_status !== "paid" ||
    session.currency?.toLowerCase() !== "eur" ||
    amount === null ||
    !Number.isSafeInteger(amount) ||
    amount <= 0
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

  const packIdentities = config.mode === "live" ? LIVE_IDENTITIES : config.testIdentities;
  const teacherIdentities =
    config.mode === "live" ? TEACHER_LIVE_IDENTITIES : getStripeTestTeacherOfferIdentities(env);
  const allIdentities: readonly (StripeOfferIdentity & { readonly offerId: AnyOfferId })[] = [
    ...packIdentities,
    ...teacherIdentities,
  ];

  const byPrice = allIdentities.filter((entry) => entry.priceId === priceId);
  const byProduct = allIdentities.filter((entry) => entry.productId === productId);
  const byLink = paymentLinkId
    ? allIdentities.filter((entry) => entry.paymentLinkId === paymentLinkId)
    : [];

  const matchedOfferIds = new Set<AnyOfferId>(
    [...byPrice, ...byProduct, ...byLink].map((entry) => entry.offerId),
  );
  if (matchedOfferIds.size === 0) {
    return { ok: false, reason: "unrecognized_offer" };
  }
  if (matchedOfferIds.size > 1) {
    return { ok: false, reason: "offer_mismatch" };
  }

  const [matchedOfferId] = [...matchedOfferIds];
  if (isOfferId(matchedOfferId)) {
    const packResult = resolveOfferFromStripeSession(session, config, {
      allowUnknownPaymentLink: true,
    });
    if (!packResult.ok) {
      return packResult;
    }
    return { ...packResult, kind: "pack" };
  }

  if (isTeacherOfferId(matchedOfferId)) {
    return {
      ok: true,
      kind: "teacher",
      offerId: matchedOfferId,
      paymentLinkId: paymentLinkId ?? null,
      priceId,
      productId,
    };
  }

  return { ok: false, reason: "unrecognized_offer" };
}
