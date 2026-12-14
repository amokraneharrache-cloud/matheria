import "server-only";

import { sendInternalAlertEmail } from "@/lib/email/resend";
import { truncateSessionId } from "@/lib/stripeSession";
import type { OfferId } from "@/lib/serverOffers";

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

/**
 * Prévient l'équipe (contact@sprintmaths.com) d'un paiement dont l'accès n'est pas livré.
 * Ne lève jamais et ne dépasse pas ALERT_TIMEOUT_MS : un webhook ne doit jamais échouer à cause d'elle.
 * Sujet sans donnée client ; l'adresse de l'acheteur n'est que dans le corps.
 */
export async function alertPurchaseIssue(params: {
  kind: PurchaseAlertKind;
  stripeSessionId: string;
  offerId: OfferId | null;
  detail?: string;
  customerEmail?: string | null;
}): Promise<boolean> {
  try {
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

    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<"timeout">((resolve) => {
      timer = setTimeout(() => resolve("timeout"), ALERT_TIMEOUT_MS);
    });
    try {
      const outcome = await Promise.race([
        sendInternalAlertEmail({ subject, text: lines.join("\n") }),
        timeout,
      ]);
      if (outcome === "timeout" || outcome.error) {
        console.error("purchase_alert_failed", { kind: params.kind, reason: outcome === "timeout" ? "timeout" : "provider_error" });
        return false;
      }
      return true;
    } finally {
      if (timer) clearTimeout(timer);
    }
  } catch {
    console.error("purchase_alert_failed", { kind: params.kind, reason: "exception" });
    return false;
  }
}
