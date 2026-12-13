"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useAudienceTracking } from "@/components/tracking/useTrackingConsent";

export function useTrackingImpression(
  ref: RefObject<HTMLElement | null>,
  report: () => boolean,
  threshold: number,
) {
  const tracking = useAudienceTracking();
  const reported = useRef<(() => boolean) | null>(null);

  useEffect(() => {
    const target = ref.current;
    if (!tracking || !target || reported.current === report) return;

    function send() {
      if (reported.current === report) return true;
      if (!report()) return false;
      reported.current = report;
      return true;
    }

    if (!("IntersectionObserver" in window)) {
      send();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting) && send()) observer.disconnect();
    }, { threshold });

    observer.observe(target);
    return () => observer.disconnect();
  }, [ref, report, threshold, tracking]);
}
