"use server";

import { headers } from "next/headers";
import {
  EXAM_GOAL_LABELS,
  isLegacyExamGoal,
  type LegacyExamGoal,
} from "@/lib/accessNavigation";
import {
  clearAppSessionCookie,
  isAppSessionConfigured,
  setAppSessionCookie,
} from "@/lib/appSession";
import { checkTerminaleAppAccess, isOfferSessionRequired } from "@/lib/paidAccess";
import { isOfferAccessEnded, isOfferId, OFFERS, type OfferId } from "@/lib/serverOffers";
import { getSupabaseAdmin, isLocalDevRuntime } from "@/lib/supabaseAdmin";

const DEV_ACCESS_CODE =
  process.env.SPRINTMATHS_DEV_ACCESS_CODE ??
  process.env.MATHERIA_BETA_ACCESS_CODE ??
  "SPRINTMATHS2026";

const ACCESS_CODE_ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const ACCESS_CODE_ATTEMPT_MAX_REQUESTS = 20;
const EMAIL_MAX_LENGTH = 254;
const PSEUDO_MAX_LENGTH = 80;
const LEVEL_MAX_LENGTH = 64;
const ACCESS_CODE_MAX_LENGTH = 64;

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const accessCodeAttemptStore = new Map<string, RateLimitEntry>();

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function normalizeCode(code: string) {
  return code.trim().toUpperCase();
}

async function getAccessClientKey() {
  try {
    const headerStore = await headers();
    const forwardedFor = headerStore.get("x-forwarded-for");
    const firstForwardedIp = forwardedFor?.split(",")[0]?.trim();

    return (
      firstForwardedIp ||
      headerStore.get("x-real-ip") ||
      headerStore.get("cf-connecting-ip") ||
      "unknown"
    );
  } catch {
    return "unknown";
  }
}

function isAccessAttemptRateLimited(clientKey: string) {
  const now = Date.now();

  if (accessCodeAttemptStore.size > 1000) {
    for (const [key, entry] of accessCodeAttemptStore) {
      if (entry.resetAt <= now) {
        accessCodeAttemptStore.delete(key);
      }
    }
  }

  const storeKey = `access-code:${clientKey}`;
  const current = accessCodeAttemptStore.get(storeKey);

  if (!current || current.resetAt <= now) {
    accessCodeAttemptStore.set(storeKey, {
      count: 1,
      resetAt: now + ACCESS_CODE_ATTEMPT_WINDOW_MS,
    });
    return false;
  }

  if (current.count >= ACCESS_CODE_ATTEMPT_MAX_REQUESTS) {
    return true;
  }

  current.count += 1;
  return false;
}

async function isAccessCodeAttemptBlocked() {
  const clientKey = await getAccessClientKey();
  return isAccessAttemptRateLimited(clientKey);
}

function formatOfferGoalMismatchMessage(offerId: OfferId) {
  const offer = OFFERS[offerId];
  const expectedGoalLabel = EXAM_GOAL_LABELS[offer.examGoal];
  return `Ce code correspond au ${offer.label} et ne permet pas d'activer un autre objectif. Laissez l'objectif sur « Automatique » ou sélectionnez « ${expectedGoalLabel} ».`;
}

function isMissingRpcError(error: { code?: string; message?: string } | null) {
  if (!error) {
    return false;
  }

  return error.code === "PGRST202" || error.code === "42883";
}

type ActivationDbResult =
  | {
      readonly ok: true;
      readonly betaAccessId: string;
      readonly accessCodeId: string;
      readonly offerId: OfferId | null;
      readonly examGoal: LegacyExamGoal;
    }
  | {
      readonly ok: false;
      readonly message: string;
      // Vrai quand le code a déjà servi à créer un espace : la personne doit se connecter.
      readonly activated?: boolean;
    };

type ActivationInputs = {
  parentEmail: string;
  studentPseudo: string;
  currentLevel: string;
  accessCode: string;
  requestedExamGoal: LegacyExamGoal | null;
  sessionConfigured: boolean;
};

type SupabaseAdminClient = NonNullable<ReturnType<typeof getSupabaseAdmin>>;

async function activateViaRpc(
  supabaseAdmin: SupabaseAdminClient,
  input: ActivationInputs,
): Promise<ActivationDbResult | "fallback"> {
  if (typeof supabaseAdmin.rpc !== "function") {
    return "fallback";
  }

  const { data: rpcData, error: rpcError } = await supabaseAdmin.rpc(
    "activate_access_code",
    {
      p_access_code: input.accessCode,
      p_parent_email: input.parentEmail,
      p_student_pseudo: input.studentPseudo,
      p_current_level: input.currentLevel,
      p_requested_exam_goal: input.requestedExamGoal,
      p_allow_session_required_offers: input.sessionConfigured,
    },
  );

  if (rpcError) {
    if (isMissingRpcError(rpcError)) {
      return "fallback";
    }
    console.error(
      "activateBetaAccess — activate_access_code rpc error:",
      rpcError.code ?? "unknown",
    );
    return {
      ok: false,
      message: "Une erreur est survenue. Veuillez réessayer.",
    };
  }

  const row = (Array.isArray(rpcData) ? rpcData[0] : rpcData) as
    | {
        outcome?: unknown;
        beta_access_id?: unknown;
        access_code_id?: unknown;
        offer_id?: unknown;
        resolved_exam_goal?: unknown;
      }
    | null
    | undefined;

  if (!row || typeof row.outcome !== "string") {
    console.error("activateBetaAccess — unexpected rpc payload");
    return {
      ok: false,
      message: "Une erreur est survenue. Veuillez réessayer.",
    };
  }

  switch (row.outcome) {
    case "not_found":
      return { ok: false, message: "Code d'accès invalide." };
    case "already_used":
      return {
        ok: false,
        activated: true,
        message:
          "Ce code a déjà été utilisé. Si vous avez déjà créé un espace, connectez-vous.",
      };
    case "revoked":
      return { ok: false, message: "Ce code d'accès a été révoqué." };
    case "email_mismatch":
      return {
        ok: false,
        message: "Ce code est associé à un autre email parent.",
      };
    case "missing_legacy_goal":
      return {
        ok: false,
        message: "Pour ce code d'accès, veuillez sélectionner un objectif.",
      };
    case "goal_mismatch": {
      if (isOfferId(row.offer_id)) {
        return {
          ok: false,
          message: formatOfferGoalMismatchMessage(row.offer_id),
        };
      }
      return {
        ok: false,
        message: "Ce code ne permet pas d'activer cet objectif.",
      };
    }
    case "session_not_configured":
      return {
        ok: false,
        message:
          "Configuration d'accès indisponible. Veuillez réessayer plus tard.",
      };
    case "unknown_offer":
      return {
        ok: false,
        message: "Offre associée à ce code non reconnue.",
      };
    case "invalid_input":
      return { ok: false, message: "Veuillez remplir tous les champs." };
    case "invalid_status":
      return { ok: false, message: "Code d'accès invalide." };
    case "activated": {
      const offerId =
        row.offer_id === null || row.offer_id === undefined
          ? null
          : isOfferId(row.offer_id)
            ? row.offer_id
            : undefined;

      if (
        offerId === undefined ||
        typeof row.beta_access_id !== "string" ||
        typeof row.access_code_id !== "string" ||
        !isLegacyExamGoal(row.resolved_exam_goal)
      ) {
        console.error("activateBetaAccess — malformed activated rpc row");
        return {
          ok: false,
          message: "Une erreur est survenue. Veuillez réessayer.",
        };
      }

      const authoritativeExamGoal: LegacyExamGoal =
        offerId !== null ? OFFERS[offerId].examGoal : row.resolved_exam_goal;

      return {
        ok: true,
        betaAccessId: row.beta_access_id,
        accessCodeId: row.access_code_id,
        offerId,
        examGoal: authoritativeExamGoal,
      };
    }
    default:
      return {
        ok: false,
        message: "Une erreur est survenue. Veuillez réessayer.",
      };
  }
}

async function activateViaConditionalUpdate(
  supabaseAdmin: SupabaseAdminClient,
  input: ActivationInputs,
): Promise<ActivationDbResult> {
  const { data: codeRow, error: codeError } = await supabaseAdmin
    .from("access_codes")
    .select("id, code, parent_email, status, offer_id")
    .eq("code", input.accessCode)
    .maybeSingle();

  if (codeError) {
    console.error(
      "activateBetaAccess — access_codes lookup error:",
      codeError.code ?? "unknown",
    );
    return {
      ok: false,
      message: "Une erreur est survenue. Veuillez réessayer.",
    };
  }

  if (!codeRow) {
    return { ok: false, message: "Code d'accès invalide." };
  }

  if (codeRow.status === "used") {
    return {
      ok: false,
      activated: true,
      message:
        "Ce code a déjà été utilisé. Si vous avez déjà créé un espace, connectez-vous.",
    };
  }

  if (codeRow.status === "revoked") {
    return { ok: false, message: "Ce code d'accès a été révoqué." };
  }

  if (codeRow.status !== "unused") {
    return { ok: false, message: "Code d'accès invalide." };
  }

  if (
    codeRow.parent_email?.trim() &&
    normalizeEmail(codeRow.parent_email) !== input.parentEmail
  ) {
    return {
      ok: false,
      message: "Ce code est associé à un autre email parent.",
    };
  }

  if (
    codeRow.offer_id !== null &&
    codeRow.offer_id !== undefined &&
    !isOfferId(codeRow.offer_id)
  ) {
    return {
      ok: false,
      message: "Offre associée à ce code non reconnue.",
    };
  }

  const offerId: OfferId | null = isOfferId(codeRow.offer_id)
    ? codeRow.offer_id
    : null;

  // Ne pas consommer un code nécessitant une session signée si le secret serveur manque.
  if (isOfferSessionRequired(offerId) && !input.sessionConfigured) {
    return {
      ok: false,
      message:
        "Configuration d'accès indisponible. Veuillez réessayer plus tard.",
    };
  }

  let resolvedExamGoal: LegacyExamGoal;
  if (offerId !== null) {
    const authoritativeGoal = OFFERS[offerId].examGoal;
    if (
      input.requestedExamGoal !== null &&
      input.requestedExamGoal !== authoritativeGoal
    ) {
      return {
        ok: false,
        message: formatOfferGoalMismatchMessage(offerId),
      };
    }
    resolvedExamGoal = authoritativeGoal;
  } else {
    // Code historique NULL : conserve le choix d'objectif legacy.
    if (input.requestedExamGoal === null) {
      return {
        ok: false,
        message: "Pour ce code d'accès, veuillez sélectionner un objectif.",
      };
    }
    resolvedExamGoal = input.requestedExamGoal;
  }

  const { data: insertData, error: insertError } = await supabaseAdmin
    .from("beta_access")
    .insert([
      {
        parent_email: input.parentEmail,
        student_pseudo: input.studentPseudo,
        exam_goal: resolvedExamGoal,
        current_level: input.currentLevel,
        access_code: input.accessCode,
      },
    ])
    .select("id")
    .single();

  if (insertError || !insertData?.id) {
    console.error(
      "activateBetaAccess — beta_access insert error:",
      insertError?.code ?? "unknown",
    );
    return {
      ok: false,
      message: "Impossible de créer l'espace élève. Veuillez réessayer.",
    };
  }

  const { data: updatedCode, error: updateError } = await supabaseAdmin
    .from("access_codes")
    .update({
      parent_email: codeRow.parent_email?.trim() || input.parentEmail,
      status: "used",
      used_at: new Date().toISOString(),
      beta_access_id: insertData.id,
    })
    .eq("id", codeRow.id)
    .eq("code", input.accessCode)
    .eq("status", "unused")
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error(
      "activateBetaAccess — access_codes update error:",
      updateError.code ?? "unknown",
    );
    const { error: rollbackError } = await supabaseAdmin
      .from("beta_access")
      .delete()
      .eq("id", insertData.id);
    if (rollbackError) {
      console.error(
        "activateBetaAccess — beta_access rollback error:",
        rollbackError.code ?? "unknown",
      );
    }
    return {
      ok: false,
      message: "Une erreur est survenue lors de l'activation. Veuillez réessayer.",
    };
  }

  if (!updatedCode) {
    const { error: rollbackError } = await supabaseAdmin
      .from("beta_access")
      .delete()
      .eq("id", insertData.id);
    if (rollbackError) {
      console.error(
        "activateBetaAccess — beta_access race rollback error:",
        rollbackError.code ?? "unknown",
      );
    }

    const { data: latestCode } = await supabaseAdmin
      .from("access_codes")
      .select("status")
      .eq("id", codeRow.id)
      .maybeSingle();

    if (latestCode?.status === "revoked") {
      return { ok: false, message: "Ce code d'accès a été révoqué." };
    }

    return {
      ok: false,
      activated: true,
      message:
        "Ce code a déjà été utilisé. Si vous avez déjà créé un espace, connectez-vous.",
    };
  }

  return {
    ok: true,
    betaAccessId: insertData.id as string,
    accessCodeId: codeRow.id as string,
    offerId,
    examGoal: resolvedExamGoal,
  };
}

export type ActivateBetaAccessResult =
  | {
      readonly success: true;
      readonly betaAccessId: string;
      readonly examGoal: LegacyExamGoal;
      readonly offerId: OfferId | null;
      readonly offerLabel: string | null;
      readonly sessionEstablished: boolean;
    }
  | {
      readonly success: false;
      readonly message: string;
      readonly activated?: boolean;
    };

export async function activateBetaAccess(data: {
  parentEmail: string;
  studentPseudo: string;
  examGoal?: string;
  currentLevel: string;
  accessCode: string;
}): Promise<ActivateBetaAccessResult> {
  try {
    if (!data || typeof data !== "object") {
      return { success: false, message: "Veuillez remplir tous les champs." };
    }

    if (
      typeof data.parentEmail !== "string" ||
      typeof data.studentPseudo !== "string" ||
      typeof data.currentLevel !== "string" ||
      typeof data.accessCode !== "string"
    ) {
      return { success: false, message: "Veuillez remplir tous les champs." };
    }

    const parentEmail = normalizeEmail(data.parentEmail);
    const studentPseudo = data.studentPseudo.trim();
    const currentLevel = data.currentLevel.trim();
    const accessCode = normalizeCode(data.accessCode);

    if (
      !parentEmail ||
      parentEmail.length > EMAIL_MAX_LENGTH ||
      !parentEmail.includes("@") ||
      !studentPseudo ||
      studentPseudo.length > PSEUDO_MAX_LENGTH ||
      !currentLevel ||
      currentLevel.length > LEVEL_MAX_LENGTH
    ) {
      return { success: false, message: "Veuillez remplir tous les champs." };
    }

    if (!accessCode || accessCode.length > ACCESS_CODE_MAX_LENGTH) {
      return { success: false, message: "Code d'accès invalide." };
    }

    let requestedExamGoal: LegacyExamGoal | null = null;
    if (data.examGoal !== undefined && data.examGoal !== null) {
      if (typeof data.examGoal !== "string") {
        return { success: false, message: "Objectif invalide." };
      }
      const trimmedGoal = data.examGoal.trim();
      if (trimmedGoal.length > 0) {
        if (!isLegacyExamGoal(trimmedGoal)) {
          return { success: false, message: "Objectif invalide." };
        }
        requestedExamGoal = trimmedGoal;
      }
    }

    if (await isAccessCodeAttemptBlocked()) {
      return {
        success: false,
        message: "Trop de tentatives. Réessayez dans quelques minutes.",
      };
    }

    const supabaseAdmin = getSupabaseAdmin();

    if (!supabaseAdmin) {
      if (isLocalDevRuntime() && accessCode === DEV_ACCESS_CODE) {
        if (!requestedExamGoal) {
          return {
            success: false,
            message: "Pour ce code d'accès, veuillez sélectionner un objectif.",
          };
        }
        await clearAppSessionCookie();
        console.warn(
          "Mode développement local : accès legacy autorisé via SPRINTMATHS_DEV_ACCESS_CODE sans Service Role Supabase.",
        );
        return {
          success: true,
          betaAccessId: "dev-beta-id-" + Math.random().toString(36).slice(2, 9),
          examGoal: requestedExamGoal,
          offerId: null,
          offerLabel: null,
          sessionEstablished: false,
        };
      }

      return {
        success: false,
        message:
          "Configuration d'accès indisponible. Veuillez réessayer plus tard.",
      };
    }

    const sessionConfigured = isAppSessionConfigured();
    const activationInput: ActivationInputs = {
      parentEmail,
      studentPseudo,
      currentLevel,
      accessCode,
      requestedExamGoal,
      sessionConfigured,
    };

    const rpcOutcome = await activateViaRpc(supabaseAdmin, activationInput);
    const dbOutcome =
      rpcOutcome === "fallback"
        ? await activateViaConditionalUpdate(supabaseAdmin, activationInput)
        : rpcOutcome;

    if (!dbOutcome.ok) {
      return {
        success: false,
        message: dbOutcome.message,
        ...(dbOutcome.activated ? { activated: true } : {}),
      };
    }

    const offerLabel = dbOutcome.offerId
      ? OFFERS[dbOutcome.offerId].label
      : null;

    if (sessionConfigured) {
      const cookieResult = await setAppSessionCookie({
        betaAccessId: dbOutcome.betaAccessId,
        accessCodeId: dbOutcome.accessCodeId,
      });

      if (!cookieResult.ok) {
        console.error(
          "activateBetaAccess — session_cookie_failed:",
          cookieResult.reason,
        );
        // Tout l'espace /app exige désormais la session signée (garde serveur) : sans cookie,
        // l'espace créé resterait inaccessible. On le dit, avec la voie de reconnexion.
        return {
          success: false,
          activated: true,
          message:
            "Votre espace élève a bien été créé, mais la session sécurisée n'a pas pu être ouverte. Connectez-vous sur la page Connexion avec votre email parent et votre code d'accès.",
        };
      }

      return {
        success: true,
        betaAccessId: dbOutcome.betaAccessId,
        examGoal: dbOutcome.examGoal,
        offerId: dbOutcome.offerId,
        offerLabel,
        sessionEstablished: true,
      };
    }

    // Hors Pack Première, préserve l'activation legacy si APP_SESSION_SECRET
    // n'est pas encore renseigné, tout en purgeant un éventuel ancien cookie.
    await clearAppSessionCookie();
    console.warn(
      "activateBetaAccess — APP_SESSION_SECRET non configuré : session serveur non émise.",
    );

    return {
      success: true,
      betaAccessId: dbOutcome.betaAccessId,
      examGoal: dbOutcome.examGoal,
      offerId: dbOutcome.offerId,
      offerLabel,
      sessionEstablished: false,
    };
  } catch (error) {
    console.error(
      "activateBetaAccess error:",
      error instanceof Error ? error.name : "unknown",
    );
    return { success: false, message: "Une erreur est survenue." };
  }
}

export type RestoreBetaAccessResult =
  | {
      readonly success: true;
      readonly sessionEstablished: boolean;
      readonly profile: {
        readonly betaAccessId: string;
        readonly parentEmail: string;
        readonly studentPseudo: string;
        readonly examGoal: string;
        readonly currentLevel: string;
        readonly offerId: OfferId | null;
        readonly offerLabel: string | null;
      };
    }
  | {
      readonly success: false;
      readonly message: string;
    };

export async function restoreBetaAccess(data: {
  parentEmail: string;
  accessCode: string;
}): Promise<RestoreBetaAccessResult> {
  try {
    if (
      !data ||
      typeof data !== "object" ||
      typeof data.parentEmail !== "string" ||
      typeof data.accessCode !== "string"
    ) {
      return { success: false, message: "Veuillez remplir tous les champs." };
    }

    const parentEmail = normalizeEmail(data.parentEmail);
    const accessCode = normalizeCode(data.accessCode);

    if (
      !parentEmail ||
      parentEmail.length > EMAIL_MAX_LENGTH ||
      !parentEmail.includes("@") ||
      !accessCode ||
      accessCode.length > ACCESS_CODE_MAX_LENGTH
    ) {
      return { success: false, message: "Veuillez remplir tous les champs." };
    }

    if (await isAccessCodeAttemptBlocked()) {
      return {
        success: false,
        message: "Trop de tentatives. Réessayez dans quelques minutes.",
      };
    }

    const supabaseAdmin = getSupabaseAdmin();

    if (!supabaseAdmin) {
      console.warn(
        "Supabase Service Role non configuré. Impossible de restaurer l'accès en mode développement sans base de données.",
      );
      return {
        success: false,
        message:
          "Aucun espace élève trouvé avec cet email. Vérifiez l'email utilisé lors de l'achat ou créez l'espace élève.",
      };
    }

    const { data: codeRow, error: codeError } = await supabaseAdmin
      .from("access_codes")
      .select("id, code, status, beta_access_id, offer_id")
      .eq("code", accessCode)
      .maybeSingle();

    if (codeError) {
      console.error(
        "restoreBetaAccess — access_codes lookup error:",
        codeError.code ?? "unknown",
      );
      return {
        success: false,
        message: "Une erreur est survenue. Veuillez réessayer.",
      };
    }

    if (!codeRow) {
      return {
        success: false,
        message:
          "Code d'accès introuvable. Vérifiez le code reçu après l'achat.",
      };
    }

    if (codeRow.status === "unused") {
      return {
        success: false,
        message:
          "Ce code n'a pas encore été activé. Créez d'abord l'espace élève.",
      };
    }

    if (codeRow.status === "revoked") {
      return {
        success: false,
        message:
          "Ce code d'accès a été révoqué. Contactez le support SprintMaths.",
      };
    }

    if (codeRow.status !== "used" || !codeRow.beta_access_id) {
      return {
        success: false,
        message: "Aucun espace élève n'est associé à ce code.",
      };
    }

    if (
      codeRow.offer_id !== null &&
      codeRow.offer_id !== undefined &&
      !isOfferId(codeRow.offer_id)
    ) {
      return {
        success: false,
        message: "Offre associée à ce code non reconnue.",
      };
    }

    const offerId: OfferId | null = isOfferId(codeRow.offer_id)
      ? codeRow.offer_id
      : null;

    // Échéance de l'offre (CGV) : même règle que la garde serveur, avec un message clair.
    if (offerId !== null && isOfferAccessEnded(offerId)) {
      return {
        success: false,
        message:
          "L'accès à ce pack est arrivé à son terme (voir les conditions générales de vente). Pour toute question, écrivez à contact@sprintmaths.com.",
      };
    }

    const sessionConfigured = isAppSessionConfigured();
    if (isOfferSessionRequired(offerId) && !sessionConfigured) {
      return {
        success: false,
        message:
          "Configuration de session indisponible. Veuillez réessayer plus tard.",
      };
    }

    const { data: row, error } = await supabaseAdmin
      .from("beta_access")
      .select("id, parent_email, student_pseudo, exam_goal, current_level, access_code")
      .eq("id", codeRow.beta_access_id)
      .maybeSingle();

    if (error) {
      console.error(
        "restoreBetaAccess — beta_access lookup error:",
        error.code ?? "unknown",
      );
      return {
        success: false,
        message: "Une erreur est survenue. Veuillez réessayer.",
      };
    }

    if (!row) {
      return {
        success: false,
        message: "Aucun espace élève n'est associé à ce code.",
      };
    }

    if (normalizeEmail(row.parent_email) !== parentEmail) {
      return {
        success: false,
        message:
          "L'email parent ne correspond pas à l'espace associé à ce code.",
      };
    }

    // Contrôle de cohérence code ↔ espace exigé pour les packs explicites (c'est
    // aussi celui de paidAccess). Un ancien code sans offre reste restauré comme
    // avant le chantier : l'e-mail parent suffit, on ne le durcit pas rétroactivement.
    if (
      offerId !== null &&
      typeof row.access_code === "string" &&
      normalizeCode(row.access_code) !== normalizeCode(codeRow.code)
    ) {
      return {
        success: false,
        message: "Aucun espace élève n'est associé à ce code.",
      };
    }

    // Objectif autoritaire depuis le serveur pour une offre explicite ;
    // objectif stocké inchangé pour un ancien code NULL.
    const authoritativeExamGoal =
      offerId !== null ? OFFERS[offerId].examGoal : row.exam_goal;
    const offerLabel = offerId !== null ? OFFERS[offerId].label : null;

    let sessionEstablished = false;
    if (sessionConfigured) {
      const cookieResult = await setAppSessionCookie({
        betaAccessId: row.id as string,
        accessCodeId: codeRow.id as string,
      });

      if (!cookieResult.ok) {
        console.error(
          "restoreBetaAccess — session_cookie_failed:",
          cookieResult.reason,
        );
        return {
          success: false,
          message:
            "Impossible d'ouvrir la session sécurisée. Veuillez réessayer.",
        };
      } else {
        sessionEstablished = true;
      }
    } else {
      await clearAppSessionCookie();
    }

    return {
      success: true,
      sessionEstablished,
      profile: {
        betaAccessId: row.id as string,
        parentEmail: row.parent_email as string,
        studentPseudo: row.student_pseudo as string,
        examGoal: authoritativeExamGoal as string,
        currentLevel: row.current_level as string,
        offerId,
        offerLabel,
      },
    };
  } catch (error) {
    console.error(
      "restoreBetaAccess error:",
      error instanceof Error ? error.name : "unknown",
    );
    return { success: false, message: "Une erreur est survenue." };
  }
}

// Bornes de savePracticeSession, déduites de son seul appelant
// (src/app/app/session/page.tsx) : une séance tire au plus 5 questions
// (pickRandomQuestions(..., 5)), n'est enregistrée qu'avec au moins une
// question, et chaque question porte un seul chapitre, identifié par un slug
// de src/data/questions (25 caractères au plus à ce jour).
const PRACTICE_SESSION_MAX_QUESTIONS = 5;
const PRACTICE_TOPIC_MAX_LENGTH = 40;
const PRACTICE_TOPIC_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PracticeSessionPayload = {
  betaAccessId: string;
  parentEmail: string | null;
  score: number;
  totalQuestions: number;
  topics: string[];
};

// Une server action reçoit ce que le navigateur envoie : rien n'est supposé
// conforme au type TypeScript de l'appelant.
function parsePracticeSessionPayload(
  data: unknown,
): PracticeSessionPayload | null {
  if (!data || typeof data !== "object") {
    return null;
  }

  const { betaAccessId, parentEmail, score, totalQuestions, topics } =
    data as Record<string, unknown>;

  if (
    typeof betaAccessId !== "string" ||
    !UUID_PATTERN.test(betaAccessId.trim())
  ) {
    return null;
  }

  let email: string | null = null;
  if (parentEmail !== undefined && parentEmail !== null && parentEmail !== "") {
    if (typeof parentEmail !== "string") {
      return null;
    }
    const normalized = normalizeEmail(parentEmail);
    if (!normalized || normalized.length > EMAIL_MAX_LENGTH || !normalized.includes("@")) {
      return null;
    }
    email = normalized;
  }

  if (
    typeof totalQuestions !== "number" ||
    !Number.isInteger(totalQuestions) ||
    totalQuestions < 1 ||
    totalQuestions > PRACTICE_SESSION_MAX_QUESTIONS
  ) {
    return null;
  }

  if (
    typeof score !== "number" ||
    !Number.isInteger(score) ||
    score < 0 ||
    score > totalQuestions
  ) {
    return null;
  }

  if (!Array.isArray(topics)) {
    return null;
  }

  // Une séance de n questions couvre au plus n chapitres distincts.
  const boundedTopics: string[] = [];
  for (const topic of topics) {
    if (boundedTopics.length >= totalQuestions) {
      break;
    }
    if (typeof topic !== "string") {
      continue;
    }
    const slug = topic.trim();
    if (
      slug.length === 0 ||
      slug.length > PRACTICE_TOPIC_MAX_LENGTH ||
      !PRACTICE_TOPIC_PATTERN.test(slug) ||
      boundedTopics.includes(slug)
    ) {
      continue;
    }
    boundedTopics.push(slug);
  }

  if (boundedTopics.length === 0) {
    return null;
  }

  return {
    betaAccessId: betaAccessId.trim().toLowerCase(),
    parentEmail: email,
    score,
    totalQuestions,
    topics: boundedTopics,
  };
}

export async function savePracticeSession(data: {
  betaAccessId: string;
  parentEmail?: string;
  studentPseudo: string;
  examGoal: string;
  score: number;
  totalQuestions: number;
  topics: string[];
}) {
  try {
    const supabaseAdmin = getSupabaseAdmin();

    if (!supabaseAdmin) {
      // Mode local sans Service Role : aucune écriture, réponse inchangée.
      // Ni email, ni pseudo, ni identifiant dans les journaux.
      console.warn(
        "Supabase Service Role non configuré. Mode développement actif (fausse sauvegarde session).",
      );
      return { success: true };
    }

    const payload = parsePracticeSessionPayload(data);
    if (!payload) {
      return { success: false };
    }

    // Quand `parentEmail` n'est pas fourni (localStorage vidé malgré un cookie de session valide),
    // on authentifie l'appel via la session signée côté serveur.
    if (!payload.parentEmail) {
      const sessionCheck = await checkTerminaleAppAccess();
      if (
        !sessionCheck.allowed ||
        sessionCheck.access.betaAccessId.trim().toLowerCase() !== payload.betaAccessId
      ) {
        return { success: false };
      }
    }

    // L'espace doit exister et appartenir à l'email parent fourni (ou à la session vérifiée ci-dessus).
    // Pseudo et objectif sont repris du serveur, jamais du navigateur.
    const { data: access, error: accessError } = await supabaseAdmin
      .from("beta_access")
      .select("id, parent_email, student_pseudo, exam_goal, access_code")
      .eq("id", payload.betaAccessId)
      .maybeSingle();

    if (accessError) {
      console.error(
        "savePracticeSession — beta_access lookup error:",
        accessError.code ?? "unknown",
      );
      return { success: false };
    }

    if (!access || typeof access.parent_email !== "string") {
      return { success: false };
    }

    const authoritativeParentEmail = normalizeEmail(access.parent_email);
    if (!authoritativeParentEmail) {
      return { success: false };
    }
    if (payload.parentEmail && authoritativeParentEmail !== payload.parentEmail) {
      return { success: false };
    }

    // Refuse immédiatement toute écriture si le code associé a été révoqué
    // ou n'est pas actif, tout en préservant d'éventuelles lignes historiques
    // antérieures à la table access_codes.
    const { data: linkedCode, error: linkedCodeError } = await supabaseAdmin
      .from("access_codes")
      .select("id, status, offer_id")
      .eq("beta_access_id", access.id)
      .maybeSingle();

    if (linkedCodeError) {
      console.error(
        "savePracticeSession — access_codes lookup error:",
        linkedCodeError.code ?? "unknown",
      );
      return { success: false };
    }

    let codeRow = linkedCode;
    if (!codeRow && typeof access.access_code === "string") {
      const normalizedAccessCode = normalizeCode(access.access_code);
      if (normalizedAccessCode) {
        const { data: byCodeRow, error: byCodeError } = await supabaseAdmin
          .from("access_codes")
          .select("id, status, offer_id")
          .eq("code", normalizedAccessCode)
          .maybeSingle();

        if (byCodeError) {
          console.error(
            "savePracticeSession — access_codes code lookup error:",
            byCodeError.code ?? "unknown",
          );
          return { success: false };
        }
        codeRow = byCodeRow;
      }
    }

    if (codeRow) {
      if (codeRow.status !== "used") {
        return { success: false };
      }
      if (
        codeRow.offer_id !== null &&
        codeRow.offer_id !== undefined &&
        !isOfferId(codeRow.offer_id)
      ) {
        return { success: false };
      }
    }

    const authoritativeExamGoal =
      codeRow && isOfferId(codeRow.offer_id)
        ? OFFERS[codeRow.offer_id].examGoal
        : access.exam_goal;

    const { error } = await supabaseAdmin.from("practice_sessions").insert([
      {
        beta_access_id: access.id,
        parent_email: authoritativeParentEmail,
        student_pseudo: access.student_pseudo,
        exam_goal: authoritativeExamGoal,
        score: payload.score,
        total_questions: payload.totalQuestions,
        topics: payload.topics,
      },
    ]);

    if (error) {
      console.error(
        "savePracticeSession — practice_sessions insert error:",
        error.code ?? "unknown",
      );
      return { success: false };
    }

    return { success: true };
  } catch (error) {
    console.error(
      "savePracticeSession error:",
      error instanceof Error ? error.name : "unknown",
    );
    return { success: false };
  }
}
