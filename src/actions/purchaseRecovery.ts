"use server";

import { headers } from "next/headers";
import {
  recoverPurchase,
  resendPurchaseEmail,
  type RecoveredPurchase,
  type ResendPurchaseEmailResult,
} from "@/lib/purchaseRecovery";

// Limiteur par adresse IP, en mémoire d'instance (même principe que l'activation des codes).
// Ce limiteur est par instance serverless : il ne borne rien de durable. Les vraies bornes du renvoi d'e-mail
// sont par code et en base (délai de 2 minutes et 5 renvois au total : voir claimAccessCodeManualResend).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_CALLS_PER_WINDOW = 30;
const callStore = new Map<string, { count: number; resetAt: number }>();

async function isRateLimited(scope: string) {
  let key = "unknown";
  try {
    const headerStore = await headers();
    key =
      headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headerStore.get("x-real-ip") ||
      "unknown";
  } catch {
    // Pas de contexte de requête : clé commune.
  }

  const now = Date.now();
  if (callStore.size > 1000) {
    for (const [storedKey, entry] of callStore) {
      if (entry.resetAt <= now) callStore.delete(storedKey);
    }
  }
  const storeKey = `${scope}:${key}`;
  const current = callStore.get(storeKey);
  if (!current || current.resetAt <= now) {
    callStore.set(storeKey, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (current.count >= MAX_CALLS_PER_WINDOW) {
    return true;
  }
  current.count += 1;
  return false;
}

export async function recoverPurchaseAccess(sessionId: string): Promise<RecoveredPurchase> {
  if (await isRateLimited("recover")) {
    return { status: "unavailable" };
  }
  return recoverPurchase(sessionId);
}

export async function resendPurchaseAccessEmail(sessionId: string): Promise<ResendPurchaseEmailResult> {
  if (await isRateLimited("resend")) {
    return { status: "too_soon" };
  }
  return resendPurchaseEmail(sessionId);
}
