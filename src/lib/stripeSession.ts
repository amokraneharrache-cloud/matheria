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

// Lit un champ personnalisé Stripe Checkout (`custom_fields`) de façon résiliente :
// cherche d'abord un libellé ou une clé correspondant à `hintPattern`, puis se rabat
// sur le premier champ personnalisé renseigné si le lien n'en porte qu'un.
export function getCheckoutCustomFieldValue(
  session: Pick<Stripe.Checkout.Session, "custom_fields">,
  hintPattern?: RegExp,
): string | null {
  const fields = session.custom_fields;
  if (!Array.isArray(fields) || fields.length === 0) {
    return null;
  }

  const readValue = (
    field: NonNullable<Stripe.Checkout.Session["custom_fields"]>[number],
  ): string | null => {
    const raw =
      field.text?.value ??
      field.dropdown?.value ??
      field.numeric?.value ??
      null;
    if (typeof raw !== "string") {
      return null;
    }
    const trimmed = raw.trim();
    return trimmed || null;
  };

  if (hintPattern) {
    for (const field of fields) {
      const labelText = field.label?.custom ?? "";
      if (hintPattern.test(labelText) || hintPattern.test(field.key ?? "")) {
        const value = readValue(field);
        if (value) {
          return value;
        }
      }
    }
  }

  for (const field of fields) {
    const value = readValue(field);
    if (value) {
      return value;
    }
  }

  return null;
}
