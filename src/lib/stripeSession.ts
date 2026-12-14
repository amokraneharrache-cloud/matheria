import type Stripe from "stripe";

export function normalizeEmail(email?: string | null) {
  const trimmed = email?.trim().toLowerCase();
  return trimmed || null;
}

// Adresse saisie au paiement (source de vérité pour envoyer le code d'accès).
export function getCustomerEmail(session: Pick<Stripe.Checkout.Session, "customer_details" | "customer_email">) {
  const stripeEmail = normalizeEmail(session.customer_details?.email || session.customer_email);
  if (stripeEmail) {
    return stripeEmail;
  }

  if (process.env.NODE_ENV !== "production") {
    return normalizeEmail(process.env.SPRINTMATHS_TEST_CUSTOMER_EMAIL);
  }

  return null;
}

export function maskEmail(email: string | null | undefined) {
  if (!email) {
    return null;
  }
  const at = email.indexOf("@");
  if (at < 1) {
    return null;
  }
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  return `${local[0]}${"*".repeat(Math.min(Math.max(local.length - 1, 2), 6))}@${domain}`;
}

// Identifiant de session tronqué pour les alertes : assez pour le retrouver dans Stripe,
// jamais l'identifiant complet (qui sert de preuve d'achat sur /merci).
export function truncateSessionId(sessionId: string) {
  const trimmed = sessionId.trim();
  return trimmed.length > 16 ? `${trimmed.slice(0, 16)}…` : trimmed;
}
