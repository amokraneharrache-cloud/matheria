import { getTrackingMode, hasAudienceConsent, hasGoogleScript, registerGoogleScript } from "@/lib/audienceConsent";
import { isGoogleConsentDefault, pushGoogleTagCommand } from "@/lib/googleTag";
import { initializeQaTracking } from "@/lib/qaTracking";

export function canTrackPageView(pathname: string) {
  return !(
    /^\/(app|admin|api)(\/|$)/.test(pathname) ||
    pathname === "/merci" ||
    pathname === "/connexion" ||
    pathname === "/acces" ||
    pathname === "/desinscription"
  );
}

export function loadGoogleTagManager() {
  const id = process.env.NEXT_PUBLIC_GTM_ID;
  const mode = getTrackingMode();
  if (!id || (mode !== "gtm-ready" && mode !== "ads-ready")
    || hasGoogleScript() || !hasAudienceConsent()) return;

  const queue = window.dataLayer;
  // Browser extensions can write entries before Next executes our bootstrap.
  if (!queue?.some(isGoogleConsentDefault)) return;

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
