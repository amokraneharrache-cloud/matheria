import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_OFFER_ID,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import {
  isPremiereSaleOpen,
  PACK_PREMIERE_EXAM_DATE_LABEL,
  PACK_PREMIERE_LABEL,
  PACK_PREMIERE_OFFER_ID,
  PACK_PREMIERE_PATH,
  PACK_PREMIERE_PRICE,
} from "@/lib/premiereOffer";
import { DEFAULT_SITE_URL, SITE_NAME } from "@/lib/site";

export type ShareParentChannel = "whatsapp" | "sms" | "email" | "copy";

// Pack concerné par le partage. « terminale » reste la valeur par défaut :
// les appels existants (Pack Révision Express) ne changent pas.
export type ShareParentOffer = "terminale" | "premiere";

export const SHARE_PARENT_OFFER_PATH = "/bac-maths-2027#offre";

type ShareParentOfferConfig = {
  path: string;
  label: string;
  price: number;
  offerId: string;
  level: "terminale" | "premiere";
};

export function getShareParentOfferConfig(
  offer: ShareParentOffer = "terminale",
): ShareParentOfferConfig {
  if (offer === "premiere") {
    return {
      path: PACK_PREMIERE_PATH,
      label: PACK_PREMIERE_LABEL,
      price: PACK_PREMIERE_PRICE,
      offerId: PACK_PREMIERE_OFFER_ID,
      level: "premiere",
    };
  }

  return {
    path: SHARE_PARENT_OFFER_PATH,
    label: PACK_REVISION_EXPRESS_LABEL,
    price: PACK_REVISION_EXPRESS_PRICE,
    offerId: PACK_REVISION_EXPRESS_OFFER_ID,
    level: "terminale",
  };
}

export function getShareParentOfferUrl(offer: ShareParentOffer = "terminale"): string {
  return `${DEFAULT_SITE_URL}${getShareParentOfferConfig(offer).path}`;
}

export function buildShareParentEmailSubject(offer: ShareParentOffer = "terminale"): string {
  if (offer === "premiere") {
    return `${PACK_PREMIERE_LABEL} — ${SITE_NAME}`;
  }

  return `${PACK_REVISION_EXPRESS_LABEL} (Terminale) — ${SITE_NAME}`;
}

export function buildShareParentMessage(offer: ShareParentOffer = "terminale"): string {
  const offerUrl = getShareParentOfferUrl(offer);

  if (offer === "premiere") {
    return [
      `Bonjour, je prépare l’épreuve anticipée de maths de Première (${PACK_PREMIERE_EXAM_DATE_LABEL}) sur ${SITE_NAME} et j’ai vu le ${PACK_PREMIERE_LABEL} (conçu par un professeur de mathématiques).`,
      `${isPremiereSaleOpen() ? "Prix" : "Prix prévu"} : ${PACK_PREMIERE_PRICE} € en une seule fois, sans abonnement, avec remboursement intégral sans condition sous ${REFUND_WINDOW_DAYS} jours.`,
      `Voici la page avec tout le détail : ${offerUrl}`,
    ].join("\n");
  }

  return [
    `Bonjour, je révise la spécialité maths en Terminale sur ${SITE_NAME} et j’ai vu le ${PACK_REVISION_EXPRESS_LABEL} (conçu par un professeur de mathématiques).`,
    `C’est ${PACK_REVISION_EXPRESS_PRICE} € en une seule fois, sans abonnement, avec accès jusqu’à la fin des épreuves du bac 2027 et remboursement intégral sans condition sous ${REFUND_WINDOW_DAYS} jours.`,
    `Voici la page avec tout le détail : ${offerUrl}`,
  ].join("\n");
}

export function buildShareParentLinks(offer: ShareParentOffer = "terminale") {
  const message = buildShareParentMessage(offer);
  const subject = buildShareParentEmailSubject(offer);

  return {
    message,
    subject,
    whatsappHref: `https://wa.me/?text=${encodeURIComponent(message)}`,
    smsHref: `sms:?&body=${encodeURIComponent(message)}`,
    emailHref: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
  };
}
