import { getStoredUtmEventParams } from "@/lib/utm";
import { GA4_MEASUREMENT_ID, initializeQaTracking, pushGoogleTagCommand } from "@/lib/qaTracking";
import {
  getStorageItem,
  setStorageItem,
  storageKeys,
} from "@/lib/storageKeys";

export const TRACKING_DEBUG_KEY = storageKeys.trackingDebug;
export const TRACKING_PREFERENCE_KEY = storageKeys.trackingPreference;

export type TrackingMode = "off" | "internal" | "gtm-ready" | "ads-ready";

export type SprintMathsEventName =
  | "page_view"
  | "click_diagnostic"
  | "click_exercises"
  | "click_offer"
  | "click_access_activation"
  | "click_parent_pillar"
  | "click_share_parent"
  | "click_practice_local_result"
  | "click_plan_next_test_configure"
  | "click_plan_next_test_task"
  | "stripe_click"
  | "diagnostic_start"
  | "diagnostic_cta_click"
  | "diagnostic_complete"
  | "diagnostic_result_view"
  | "diagnostic_email_request"
  | "diagnostic_resource_click"
  | "click_lead_magnet_planning"
  | "click_lead_magnet_premiere"
  | "email_optin"
  | "lead_magnet_request"
  | "lead_magnet_view"
  | "lead_magnet_download"
  | "click_planning_diagnostic"
  | "click_planning_typebac"
  | "click_planning_subjects"
  | "click_planning_offer"
  | "click_planning_success_diagnostic"
  | "click_planning_success_subjects"
  | "click_planning_success_typebac"
  | "click_planning_success_offer"
  | "click_typebac_free_exercise"
  | "click_typebac_subjects_page"
  | "click_typebac_demo_start"
  | "click_typebac_demo_subjects"
  | "click_typebac_demo_planning"
  | "click_typebac_demo_diagnostic"
  | "click_typebac_demo_offer"
  | "free_exercise_step_reveal"
  | "click_typebac_diagnostic"
  | "click_typebac_planning"
  | "click_typebac_offer"
  | "click_typebac_stripe"
  | "click_subjects_typebac_start"
  | "click_subjects_typebac_planning"
  | "click_subjects_typebac_diagnostic"
  | "click_subjects_typebac_offer"
  | "click_subjects_cluster_exercise"
  | "click_subjects_chapter_table"
  | "click_subjects_page_anchor"
  | "click_subject_complete_typebac_start"
  | "click_subject_complete_chapter_link"
  | "click_subject_complete_planning"
  | "click_subject_complete_diagnostic"
  | "click_subject_complete_offer"
  | "click_subject_complete_2_typebac_start"
  | "click_subject_complete_2_chapter_link"
  | "click_subject_complete_2_planning"
  | "click_subject_complete_2_diagnostic"
  | "click_subject_complete_2_offer"
  | "click_subject_complete_2_first_subject"
  | "free_exercise_start"
  | "free_exercise_complete"
  | "purchase"
  | "access_code_created"
  | "account_created"
  | "first_session_start"
  | "session_complete"
  | "refund_request"
  | "sprintmaths_page_view"
  | "sprintmaths_diagnostic_started"
  | "sprintmaths_diagnostic_completed"
  | "sprintmaths_lead"
  | "sprintmaths_view_offer"
  | "sprintmaths_initiate_checkout"
  | "sprintmaths_complete_registration"
  | "urgency_banner_click"
  | "click_article_planning_cta"
  | "click_article_diagnostic_cta"
  | "click_article_typebac_cta"
  | "click_article_offer_cta"
  | "click_internal_suites_cluster"
  | "click_internal_limites_cluster"
  | "click_internal_derivation_cluster"
  | "click_internal_logarithme_cluster"
  | "click_internal_integrales_cluster"
  | "click_internal_probabilites_cluster"
  | "click_internal_geometrie_cluster"
  | "click_internal_subjects_typebac"
  | "click_chapter_exercise_cta"
  | "click_chapter_method_cta"
  | "click_chapter_subjects_cta"
  | "click_chapter_planning_cta"
  | "click_chapter_diagnostic_cta"
  | "click_method_chapter_exercises"
  | "click_method_chapter_program"
  | "click_method_chapter_typebac"
  | "click_method_chapter_subjects"
  | "click_method_chapter_planning"
  | "click_method_chapter_diagnostic"
  | "click_exercise_chapter_typebac"
  | "click_exercise_chapter_subjects"
  | "click_exercise_chapter_method"
  | "click_exercise_chapter_planning"
  | "click_exercise_chapter_diagnostic"
  | "click_exercise_chapter_offer"
  | "free_chapter_exercise_reveal"
  | "click_bac2027_diagnostic"
  | "click_bac2027_exercises"
  | "click_bac2027_stripe"
  | "click_bac2027_offer"
  | "click_pack_premiere_offer"
  | "click_pack_premiere_stripe"
  // Conservés pour la compatibilité avec l'historique analytics. Ne plus émettre.
  | "bac2026_primary_cta_click"
  | "bac2026_secondary_cta_click"
  | "guarantee_view"
  | "faq_expand"
  | "pricing_cta_click";

export type TrackingParams = {
  event_name?: string;
  anchor?: string;
  chapter?: string;
  cluster?: string;
  destination_page?: string;
  demo?: string;
  exam_goal?: string;
  topic?: string;
  days_left?: number;
  day?: number;
  task_type?: string;
  intent?: string;
  level?: string;
  offer?: string;
  price?: number;
  value?: number;
  transaction_id?: string;
  placement?: string;
  traffic_type?: string;
  subject?: string;
  part?: string;
  currency?: string;
  coupon_code?: string;
  cta_location?: string;
  faq_question?: string;
  lead_magnet?: string;
  link_type?: string;
  /** "true" | "false" — opt-in marketing. Booléen non identifiant, jamais de PII. */
  marketing_consent?: string;
  payment_provider?: string;
  source_page?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  timestamp?: string;
};

export type TrackingPreference = {
  trackingDisabled: boolean;
  updatedAt: string;
};

type DataLayerEvent = TrackingParams & {
  event: string;
  event_name: string;
  timestamp: string;
};

declare global {
  interface Window {
    dataLayer?: (DataLayerEvent | IArguments)[];
  }
}

const ALLOWED_STRING_PARAMS = [
  "event_name",
  "transaction_id",
  "placement",
  "traffic_type",
  "anchor",
  "chapter",
  "cluster",
  "destination_page",
  "demo",
  "exam_goal",
  "topic",
  "task_type",
  "intent",
  "level",
  "offer",
  "currency",
  "coupon_code",
  "cta_location",
  "faq_question",
  "lead_magnet",
  "link_type",
  "marketing_consent",
  "payment_provider",
  "subject",
  "part",
  "source_page",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "timestamp",
] as const;

export function getTrackingMode(): TrackingMode {
  const mode = process.env.NEXT_PUBLIC_TRACKING_MODE;

  if (
    mode === "internal" ||
    mode === "gtm-ready" ||
    mode === "ads-ready" ||
    mode === "off"
  ) {
    return mode;
  }

  return "off";
}

function getTrackingPreference(): TrackingPreference | null {
  const rawPreference = getStorageItem("trackingPreference");

  if (!rawPreference) {
    return null;
  }

  try {
    const preference = JSON.parse(rawPreference) as TrackingPreference;
    return {
      trackingDisabled: Boolean(preference.trackingDisabled),
      updatedAt: preference.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function isTrackingDisabledOnDevice() {
  return Boolean(getTrackingPreference()?.trackingDisabled);
}

export function canTrack() {
  return getTrackingMode() !== "off" && !isTrackingDisabledOnDevice();
}

function sanitizeString(value: unknown) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 160) : undefined;
}

export function sanitizeTrackingParams(params: TrackingParams = {}) {
  const sanitized: TrackingParams = {};

  for (const key of ALLOWED_STRING_PARAMS) {
    const value = sanitizeString(params[key]);
    if (value) {
      sanitized[key] = value;
    }
  }

  if (typeof params.price === "number" && Number.isFinite(params.price)) {
    sanitized.price = params.price;
  }
  if (typeof params.value === "number" && Number.isFinite(params.value)) {
    sanitized.value = params.value;
  }
  if (typeof params.days_left === "number" && Number.isFinite(params.days_left)) {
    sanitized.days_left = params.days_left;
  }
  if (typeof params.day === "number" && Number.isFinite(params.day)) {
    sanitized.day = params.day;
  }

  return sanitized;
}

function getSourcePageFallback() {
  if (typeof window === "undefined") {
    return undefined;
  }

  return window.location.pathname || "/";
}

function writeDebugEvent(event: DataLayerEvent) {
  const rawHistory = getStorageItem("trackingDebug");
  let history: DataLayerEvent[] = [];

  if (rawHistory) {
    try {
      const parsed = JSON.parse(rawHistory) as DataLayerEvent[];
      history = Array.isArray(parsed) ? parsed : [];
    } catch {
      history = [];
    }
  }

  const nextHistory = [...history, event].slice(-50);
  setStorageItem("trackingDebug", JSON.stringify(nextHistory));
}

export function trackEvent(eventName: SprintMathsEventName | string, params: TrackingParams = {}) {
  if (typeof window === "undefined" || !canTrack()) {
    return;
  }

  const safeEventName = sanitizeString(eventName) ?? "sprintmaths_event";
  const qa = initializeQaTracking();
  const eventParams = sanitizeTrackingParams({
    ...getStoredUtmEventParams(),
    source_page: getSourcePageFallback(),
    ...params,
    ...(qa ? { traffic_type: "internal" } : {}),
    event_name: safeEventName,
    timestamp: params.timestamp ?? new Date().toISOString(),
  });

  const dataLayerEvent: DataLayerEvent = {
    ...eventParams,
    event: safeEventName,
    event_name: safeEventName,
    timestamp: eventParams.timestamp ?? new Date().toISOString(),
  };

  window.dataLayer = window.dataLayer ?? [];
  if (safeEventName === "purchase" || safeEventName === "diagnostic_cta_click") {
    // The existing GTM Google tag loads GA4. Route these new contracts directly
    // through its command queue so all parameters survive without a second tag
    // or a duplicate custom-event trigger in the remote GTM container.
    pushGoogleTagCommand("event", safeEventName, { ...eventParams, send_to: GA4_MEASUREMENT_ID });
  } else {
    window.dataLayer.push(dataLayerEvent);
  }
  writeDebugEvent(dataLayerEvent);
}

export function trackPageView(params: TrackingParams = {}) {
  trackEvent("page_view", params);
}

export function trackClickDiagnostic(params: TrackingParams = {}) {
  trackEvent("click_diagnostic", params);
}

export function trackClickExercises(params: TrackingParams = {}) {
  trackEvent("click_exercises", params);
}

export function trackClickOffer(params: TrackingParams = {}) {
  trackEvent("click_offer", params);
}

export function trackStripeClick(params: TrackingParams = {}) {
  trackEvent("stripe_click", params);
}

export function trackEmailOptin(params: TrackingParams = {}) {
  trackEvent("email_optin", params);
}

export function trackLead(params: TrackingParams = {}) {
  trackEmailOptin(params);
}

export function trackDiagnosticStarted(params: TrackingParams = {}) {
  trackEvent("diagnostic_start", params);
}

export function trackDiagnosticCompleted(params: TrackingParams = {}) {
  trackEvent("diagnostic_complete", params);
}

export function trackDiagnosticResultView(params: TrackingParams = {}) {
  trackEvent("diagnostic_result_view", params);
}

export function trackDiagnosticEmailRequest(params: TrackingParams = {}) {
  trackEvent("diagnostic_email_request", params);
}

export function trackDiagnosticResourceClick(params: TrackingParams = {}) {
  trackEvent("diagnostic_resource_click", params);
}

export function trackViewOffer(params: TrackingParams = {}) {
  trackEvent("sprintmaths_view_offer", params);
}

export function trackInitiateCheckout(params: TrackingParams = {}) {
  trackStripeClick(params);
}

export function trackCompleteRegistration(params: TrackingParams = {}) {
  trackEvent("account_created", params);
  trackEvent("click_access_activation", params);
}
