import type { VerifiedPurchase } from "@/lib/purchase";
import { canTrack, hasAudienceConsent, subscribeToAudienceConsent } from "@/lib/audienceConsent";
import { trackEvent } from "@/lib/tracking";
import { initializeQaTracking } from "@/lib/qaTracking";
import { getStorageItem, setStorageItem } from "@/lib/storageKeys";

// Empreinte renvoyée par /api/stripe/purchase (voir purchaseFingerprint.ts) : l'identifiant de
// session Stripe lui-même n'arrive jamais ici, ni dans le stockage local, ni dans la mesure.
const TRANSACTION_ID_PATTERN = /^[a-f0-9]{16}$/;

const sent = new Set<string>();

subscribeToAudienceConsent(() => {
  if (sent.size && !hasAudienceConsent()) sent.clear();
});

export function trackVerifiedPurchase(purchase: VerifiedPurchase) {
  if (!canTrack() ||
    !purchase || !TRANSACTION_ID_PATTERN.test(purchase.transaction_id) ||
    !Number.isFinite(purchase.value) || purchase.value <= 0 ||
    !/^[A-Z]{3}$/.test(purchase.currency)) return false;
  let previous: string[] = [];
  try {
    const stored = JSON.parse(getStorageItem("verifiedPurchases") || "[]");
    if (Array.isArray(stored)) previous = stored.filter((value) => typeof value === "string");
  } catch { /* Storage can be unavailable; GA4 also deduplicates transaction_id. */ }
  if (sent.has(purchase.transaction_id) || previous.includes(purchase.transaction_id)) return false;
  if (purchase.traffic_type === "internal") {
    initializeQaTracking(true);
  }
  if (!trackEvent("purchase", {
    transaction_id: purchase.transaction_id,
    value: purchase.value,
    currency: purchase.currency,
    ...(purchase.offer ? { offer: purchase.offer } : {}),
    ...(purchase.traffic_type ? { traffic_type: purchase.traffic_type } : {}),
    source_page: "/merci",
    payment_provider: "stripe",
  })) return false;
  sent.add(purchase.transaction_id);
  setStorageItem("verifiedPurchases", JSON.stringify([...previous, purchase.transaction_id].slice(-50)));
  return true;
}
