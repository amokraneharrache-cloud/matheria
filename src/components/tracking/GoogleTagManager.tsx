"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTrackingConsent } from "@/components/tracking/useTrackingConsent";
import {
  canTrack,
  getTrackingMode,
  hasAudienceConsent,
  hasGoogleScript,
  observeAudienceConsent,
  refreshAudienceConsent,
  registerGoogleScript,
} from "@/lib/audienceConsent";
import { isGoogleConsentDefault, pushGoogleTagCommand } from "@/lib/googleTag";
import { readPurchaseReturn } from "@/lib/purchaseReturn";
import { initializeQaTracking } from "@/lib/qaTracking";
import { trackPageView } from "@/lib/tracking";
import { captureUtmContext } from "@/lib/utm";

function loadGoogleTagManager() {
  const id = process.env.NEXT_PUBLIC_GTM_ID;
  const mode = getTrackingMode();
  const queue = window.dataLayer;
  if (!queue || !isGoogleConsentDefault(queue[0])) return;
  if (!id || (mode !== "gtm-ready" && mode !== "ads-ready")
    || hasGoogleScript() || !hasAudienceConsent()) return;

  initializeQaTracking();
  pushGoogleTagCommand("consent", "update", { analytics_storage: "granted" });
  queue.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const script = document.createElement("script");
  script.id = "sprintmaths-gtm";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
  registerGoogleScript(script);
}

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
