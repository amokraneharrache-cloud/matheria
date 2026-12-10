export const GA4_MEASUREMENT_ID = "G-761C7Z47JG";

const DEFAULT_GOOGLE_CONSENT = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};

export const GOOGLE_CONSENT_BOOTSTRAP = `
  window.dataLayer = window.dataLayer || [];
  (function () { window.dataLayer.push(arguments); })(
    "consent", "default", ${JSON.stringify(DEFAULT_GOOGLE_CONSENT)}
  );
`;

declare global {
  interface Window {
    dataLayer?: (Record<string, unknown> | IArguments)[];
    "ga-disable-G-761C7Z47JG"?: boolean;
  }
}

export function isGoogleConsentDefault(entry: unknown) {
  return typeof entry === "object" && entry !== null
    && 0 in entry && entry[0] === "consent"
    && 1 in entry && entry[1] === "default";
}

export function pushGoogleTagCommand(...args: unknown[]) {
  if (typeof window === "undefined") return;
  window.dataLayer ??= [];
  // Google tag commands use an Arguments object in the same queue as GTM events.
  void args;
  // eslint-disable-next-line prefer-rest-params -- Google tag requires its documented Arguments queue.
  window.dataLayer.push(arguments);
}

export function disableGoogleAnalytics() {
  window[`ga-disable-${GA4_MEASUREMENT_ID}`] = true;
}
