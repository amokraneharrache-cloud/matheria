"use client";

import { useSyncExternalStore } from "react";
import { canTrack, getConsentStatus, getStoredConsentStatus, subscribeToAudienceConsent } from "@/lib/audienceConsent";

export function useTrackingConsent() {
  return useSyncExternalStore(subscribeToAudienceConsent, getConsentStatus, () => "loading" as const);
}

export function useStoredTrackingConsent() {
  return useSyncExternalStore(subscribeToAudienceConsent, getStoredConsentStatus, () => "loading" as const);
}

export function useAudienceTracking() {
  return useSyncExternalStore(subscribeToAudienceConsent, canTrack, () => false);
}
