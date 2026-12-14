export const PACK_PREMIERE_OFFER_ID = "pack_premiere_maths_2027" as const;
export const PACK_TERMINALE_OFFER_ID = "pack_revision_express_bac_2027" as const;

export const LEGACY_EXAM_GOALS = ["brevet", "bac-premiere", "terminale"] as const;
export type LegacyExamGoal = (typeof LEGACY_EXAM_GOALS)[number];

export const EXAM_GOAL_LABELS: Readonly<Record<LegacyExamGoal, string>> = {
  brevet: "Brevet des collèges",
  "bac-premiere": "Bac de maths (Première)",
  terminale: "Bac Terminale",
};

export const PAID_ACCESS_REDIRECT_REASONS = [
  "missing_session",
  "invalid_session",
  "expired_session",
  "revoked",
  "legacy_no_offer",
  "wrong_offer",
  "offer_ended",
  "unavailable",
] as const;

export type PaidAccessRedirectReason =
  (typeof PAID_ACCESS_REDIRECT_REASONS)[number];

const SAFE_APP_PATH_PATTERN = /^\/app(?:\/[a-z0-9_-]+)*$/i;
const MAX_RETURN_PATH_LENGTH = 200;

export function isLegacyExamGoal(value: unknown): value is LegacyExamGoal {
  return (
    typeof value === "string" &&
    (LEGACY_EXAM_GOALS as readonly string[]).includes(value)
  );
}

export function isPaidAccessRedirectReason(
  value: unknown,
): value is PaidAccessRedirectReason {
  return (
    typeof value === "string" &&
    (PAID_ACCESS_REDIRECT_REASONS as readonly string[]).includes(value)
  );
}

export function sanitizeAppReturnPath(
  rawPath: string | null | undefined,
): string | null {
  if (typeof rawPath !== "string") {
    return null;
  }

  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > MAX_RETURN_PATH_LENGTH) {
    return null;
  }

  if (!SAFE_APP_PATH_PATTERN.test(trimmed)) {
    return null;
  }

  return trimmed;
}

export const PACK_PREMIERE_HOME_PATH = "/app/premiere/entrainement";
export const LEGACY_APP_HOME_PATH = "/app";

export function isPackPremiereRoutePath(
  path: string | null | undefined,
): boolean {
  const safePath = sanitizeAppReturnPath(path);
  if (!safePath) {
    return false;
  }

  const normalized = safePath.toLowerCase();
  return normalized === "/app/premiere" || normalized.startsWith("/app/premiere/");
}

export function resolvePostAuthRedirect(params: {
  requestedNext?: string | null;
  offerId: string | null;
}): { destination: string; blockedPaidTarget: boolean } {
  const safeNext = sanitizeAppReturnPath(params.requestedNext);

  if (safeNext && isPackPremiereRoutePath(safeNext)) {
    if (params.offerId === PACK_PREMIERE_OFFER_ID) {
      return { destination: safeNext, blockedPaidTarget: false };
    }
    return { destination: "/app", blockedPaidTarget: true };
  }

  // Sans destination explicite et sûre : le Pack Première ouvre son propre
  // espace ; Terminale et les anciens codes (offre null) restent sur /app.
  return {
    destination:
      safeNext ??
      (params.offerId === PACK_PREMIERE_OFFER_ID
        ? PACK_PREMIERE_HOME_PATH
        : LEGACY_APP_HOME_PATH),
    blockedPaidTarget: false,
  };
}

export function buildConnexionRedirectUrl(params: {
  returnTo?: string | null;
  pack?: string | null;
  reason?: PaidAccessRedirectReason | null;
}): string {
  const search = new URLSearchParams();
  const safeNext = sanitizeAppReturnPath(params.returnTo);
  if (safeNext) {
    search.set("next", safeNext);
  }
  if (
    params.pack === PACK_PREMIERE_OFFER_ID ||
    params.pack === PACK_TERMINALE_OFFER_ID
  ) {
    search.set("pack", params.pack);
  }
  if (isPaidAccessRedirectReason(params.reason)) {
    search.set("reason", params.reason);
  }

  const query = search.toString();
  return query ? `/connexion?${query}` : "/connexion";
}

export type ConnexionNotice = {
  title: string;
  body: string;
  tone: "info" | "warning";
};

export function getConnexionNotice(params: {
  reason?: string | null;
  pack?: string | null;
}): ConnexionNotice | null {
  const isPremiere = params.pack === PACK_PREMIERE_OFFER_ID;
  const packName = isPremiere
    ? "Pack Première spécialité maths 2027"
    : "votre pack SprintMaths";

  if (!isPaidAccessRedirectReason(params.reason)) {
    if (!isPremiere) {
      return null;
    }
    return {
      title: `Connexion requise pour le ${packName}`,
      body: "Reconnectez-vous avec l’email parent et le code personnel reçu pour ce pack afin d’ouvrir cet espace.",
      tone: "info",
    };
  }

  switch (params.reason) {
    case "missing_session":
      return {
        title: `Connexion requise pour le ${packName}`,
        body: "Pour accéder à ce contenu, reconnectez-vous avec l’email parent et le code personnel associé à ce pack.",
        tone: "info",
      };
    case "expired_session":
      return {
        title: "Session sécurisée expirée",
        body: "Votre session a expiré. Reconnectez-vous avec votre email parent et votre code d’accès pour reprendre.",
        tone: "info",
      };
    case "invalid_session":
      return {
        title: "Session à renouveler",
        body: "Votre session n’a pas pu être vérifiée. Reconnectez-vous avec votre email parent et votre code d’accès.",
        tone: "warning",
      };
    case "revoked":
      return {
        title: "Accès précédent révoqué",
        body: "Le code lié à votre session précédente n’est plus actif. Si vous disposez d’un autre code valide, connectez-vous avec celui-ci.",
        tone: "warning",
      };
    case "legacy_no_offer":
      return {
        title: `Code ${packName} requis`,
        body: "L’espace actuellement ouvert utilise un ancien code qui n’inclut pas ce pack. Connectez-vous avec le code reçu pour ce pack si vous l’avez acheté.",
        tone: "warning",
      };
    case "wrong_offer":
      return {
        title: "Vous êtes connecté sur un autre pack",
        body: `L’espace actuellement ouvert correspond à un autre pack. Saisissez votre email parent et le code du ${packName} pour basculer vers cet espace.`,
        tone: "info",
      };
    case "offer_ended":
      return {
        title: "Accès arrivé à son terme",
        body: "L’accès à ce pack était valable jusqu’à la fin de l’épreuve visée, comme indiqué dans les conditions générales de vente. Pour toute question, écrivez à contact@sprintmaths.com.",
        tone: "info",
      };
    case "unavailable":
      return {
        title: "Vérification d’accès momentanément indisponible",
        body: "Nous n’avons pas pu vérifier vos droits d’accès pour le moment. Réessayez dans quelques instants ou reconnectez-vous.",
        tone: "warning",
      };
  }
}
