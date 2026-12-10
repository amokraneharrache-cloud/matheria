"use client";

import { useEffect } from "react";
import { useAudienceTracking } from "@/components/tracking/useTrackingConsent";
import { canTrack, subscribeToAudienceConsent } from "@/lib/audienceConsent";
import { readPurchaseReturn } from "@/lib/purchaseReturn";
import { trackVerifiedPurchase } from "@/lib/purchaseTracking";

export function PurchaseTracker() {
  const tracking = useAudienceTracking();

  useEffect(() => {
    const sessionId = readPurchaseReturn();
    if (!sessionId || !tracking || !canTrack()) return;

    const controller = new AbortController();
    const unsubscribe = subscribeToAudienceConsent(() => {
      if (!canTrack()) controller.abort();
    });

    async function verify() {
      try {
        const response = await fetch("/api/stripe/purchase", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok || controller.signal.aborted) return;
        const result = await response.json();
        if (result.verified === true && !controller.signal.aborted) {
          trackVerifiedPurchase(result.purchase);
        }
      } catch {
        // Measurement must never prevent a customer from activating their access.
      }
    }

    void verify();

    return () => {
      unsubscribe();
      controller.abort();
    };
  }, [tracking]);

  return null;
}
