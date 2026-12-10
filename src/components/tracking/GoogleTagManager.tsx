"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTrackingConsent } from "@/components/tracking/useTrackingConsent";
import { canTrack, observeAudienceConsent, refreshAudienceConsent } from "@/lib/audienceConsent";
import { loadGoogleTagManager } from "@/lib/googleTagManager";
import { readPurchaseReturn } from "@/lib/purchaseReturn";
import { trackPageView } from "@/lib/tracking";
import { captureUtmContext } from "@/lib/utm";

function canTrackPageView(pathname: string) {
  return !(
    pathname.startsWith("/app") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname === "/merci" ||
    pathname === "/connexion" ||
    pathname === "/acces"
  );
}

export function GoogleTagManager() {
  const pathname = usePathname();
  const consent = useTrackingConsent();
  const lastMeasuredPath = useRef<string | null>(null);

  useEffect(observeAudienceConsent, []);

  useEffect(() => {
    readPurchaseReturn();
    refreshAudienceConsent();
  }, [pathname]);

  useEffect(() => {
    if (consent !== "granted") {
      lastMeasuredPath.current = null;
      return;
    }

    loadGoogleTagManager();
    if (!canTrack() || lastMeasuredPath.current === pathname) return;

    lastMeasuredPath.current = pathname;
    if (pathname !== "/merci") captureUtmContext();
    // The existing container's Google tag can send its own page_view. Keep
    // this event in the application queue until that automatic view is disabled.
    if (canTrackPageView(pathname)) trackPageView({ source_page: pathname });
  }, [consent, pathname]);

  return null;
}
