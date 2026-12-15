import { createHash } from "node:crypto";

// L'identifiant de session Stripe (`cs_live_…`) vaut preuve d'achat : il ouvre `/merci` et peut
// faire réafficher le code. Il ne doit donc jamais partir vers la mesure (GTM/GA4), ni être stocké
// en clair dans le navigateur. La mesure reçoit à la place cette empreinte stable (16 premiers
// caractères hexadécimaux d'un SHA-256), identique côté navigateur (`/api/stripe/purchase`) et côté
// serveur (webhook) pour que GA4 dédoublonne le même achat.
export const PURCHASE_TRANSACTION_ID_PATTERN = /^[a-f0-9]{16}$/;

export function purchaseTransactionId(stripeSessionId: string): string {
  return createHash("sha256").update(`sprintmaths:${stripeSessionId}`).digest("hex").slice(0, 16);
}
