"use server";

import { getSupabaseAdmin, isLocalDevRuntime } from "@/lib/supabaseAdmin";
import { headers } from "next/headers";

const DEV_ACCESS_CODE =
  process.env.SPRINTMATHS_DEV_ACCESS_CODE ??
  process.env.MATHERIA_BETA_ACCESS_CODE ??
  "SPRINTMATHS2026";

const ACCESS_CODE_ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const ACCESS_CODE_ATTEMPT_MAX_REQUESTS = 20;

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

export async function activateBetaAccess(data: {
  parentEmail: string;
  studentPseudo: string;
  examGoal: string;
  currentLevel: string;
  accessCode: string;
}) {
  try {
    if (!data.parentEmail || !data.studentPseudo || !data.examGoal || !data.currentLevel) {
      return { success: false, message: "Veuillez remplir tous les champs." };
    }

    const parentEmail = normalizeEmail(data.parentEmail);
    const studentPseudo = data.studentPseudo.trim();
    const accessCode = normalizeCode(data.accessCode);

    if (!accessCode) {
      return { success: false, message: "Code d'accès invalide." };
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
        console.warn(
          "Mode développement local : accès autorisé via SPRINTMATHS_DEV_ACCESS_CODE sans Service Role Supabase.",
        );
        return {
          success: true,
          betaAccessId: "dev-beta-id-" + Math.random().toString(36).slice(2, 9),
        };
      }

      return {
        success: false,
        message: "Configuration d'accès indisponible. Veuillez réessayer plus tard.",
      };
    }

    const { data: codeRow, error: codeError } = await supabaseAdmin
      .from("access_codes")
      .select("code, parent_email, status")
      .eq("code", accessCode)
      .maybeSingle();

    if (codeError) {
      console.error("activateBetaAccess — access_codes lookup error:", codeError.message);
      return { success: false, message: "Une erreur est survenue. Veuillez réessayer." };
    }

    if (!codeRow) {
      return { success: false, message: "Code d'accès invalide." };
    }

    if (codeRow.status === "used") {
      return {
        success: false,
        message: "Ce code a déjà été utilisé. Si vous avez déjà créé un espace, connectez-vous.",
      };
    }

    if (codeRow.status === "revoked") {
      return { success: false, message: "Ce code d'accès a été révoqué." };
    }

    if (codeRow.status !== "unused") {
      return { success: false, message: "Code d'accès invalide." };
    }

    if (codeRow.parent_email && normalizeEmail(codeRow.parent_email) !== parentEmail) {
      return {
        success: false,
        message: "Ce code est associé à un autre email parent.",
      };
    }

    const { data: insertData, error: insertError } = await supabaseAdmin
      .from("beta_access")
      .insert([
        {
          parent_email: parentEmail,
          student_pseudo: studentPseudo,
          exam_goal: data.examGoal,
          current_level: data.currentLevel,
          access_code: accessCode,
        },
      ])
      .select("id")
      .single();

    if (insertError || !insertData) {
      console.error("activateBetaAccess — beta_access insert error:", insertError?.message);
      return { success: false, message: "Impossible de créer l'espace élève. Veuillez réessayer." };
    }

    const { data: updatedCode, error: updateError } = await supabaseAdmin
      .from("access_codes")
      .update({
        parent_email: codeRow.parent_email || parentEmail,
        status: "used",
        used_at: new Date().toISOString(),
        beta_access_id: insertData.id,
      })
      .eq("code", accessCode)
      .eq("status", "unused")
      .select("id")
      .maybeSingle();

    if (updateError || !updatedCode) {
      console.error("activateBetaAccess — access_codes update error:", updateError?.message);
      await supabaseAdmin.from("beta_access").delete().eq("id", insertData.id);
      return {
        success: false,
        message: "Ce code a déjà été utilisé. Si vous avez déjà créé un espace, connectez-vous.",
      };
    }

    return {
      success: true,
      betaAccessId: insertData.id,
    };
  } catch (error) {
    console.error("activateBetaAccess error:", error);
    return { success: false, message: "Une erreur est survenue." };
  }
}

export async function restoreBetaAccess(data: {
  parentEmail: string;
  accessCode: string;
}) {
  try {
    if (!data.parentEmail || !data.accessCode) {
      return { success: false as const, message: "Veuillez remplir tous les champs." };
    }

    const parentEmail = normalizeEmail(data.parentEmail);
    const accessCode = normalizeCode(data.accessCode);

    if (await isAccessCodeAttemptBlocked()) {
      return {
        success: false as const,
        message: "Trop de tentatives. Réessayez dans quelques minutes.",
      };
    }

    const supabaseAdmin = getSupabaseAdmin();

    if (!supabaseAdmin) {
      console.warn("Supabase Service Role non configuré. Impossible de restaurer l'accès en mode développement sans base de données.");
      return {
        success: false as const,
        message: "Aucun espace élève trouvé avec cet email. Vérifiez l'email utilisé lors de l'achat ou créez l'espace élève.",
      };
    }

    const { data: codeRow, error: codeError } = await supabaseAdmin
      .from("access_codes")
      .select("code, status, beta_access_id")
      .eq("code", accessCode)
      .maybeSingle();

    if (codeError) {
      console.error("restoreBetaAccess — access_codes lookup error:", codeError.message);
      return { success: false as const, message: "Une erreur est survenue. Veuillez réessayer." };
    }

    if (!codeRow) {
      return {
        success: false as const,
        message: "Code d'accès introuvable. Vérifiez le code reçu après l'achat.",
      };
    }

    if (codeRow.status === "unused") {
      return {
        success: false as const,
        message: "Ce code n'a pas encore été activé. Créez d'abord l'espace élève.",
      };
    }

    if (codeRow.status === "revoked") {
      return {
        success: false as const,
        message: "Ce code d'accès a été révoqué. Contactez le support SprintMaths.",
      };
    }

    if (codeRow.status !== "used" || !codeRow.beta_access_id) {
      return {
        success: false as const,
        message: "Aucun espace élève n'est associé à ce code.",
      };
    }

    const { data: row, error } = await supabaseAdmin
      .from("beta_access")
      .select("id, parent_email, student_pseudo, exam_goal, current_level")
      .eq("id", codeRow.beta_access_id)
      .maybeSingle();

    if (error) {
      console.error("restoreBetaAccess — beta_access lookup error:", error.message);
      return { success: false as const, message: "Une erreur est survenue. Veuillez réessayer." };
    }

    if (!row) {
      return {
        success: false as const,
        message: "Aucun espace élève n'est associé à ce code.",
      };
    }

    if (normalizeEmail(row.parent_email) !== parentEmail) {
      return {
        success: false as const,
        message: "L'email parent ne correspond pas à l'espace associé à ce code.",
      };
    }

    return {
      success: true as const,
      profile: {
        betaAccessId: row.id,
        parentEmail: row.parent_email,
        studentPseudo: row.student_pseudo,
        examGoal: row.exam_goal,
        currentLevel: row.current_level,
      },
    };
  } catch (error) {
    console.error("restoreBetaAccess error:", error);
    return { success: false as const, message: "Une erreur est survenue." };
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
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_MAX_LENGTH = 254;

type PracticeSessionPayload = {
  betaAccessId: string;
  parentEmail: string;
  score: number;
  totalQuestions: number;
  topics: string[];
};

// Une server action reçoit ce que le navigateur envoie : rien n'est supposé
// conforme au type TypeScript de l'appelant.
function parsePracticeSessionPayload(data: unknown): PracticeSessionPayload | null {
  if (!data || typeof data !== "object") {
    return null;
  }

  const { betaAccessId, parentEmail, score, totalQuestions, topics } =
    data as Record<string, unknown>;

  if (typeof betaAccessId !== "string" || !UUID_PATTERN.test(betaAccessId.trim())) {
    return null;
  }

  if (typeof parentEmail !== "string") {
    return null;
  }

  const email = normalizeEmail(parentEmail);
  if (!email || email.length > EMAIL_MAX_LENGTH || !email.includes("@")) {
    return null;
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
  parentEmail: string;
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
      console.warn("Supabase Service Role non configuré. Mode développement actif (fausse sauvegarde session).");
      return { success: true };
    }

    const payload = parsePracticeSessionPayload(data);
    if (!payload) {
      return { success: false };
    }

    // L'espace doit exister et appartenir à l'email parent fourni. Pseudo et
    // objectif sont repris de beta_access, jamais du navigateur.
    const { data: access, error: accessError } = await supabaseAdmin
      .from("beta_access")
      .select("id, parent_email, student_pseudo, exam_goal")
      .eq("id", payload.betaAccessId)
      .maybeSingle();

    if (accessError) {
      console.error("savePracticeSession — beta_access lookup error:", accessError.code ?? "unknown");
      return { success: false };
    }

    if (
      !access ||
      typeof access.parent_email !== "string" ||
      normalizeEmail(access.parent_email) !== payload.parentEmail
    ) {
      return { success: false };
    }

    const { error } = await supabaseAdmin
      .from("practice_sessions")
      .insert([
        {
          beta_access_id: access.id,
          parent_email: payload.parentEmail,
          student_pseudo: access.student_pseudo,
          exam_goal: access.exam_goal,
          score: payload.score,
          total_questions: payload.totalQuestions,
          topics: payload.topics,
        },
      ]);

    if (error) {
      console.error("savePracticeSession — practice_sessions insert error:", error.code ?? "unknown");
      return { success: false };
    }

    return { success: true };
  } catch (error) {
    console.error("savePracticeSession error:", error instanceof Error ? error.name : "unknown");
    return { success: false };
  }
}
