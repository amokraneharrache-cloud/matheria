import "server-only";

import { buildTeacherEmailIdempotencyKey, sendInternalAlertEmail } from "@/lib/email/resend";
import { truncateSessionId } from "@/lib/stripeSession";
import type { AnyOfferId } from "@/lib/serverOffers";
import { STAGE_MAX_STUDENTS } from "@/lib/teacherOffers";

export type PurchaseAlertKind =
  | "access_code_not_created"
  | "access_email_failed"
  | "unknown_payment_link";

const SUBJECTS: Record<PurchaseAlertKind, string> = {
  access_code_not_created: "Paiement reçu sans code d'accès créé",
  access_email_failed: "Paiement reçu : e-mail du code d'accès en échec",
  unknown_payment_link: "Paiement reçu via un lien Stripe inconnu (accès créé)",
};

const ALERT_TIMEOUT_MS = 4000;

function safeToken(value: string | null | undefined, max = 80) {
  return (value ?? "").replace(/[^A-Za-z0-9_.:@+\- ]/g, "?").slice(0, max);
}

// Préserve les accents français (prénoms, classes) tout en neutralisant retours à la ligne et caractères de contrôle.
function safeFieldText(value: string | null | undefined, max = 120) {
  return (value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

async function sendBoundedAlert(params: {
  logTag: string;
  subject: string;
  text: string;
  idempotencyKey?: string;
}): Promise<boolean> {
  try {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<"timeout">((resolve) => {
      timer = setTimeout(() => resolve("timeout"), ALERT_TIMEOUT_MS);
    });
    try {
      const outcome = await Promise.race([
        sendInternalAlertEmail({
          subject: params.subject,
          text: params.text,
          idempotencyKey: params.idempotencyKey,
        }),
        timeout,
      ]);
      if (outcome === "timeout" || outcome.error) {
        console.error(params.logTag, {
          reason: outcome === "timeout" ? "timeout" : "provider_error",
        });
        return false;
      }
      return true;
    } finally {
      if (timer) clearTimeout(timer);
    }
  } catch {
    console.error(params.logTag, { reason: "exception" });
    return false;
  }
}

/**
 * Prévient l'équipe (contact@sprintmaths.com) d'un paiement dont l'accès n'est pas livré.
 * Ne lève jamais et ne dépasse pas ALERT_TIMEOUT_MS : un webhook ne doit jamais échouer à cause d'elle.
 * Sujet sans donnée client ; l'adresse de l'acheteur n'est que dans le corps.
 */
export async function alertPurchaseIssue(params: {
  kind: PurchaseAlertKind;
  stripeSessionId: string;
  offerId: AnyOfferId | null;
  detail?: string;
  customerEmail?: string | null;
}): Promise<boolean> {
  const shortId = truncateSessionId(params.stripeSessionId);
  const subject = `[SprintMaths] ${SUBJECTS[params.kind]} — ${safeToken(params.offerId ?? "offre inconnue")} — ${shortId}`;
  const lines = [
    SUBJECTS[params.kind],
    "",
    `Heure : ${new Date().toISOString()}`,
    `Offre : ${safeToken(params.offerId ?? "non déterminée")}`,
    `Session Stripe (tronquée) : ${shortId}`,
    params.detail ? `Détail : ${safeToken(params.detail, 200)}` : null,
    params.customerEmail ? `Acheteur : ${safeToken(params.customerEmail, 120)}` : null,
    "",
    "À faire : retrouver le paiement dans Stripe (Paiements, heure ci-dessus) et vérifier que l'acheteur a bien reçu un code ;",
    "au besoin, il peut le récupérer sur la page /merci de son retour de paiement (bouton « Renvoyer l'e-mail »).",
  ].filter((line): line is string => line !== null);

  return sendBoundedAlert({
    logTag: `purchase_alert_failed:${params.kind}`,
    subject,
    text: lines.join("\n"),
  });
}

/**
 * Alerte interne à chaque nouvelle inscription payée au stage Bac blanc (2–3 janvier 2027).
 * Ne lève jamais et ne dépasse pas ALERT_TIMEOUT_MS ; sujet sans donnée client.
 */
export async function alertStageRegistration(params: {
  stripeSessionId: string;
  studentFirstName: string | null;
  customerEmail: string;
  paidCount: number | null;
  hasExistingTerminaleAccess: boolean;
  timestamp: string;
}): Promise<boolean> {
  const shortId = truncateSessionId(params.stripeSessionId);
  const subject = "[SprintMaths] Nouvelle inscription au stage du 2–3 janvier";
  const firstName = safeFieldText(params.studentFirstName, 80) || "non renseigné";
  const lines = [
    "Nouvelle inscription au stage du 2–3 janvier",
    "",
    `Heure : ${safeFieldText(params.timestamp, 40)}`,
    `Prénom de l'élève : ${firstName}`,
    `Acheteur : ${safeFieldText(params.customerEmail, 120)}`,
    params.paidCount !== null
      ? `Inscrits payés connus : ${params.paidCount} / ${STAGE_MAX_STUDENTS}`
      : null,
    `Accès Pack Terminale : ${
      params.hasExistingTerminaleAccess
        ? "déjà actif (aucun nouveau code créé)"
        : "code créé pour cet achat"
    }`,
    `Session Stripe (tronquée) : ${shortId}`,
  ].filter((line): line is string => line !== null);

  return sendBoundedAlert({
    logTag: "stage_registration_alert_failed",
    subject,
    text: lines.join("\n"),
    idempotencyKey: buildTeacherEmailIdempotencyKey("stage-alert", params.stripeSessionId),
  });
}

/**
 * Alerte interne à chaque paiement d'une copie à corriger.
 * Ne lève jamais et ne dépasse pas ALERT_TIMEOUT_MS ; sujet sans donnée client.
 */
export async function alertCopieOrder(params: {
  stripeSessionId: string;
  declaredClass: string | null;
  customerEmail: string;
  timestamp: string;
}): Promise<boolean> {
  const shortId = truncateSessionId(params.stripeSessionId);
  const subject = "[SprintMaths] Nouvelle copie à corriger";
  const classe = safeFieldText(params.declaredClass, 80) || "non renseignée";
  const lines = [
    "Nouvelle copie à corriger",
    "",
    `Heure : ${safeFieldText(params.timestamp, 40)}`,
    `Classe déclarée : ${classe}`,
    `Acheteur : ${safeFieldText(params.customerEmail, 120)}`,
    `Session Stripe (tronquée) : ${shortId}`,
  ];

  return sendBoundedAlert({
    logTag: "copie_order_alert_failed",
    subject,
    text: lines.join("\n"),
    idempotencyKey: buildTeacherEmailIdempotencyKey("copie-alert", params.stripeSessionId),
  });
}

/**
 * Alerte interne lors du remboursement d'une copie corrigée.
 * Ne lève jamais et ne dépasse pas ALERT_TIMEOUT_MS ; sujet sans donnée client.
 */
export async function alertCopieRefund(params: {
  paymentIntentId: string;
  stripeSessionId?: string | null;
  declaredClass?: string | null;
  customerEmail?: string | null;
  timestamp: string;
}): Promise<boolean> {
  const shortId = params.stripeSessionId ? truncateSessionId(params.stripeSessionId) : null;
  const subject = "[SprintMaths] Copie remboursée";
  const classe = safeFieldText(params.declaredClass, 80) || "non renseignée";
  const lines = [
    "Copie remboursée",
    "",
    `Heure : ${safeFieldText(params.timestamp, 40)}`,
    `Classe déclarée : ${classe}`,
    params.customerEmail ? `Acheteur : ${safeFieldText(params.customerEmail, 120)}` : null,
    `Paiement Stripe : ${safeToken(params.paymentIntentId, 80)}`,
    shortId ? `Session Stripe (tronquée) : ${shortId}` : null,
  ].filter((line): line is string => line !== null);

  return sendBoundedAlert({
    logTag: "copie_refund_alert_failed",
    subject,
    text: lines.join("\n"),
    idempotencyKey: buildTeacherEmailIdempotencyKey("copie-refund-alert", params.paymentIntentId),
  });
}
