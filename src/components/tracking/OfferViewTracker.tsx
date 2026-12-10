"use client";

import { useCallback, useRef } from "react";
import { useTrackingImpression } from "@/components/tracking/useTrackingImpression";
import { trackViewOffer } from "@/lib/tracking";

type OfferViewTrackerProps = {
  sourcePage: string;
  offer: string;
  price: number;
  currency: string;
  ctaLocation: string;
};

export function OfferViewTracker({
  sourcePage,
  offer,
  price,
  currency,
  ctaLocation,
}: OfferViewTrackerProps) {
  const markerRef = useRef<HTMLSpanElement>(null);

  const report = useCallback(() => trackViewOffer({
    source_page: sourcePage,
    offer,
    price,
    currency,
    cta_location: ctaLocation,
  }), [ctaLocation, currency, offer, price, sourcePage]);

  useTrackingImpression(markerRef, report, 0.1);

  return (
    <span
      ref={markerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    />
  );
}
