"use client";

import { useSyncExternalStore } from "react";
import { canTrack, getConsentStatus, subscribeToAudienceConsent } from "@/lib/audienceConsent";

export function useTrackingConsent() {
  return useSyncExternalStore(subscribeToAudienceConsent, getConsentStatus, () => "loading" as const);
}

export function useAudienceTracking() {
  return useSyncExternalStore(subscribeToAudienceConsent, canTrack, () => false);
}
