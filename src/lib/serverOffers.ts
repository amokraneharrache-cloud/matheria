import "server-only";

import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_OFFER_ID,
  PACK_REVISION_EXPRESS_PAYMENT_LINK,
  PACK_REVISION_EXPRESS_PRICE,
} from "@/lib/offers";
import { isPremiereSaleOpen, PACK_PREMIERE_PAYMENT_LINK } from "@/lib/premiereOffer";

const PACK_PREMIERE_OFFER_ID = "pack_premiere_maths_2027";

export type OfferId =
  | typeof PACK_REVISION_EXPRESS_OFFER_ID
  | typeof PACK_PREMIERE_OFFER_ID;

export type StripeOfferIdentity = {
  readonly paymentLinkId: string;
  readonly priceId: string;
  readonly productId: string;
};

type OfferConfig = {
  readonly label: string;
  readonly priceEur: number;
  readonly examGoal: "terminale" | "bac-premiere";
  readonly paymentLinkUrl: string;
  readonly publicActive: boolean;
  readonly stripeLive: readonly StripeOfferIdentity[];
};

const TERMINALE_STRIPE_PRODUCT_ID = "prod_UPl8z5rVXSZCUM";

export const OFFERS: Readonly<Record<OfferId, OfferConfig>> = {
  [PACK_REVISION_EXPRESS_OFFER_ID]: {
    label: PACK_REVISION_EXPRESS_LABEL,
    priceEur: PACK_REVISION_EXPRESS_PRICE,
    examGoal: "terminale",
    paymentLinkUrl: PACK_REVISION_EXPRESS_PAYMENT_LINK,
    publicActive: Boolean(PACK_REVISION_EXPRESS_PAYMENT_LINK),
    // Associations relevées dans docs/produit/j123/stripe-lien-19eur.md.
    stripeLive: [
      {
        paymentLinkId: "plink_1Ul7jGJEQ8e94pSZpbnFfhQI",
        priceId: "price_1Ul7hMJEQ8e94pSZWKaP9YSo",
        productId: TERMINALE_STRIPE_PRODUCT_ID,
      },
      {
        // Ancien lien à 39 €, conservé pour identifier les sessions historiques.
        paymentLinkId: "plink_1TQw1TJEQ8e94pSZr5s4uIsH",
        priceId: "price_1TQvc9JEQ8e94pSZi0z12dEU",
        productId: TERMINALE_STRIPE_PRODUCT_ID,
      },
    ],
  },
  [PACK_PREMIERE_OFFER_ID]: {
    label: "Pack Première spécialité maths 2027",
    priceEur: 19,
    examGoal: "bac-premiere",
    // Lien et ouverture lus dans premiereOffer.ts : un seul point de vérité.
    paymentLinkUrl: PACK_PREMIERE_PAYMENT_LINK,
    publicActive: isPremiereSaleOpen(),
    // Ouverture du 13/12/2026 (décision d192) ; compte `acct_1D2l9wJEQ8e94pSZ`.
    stripeLive: [
      {
        paymentLinkId: "plink_1Um7DnJEQ8e94pSZieVpfgdd",
        priceId: "price_1Um7CJJEQ8e94pSZb3Hrk5Eh",
        productId: "prod_Vnid94KT4TzPfb",
      },
    ],
  },
};

export function isOfferId(value: unknown): value is OfferId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(OFFERS, value);
}
