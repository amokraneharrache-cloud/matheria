import { PACK_REVISION_EXPRESS_PRICE } from "@/lib/offers";
import { absoluteUrl, CONTACT_EMAIL, LEGAL_ENTITY_NAME } from "@/lib/site";

// Les identités et le traitement des paiements vivent côté serveur.
export const COPIE_PAYMENT_LINK: string = "https://buy.stripe.com/dRm8wQ9Ps8hr69g1rb6J204";

export type TeacherOfferKey = "stage" | "copie";

export const STAGE_OFFER_ID = "stage_bac_blanc_terminale_2027_01";
export const STAGE_PATH = "/stage-bac-blanc-maths-terminale";
export const STAGE_CHECKOUT_PATH = `${STAGE_PATH}/inscription`;
export const STAGE_LABEL = "Stage Bac blanc Maths — Terminale spécialité";
export const STAGE_PRICE = 59;
export const STAGE_MAX_STUDENTS = 12;
export const STAGE_DATES_LABEL = "samedi 2 et dimanche 3 janvier 2027, de 10 h à 12 h";
export const STAGE_REGISTRATION_DEADLINE = {
  iso: "2027-01-01T18:00:00+01:00",
  label: "vendredi 1er janvier 2027 à 18 h (heure de Paris)",
} as const;
export const STAGE_START_ISO = "2027-01-02T10:00:00+01:00";
export const STAGE_END_ISO = "2027-01-03T12:00:00+01:00";
export const PACK_TERMINALE_STANDALONE_PRICE = PACK_REVISION_EXPRESS_PRICE;

export const COPIE_OFFER_ID = "copie_corrigee_maths";
export const COPIE_PATH = "/copie-corrigee-professeur-maths";
export const COPIE_LABEL = "Copie corrigée par un professeur de mathématiques";
export const COPIE_PRICE = 19;
export const COPIE_MAX_PAGES = 8;
export const COPIE_DELAY_LABEL = "3 jours ouvrés";

export const PAYMENT_PENDING_NOTE =
  "Le paiement en ligne ouvre dans les prochains jours ; tu ne paies rien maintenant.";

type TeacherOfferConfig = {
  key: TeacherOfferKey;
  offerId: string;
  label: string;
  path: string;
  price: number;
  paymentLink: string;
  eventStripe: string;
  eventEmail: string;
  stripeLabel: string;
  emailLabel: string;
  emailSubject: string;
  emailBody: string;
};

function config(key: TeacherOfferKey, paymentLink?: string): TeacherOfferConfig {
  if (key === "stage") {
    return {
      key,
      offerId: STAGE_OFFER_ID,
      label: STAGE_LABEL,
      path: STAGE_PATH,
      price: STAGE_PRICE,
      paymentLink: paymentLink ?? STAGE_CHECKOUT_PATH,
      eventStripe: "click_teacher_stage_stripe",
      eventEmail: "click_teacher_stage_email",
      stripeLabel: `Réserver ma place — ${STAGE_PRICE} €`,
      emailLabel: "Réserver ma place par e-mail",
      emailSubject: `Réservation — ${STAGE_LABEL} (2 et 3 janvier 2027)`,
      emailBody: [
        "Bonjour,",
        "",
        "Je souhaite réserver une place au stage Bac blanc Maths (Terminale spécialité).",
        "",
        "Prénom de l’élève :",
        "Classe :",
        "Je confirme que l’élève est disponible le samedi 2 et le dimanche 3 janvier 2027, de 10 h à 12 h (en visio) : oui",
        "",
        "Merci.",
      ].join("\n"),
    };
  }

  return {
    key,
    offerId: COPIE_OFFER_ID,
    label: COPIE_LABEL,
    path: COPIE_PATH,
    price: COPIE_PRICE,
    paymentLink: paymentLink ?? COPIE_PAYMENT_LINK,
    eventStripe: "click_teacher_copie_stripe",
    eventEmail: "click_teacher_copie_email",
    stripeLabel: `Faire corriger ma copie — ${COPIE_PRICE} €`,
    emailLabel: "Demander une correction par e-mail",
    emailSubject: "Demande de correction de copie par un professeur de mathématiques",
    emailBody: [
      "Bonjour,",
      "",
      "Je souhaite faire corriger une copie de mathématiques.",
      "",
      "Prénom de l’élève :",
      "Classe (Première ou Terminale) :",
      "",
      "Je joindrai la photo ou le PDF de la copie (8 pages au plus) et l’énoncé.",
      "",
      "Merci.",
    ].join("\n"),
  };
}

export function isStripeLink(link: string): boolean {
  return link.startsWith("https://buy.stripe.com/");
}

export type TeacherOfferCta =
  | {
      mode: "stripe";
      href: string;
      label: string;
      eventName: string;
      offerId: string;
      price: number;
      path: string;
    }
  | {
      mode: "email";
      href: string;
      label: string;
      eventName: string;
      offerId: string;
      price: number;
      path: string;
      note: string;
    };

// `paymentLink` n’est surchargé que par les tests, pour exercer les deux états.
export function resolveTeacherOfferCta(key: TeacherOfferKey, paymentLink?: string): TeacherOfferCta {
  const c = config(key, paymentLink);
  if (c.paymentLink === STAGE_CHECKOUT_PATH || isStripeLink(c.paymentLink)) {
    return {
      mode: "stripe",
      href: c.paymentLink,
      label: c.stripeLabel,
      eventName: c.eventStripe,
      offerId: c.offerId,
      price: c.price,
      path: c.path,
    };
  }
  return {
    mode: "email",
    href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(c.emailSubject)}&body=${encodeURIComponent(c.emailBody)}`,
    label: c.emailLabel,
    eventName: c.eventEmail,
    offerId: c.offerId,
    price: c.price,
    path: c.path,
    note: PAYMENT_PENDING_NOTE,
  };
}

export function isTeacherPaymentOpen(key: TeacherOfferKey): boolean {
  return resolveTeacherOfferCta(key).mode === "stripe";
}

export function isStageEnded(nowMs: number = Date.now()): boolean {
  return nowMs >= Date.parse(STAGE_END_ISO);
}

export function areStageRegistrationsClosed(nowMs = Date.now()): boolean {
  return nowMs >= Date.parse(STAGE_REGISTRATION_DEADLINE.iso);
}

export function stageJsonLd(closed = areStageRegistrationsClosed()) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: STAGE_LABEL,
    description: `Stage en visio, en direct, animé par un professeur de mathématiques : 2 séances de 2 h (${STAGE_DATES_LABEL}), ${STAGE_MAX_STUDENTS} élèves au maximum. Pack Révision Express Bac Maths 2027 inclus.`,
    startDate: STAGE_START_ISO,
    endDate: STAGE_END_ISO,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: { "@type": "VirtualLocation", url: absoluteUrl(STAGE_PATH) },
    inLanguage: "fr-FR",
    maximumAttendeeCapacity: STAGE_MAX_STUDENTS,
    organizer: { "@type": "Organization", name: LEGAL_ENTITY_NAME },
    ...(!closed && {
      offers: {
        "@type": "Offer",
        price: String(STAGE_PRICE),
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        availabilityEnds: STAGE_REGISTRATION_DEADLINE.iso,
        url: absoluteUrl(STAGE_PATH),
        seller: { "@type": "Organization", name: LEGAL_ENTITY_NAME },
      },
    }),
  };
}

export function copieJsonLd() {
  const open = isTeacherPaymentOpen("copie");
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: COPIE_LABEL,
    description: `Une copie de maths (Première ou Terminale, ${COPIE_MAX_PAGES} pages au plus) corrigée et annotée par un professeur de mathématiques, avec note indicative et trois priorités de travail, retournée par e-mail sous ${COPIE_DELAY_LABEL}.`,
    serviceType: "Correction de copie de mathématiques",
    provider: { "@type": "Organization", name: LEGAL_ENTITY_NAME },
    areaServed: "FR",
    offers: {
      "@type": "Offer",
      price: String(COPIE_PRICE),
      priceCurrency: "EUR",
      availability: open ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      url: absoluteUrl(COPIE_PATH),
      seller: { "@type": "Organization", name: LEGAL_ENTITY_NAME },
    },
  };
}

export function buildTeacherShareMessage(key: TeacherOfferKey): string {
  const c = config(key);
  const url = absoluteUrl(c.path);
  if (key === "stage") {
    return [
      `Bonjour, j’ai vu un stage Bac blanc de maths en visio pour la Terminale spécialité sur SprintMaths, animé par un professeur de mathématiques : ${STAGE_DATES_LABEL}, ${STAGE_MAX_STUDENTS} élèves au maximum.`,
      `${STAGE_PRICE} € en une fois, Pack Révision Express inclus, remboursement intégral sur simple demande jusqu’au début de la première séance.`,
      `Clôture des inscriptions le ${STAGE_REGISTRATION_DEADLINE.label}.`,
      `Voici la page avec tout le détail : ${url}`,
    ].join("\n");
  }
  return [
    `Bonjour, j’ai vu qu’on peut faire corriger une copie de maths par un professeur de mathématiques sur SprintMaths : copie annotée, note indicative et trois priorités de travail sous ${COPIE_DELAY_LABEL}.`,
    `${COPIE_PRICE} € par copie, remboursement intégral tant que la copie corrigée n’a pas été envoyée.`,
    `Voici la page avec tout le détail : ${url}`,
  ].join("\n");
}

export function buildTeacherShareLinks(key: TeacherOfferKey) {
  const message = buildTeacherShareMessage(key);
  const subject = `${config(key).label} — SprintMaths`;
  return {
    message,
    whatsappHref: `https://wa.me/?text=${encodeURIComponent(message)}`,
    smsHref: `sms:?&body=${encodeURIComponent(message)}`,
    emailHref: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
  };
}
