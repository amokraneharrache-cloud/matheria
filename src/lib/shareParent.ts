import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import { DEFAULT_SITE_URL, SITE_NAME } from "@/lib/site";

export type ShareParentChannel = "whatsapp" | "sms" | "email" | "copy";

export const SHARE_PARENT_OFFER_PATH = "/bac-maths-2027#offre";

export function getShareParentOfferUrl(): string {
  return `${DEFAULT_SITE_URL}${SHARE_PARENT_OFFER_PATH}`;
}

export function buildShareParentEmailSubject(): string {
  return `${PACK_REVISION_EXPRESS_LABEL} (Terminale) — ${SITE_NAME}`;
}

export function buildShareParentMessage(): string {
  const offerUrl = getShareParentOfferUrl();

  return [
    `Bonjour, je révise la spécialité maths en Terminale sur ${SITE_NAME} et j’ai vu le ${PACK_REVISION_EXPRESS_LABEL} (conçu par un professeur de mathématiques).`,
    `C’est ${PACK_REVISION_EXPRESS_PRICE} € en une seule fois, sans abonnement, avec accès jusqu’à la fin des épreuves du bac 2027 et remboursement intégral sans condition sous ${REFUND_WINDOW_DAYS} jours.`,
    `Voici la page avec tout le détail : ${offerUrl}`,
  ].join("\n");
}

export function buildShareParentLinks() {
  const message = buildShareParentMessage();
  const subject = buildShareParentEmailSubject();

  return {
    message,
    subject,
    whatsappHref: `https://wa.me/?text=${encodeURIComponent(message)}`,
    smsHref: `sms:?&body=${encodeURIComponent(message)}`,
    emailHref: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
  };
}
