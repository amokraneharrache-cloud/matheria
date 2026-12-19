import "server-only";

import { STAGE_PAYMENT_LINK } from "@/lib/stagePayment";

import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_OFFER_ID,
  PACK_REVISION_EXPRESS_PAYMENT_LINK,
  PACK_REVISION_EXPRESS_PRICE,
} from "@/lib/offers";
import {
  isPremiereSaleOpen,
  PACK_PREMIERE_OFFER_ID,
  PACK_PREMIERE_PAYMENT_LINK,
} from "@/lib/premiereOffer";
import {
  COPIE_LABEL,
  COPIE_OFFER_ID,
  COPIE_PAYMENT_LINK,
  COPIE_PRICE,
  isTeacherPaymentOpen,
  STAGE_LABEL,
  STAGE_OFFER_ID,
  STAGE_PRICE,
} from "@/lib/teacherOffers";

export type OfferId =
  | typeof PACK_REVISION_EXPRESS_OFFER_ID
  | typeof PACK_PREMIERE_OFFER_ID;

export type TeacherOfferId = typeof STAGE_OFFER_ID | typeof COPIE_OFFER_ID;

export type AnyOfferId = OfferId | TeacherOfferId;

export type StripeOfferIdentity = {
  readonly paymentLinkId: string;
  readonly priceId: string;
  readonly productId: string;
};

type TeacherServerOfferConfig = {
  readonly label: string;
  readonly priceEur: number;
  readonly paymentLinkUrl: string;
  readonly publicActive: boolean;
  readonly stripeLive: readonly StripeOfferIdentity[];
};

type OfferConfig = {
  readonly label: string;
  readonly priceEur: number;
  readonly examGoal: "terminale" | "bac-premiere";
  readonly paymentLinkUrl: string;
  readonly publicActive: boolean;
  // Fin d'accès (instant exclusif, ms depuis l'epoch) ; null = pas d'échéance appliquée.
  // Même règle pour la garde serveur et la reconnexion : voir isOfferAccessEnded.
  readonly accessEndsAtMs: number | null;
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
    // CGV : « jusqu'à la fin des épreuves du baccalauréat 2027 ». Aucune date n'est écrite dans
    // les CGV ni dans le code : à FIXER par le Main (calendrier officiel : écrits de spécialité
    // du 16 au 18 juin 2027, puis Grand Oral et rattrapage). Tant que c'est null, rien ne coupe.
    // Exemple : Date.parse("2027-07-10T00:00:00+02:00") pour couper le 10 juillet 2027 à minuit (Paris).
    // Décision du fondateur du 15/12/2026 : fin d'accès le 11 juillet 2027 à 00:00 (Europe/Paris, UTC+2 en été).
    accessEndsAtMs: Date.parse("2027-07-11T00:00:00+02:00"),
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
    // CGV : « jusqu'à la fin de l'épreuve anticipée du 21 juin 2027 » : accès conservé toute
    // la journée du 21 juin, fermé dès minuit (Europe/Paris, UTC+2 en juin) le 22.
    accessEndsAtMs: Date.parse("2027-06-22T00:00:00+02:00"),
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

// Offres « avec un professeur » (hors packs web-app) : identités Stripe Live du 15/12/2026
// sur le compte `acct_1D2l9wJEQ8e94pSZ` (trace : docs/confiance/j123/session-chrome-2026-12-15.md).
export const TEACHER_OFFERS: Readonly<Record<TeacherOfferId, TeacherServerOfferConfig>> = {
  [STAGE_OFFER_ID]: {
    label: STAGE_LABEL,
    priceEur: STAGE_PRICE,
    paymentLinkUrl: STAGE_PAYMENT_LINK,
    publicActive: isTeacherPaymentOpen("stage"),
    stripeLive: [
      {
        paymentLinkId: "plink_1UmtH6JEQ8e94pSZU6DHLttK",
        priceId: "price_1UmtF7JEQ8e94pSZcOuR48iq",
        productId: "prod_VoWHP8trjI0P6x",
      },
    ],
  },
  [COPIE_OFFER_ID]: {
    label: COPIE_LABEL,
    priceEur: COPIE_PRICE,
    paymentLinkUrl: COPIE_PAYMENT_LINK,
    publicActive: isTeacherPaymentOpen("copie"),
    stripeLive: [
      {
        paymentLinkId: "plink_1UmtIaJEQ8e94pSZmCxhTGGz",
        priceId: "price_1UmtHrJEQ8e94pSZ6r231KVx",
        productId: "prod_VoWK8xD2j6Ss8g",
      },
    ],
  },
};

export function isTeacherOfferId(value: unknown): value is TeacherOfferId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(TEACHER_OFFERS, value);
}

export function getAnyOfferLabel(offerId: AnyOfferId): string {
  return isOfferId(offerId) ? OFFERS[offerId].label : TEACHER_OFFERS[offerId].label;
}

/** Vrai quand l'échéance d'accès de l'offre est atteinte (un seul calcul pour garde et reconnexion). */
export function isOfferAccessEnded(offerId: OfferId, nowMs: number = Date.now()): boolean {
  const endsAtMs = OFFERS[offerId].accessEndsAtMs;
  return endsAtMs !== null && nowMs >= endsAtMs;
}
