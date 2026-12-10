import { canTrack } from "@/lib/audienceConsent";
import { getStorageItem, setStorageItem, storageKeys } from "@/lib/storageKeys";

export const UTM_STORAGE_KEY = storageKeys.utmContext;

export type StoredTouch = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  landing_page: string;
};

export type UtmContext = {
  firstTouch: (StoredTouch & { created_at: string }) | null;
  lastTouch: (StoredTouch & { updated_at: string }) | null;
};

export type UtmEventParams = Pick<
  StoredTouch,
  "utm_source" | "utm_medium" | "utm_campaign" | "utm_content" | "utm_term"
>;

const TRACKING_QUERY_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

function sanitizeQueryValue(value: string | null) {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 160) : undefined;
}

function getStoredUtmContext(): UtmContext {
  const raw = getStorageItem("utmContext");

  if (!raw) {
    return { firstTouch: null, lastTouch: null };
  }

  try {
    const parsed = JSON.parse(raw) as UtmContext;
    return {
      firstTouch: parsed.firstTouch ?? null,
      lastTouch: parsed.lastTouch ?? null,
    };
  } catch {
    return { firstTouch: null, lastTouch: null };
  }
}

export function captureUtmContext() {
  if (!canTrack()) {
    return;
  }

  const searchParams = new URLSearchParams(window.location.search);
  const touch: Partial<StoredTouch> = {};

  for (const key of TRACKING_QUERY_KEYS) {
    const value = sanitizeQueryValue(searchParams.get(key));
    if (value) {
      touch[key] = value;
    }
  }

  const hasTrackingParam = Object.keys(touch).length > 0;
  if (!hasTrackingParam) {
    return;
  }

  const now = new Date().toISOString();
  const landingPage = window.location.pathname || "/";
  const stored = getStoredUtmContext();
  const nextTouch = {
    ...touch,
    landing_page: landingPage,
  } as StoredTouch;

  const nextContext: UtmContext = {
    firstTouch:
      stored.firstTouch ??
      {
        ...nextTouch,
        created_at: now,
      },
    lastTouch: {
      ...nextTouch,
      updated_at: now,
    },
  };

  setStorageItem("utmContext", JSON.stringify(nextContext));
}

export function getStoredUtmEventParams(): UtmEventParams {
  if (!canTrack()) return {};

  const context = getStoredUtmContext();
  const source = context.lastTouch ?? context.firstTouch;

  if (!source) {
    return {};
  }

  return {
    utm_source: source.utm_source,
    utm_medium: source.utm_medium,
    utm_campaign: source.utm_campaign,
    utm_content: source.utm_content,
    utm_term: source.utm_term,
  };
}
