"use client";

import { useSyncExternalStore } from "react";
import { canTrack, getConsentStatus, getStoredConsentStatus, isInternalDevice, subscribeToAudienceConsent } from "@/lib/audienceConsent";

export function useTrackingConsent() {
  return useSyncExternalStore(subscribeToAudienceConsent, getConsentStatus, () => "loading" as const);
}

export function useStoredTrackingConsent() {
  return useSyncExternalStore(subscribeToAudienceConsent, getStoredConsentStatus, () => "loading" as const);
}

export function useAudienceTracking() {
  return useSyncExternalStore(subscribeToAudienceConsent, canTrack, () => false);
}

export function useInternalDevice() {
  return useSyncExternalStore(subscribeToAudienceConsent, isInternalDevice, () => false);
}
