import { Resend } from "resend";
import { PACK_REVISION_EXPRESS_LABEL, PACK_REVISION_EXPRESS_OFFER_ID } from "@/lib/offers";
import { isOfferId, OFFERS, type OfferId } from "@/lib/serverOffers";
import { CONTACT_EMAIL } from "@/lib/site";
import {
  COPIE_DELAY_LABEL,
  COPIE_MAX_PAGES,
  STAGE_DATES_LABEL,
  STAGE_LABEL,
  STAGE_MAX_STUDENTS,
} from "@/lib/teacherOffers";
import { getStageWorksheetUrl, STAGE_MEET_SESSIONS } from "@/lib/stageMeet";
import { renderEmail0, type SequenceStep } from "@/lib/email/sequence";
import { renderDiagnosticEmail } from "@/lib/email/diagnostic";
import type { DiagnosticDomainId } from "@/lib/diagnostic";

type SendAccessCodeEmailParams = {
  to: string;
  accessCode: string;
  siteUrl: string;
  customerEmail?: string;
  offerId?: OfferId | null;
  idempotencyKey?: string;
};

// Resend conserve une clé d'idempotence 24 h. `window` est l'index de la tranche de
// 24 h écoulée depuis la création du code : la tranche 0 garde la clé historique
// `access-code/<id>`, les tranches suivantes ouvrent une clé neuve afin qu'une
// reprise tardive ne dépende jamais d'une clé expirée ou encore en cache.
export function buildAccessCodeEmailIdempotencyKey(accessCodeId: string, window = 0) {
  const trimmed = accessCodeId.trim();
  if (!trimmed) {
    throw new Error("Identifiant de code d'accès manquant pour la clé d'idempotence Resend.");
  }

  const base = `access-code/${trimmed}`;
  return Number.isInteger(window) && window > 0 ? `${base}/w${window}` : base;
}

// Resend conserve les clés d'idempotence 24 h : une reprise tardive ouvre la tranche suivante.
const RESEND_IDEMPOTENCY_WINDOW_MS = 24 * 60 * 60 * 1000;

export function getAccessCodeEmailIdempotencyWindowIndex(createdAt: string | null, nowMs = Date.now()) {
  if (!createdAt) {
    return 0;
  }
  const createdAtMs = Date.parse(createdAt);
  if (!Number.isFinite(createdAtMs)) {
    return 0;
  }
  return Math.max(0, Math.floor((nowMs - createdAtMs) / RESEND_IDEMPOTENCY_WINDOW_MS));
}

type SendPlanningRevisionEmailParams = {
  to: string;
  siteUrl: string;
  /**
   * Lien de désinscription. Optionnel : l'email 0 est transactionnel, il ne
   * l'affiche pas. Il est accepté pour homogénéiser la signature côté runner.
   */
  unsubscribeUrl?: string;
};

type SendNurtureEmailParams = {
  to: string;
  siteUrl: string;
  unsubscribeUrl: string;
  step: SequenceStep;
};

type SendDiagnosticEmailParams = {
  to: string;
  siteUrl: string;
  score: number;
  total: number;
  weakDomains: readonly DiagnosticDomainId[];
};

let resendClient: Resend | null = null;

function getResendApiKey() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY non configurée côté serveur.");
  }

  return apiKey;
}

function getResendClient() {
  if (!resendClient) {
    resendClient = new Resend(getResendApiKey());
  }

  return resendClient;
}

function getEmailConfig() {
  const from = process.env.SPRINTMATHS_EMAIL_FROM;
  const replyTo = process.env.SPRINTMATHS_EMAIL_REPLY_TO;

  if (!from) {
    throw new Error("SPRINTMATHS_EMAIL_FROM non configurée côté serveur.");
  }

  if (!replyTo) {
    throw new Error("SPRINTMATHS_EMAIL_REPLY_TO non configurée côté serveur.");
  }

  return { from, replyTo };
}

export function isResendEmailConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY &&
      process.env.SPRINTMATHS_EMAIL_FROM &&
      process.env.SPRINTMATHS_EMAIL_REPLY_TO,
  );
}

function normalizeSiteUrl(siteUrl: string) {
  return siteUrl.replace(/\/+$/, "");
}

export async function sendPlanningRevisionEmail(params: SendPlanningRevisionEmailParams) {
  const { from, replyTo } = getEmailConfig();
  const siteUrl = normalizeSiteUrl(params.siteUrl);

  // Email transactionnel : il délivre ce qui a été demandé. Il ne contient
  // aucune offre commerciale et n'a donc pas d'en-tête de désinscription.
  const email = renderEmail0({
    siteUrl,
    unsubscribeUrl: params.unsubscribeUrl ?? "",
  });

  return getResendClient().emails.send({
    from,
    to: params.to,
    replyTo,
    subject: email.subject,
    html: email.html,
    text: email.text,
  });
}

export async function sendDiagnosticResultEmail(params: SendDiagnosticEmailParams) {
  const { from, replyTo } = getEmailConfig();
  const email = renderDiagnosticEmail({
    siteUrl: normalizeSiteUrl(params.siteUrl),
    score: params.score,
    total: params.total,
    weakDomains: params.weakDomains,
  });

  return getResendClient().emails.send({
    from,
    to: params.to,
    replyTo,
    subject: email.subject,
    html: email.html,
    text: email.text,
  });
}

/**
 * Envoi d'une étape de la séquence nurture.
 *
 * L'appelant DOIT avoir vérifié `marketing_consent = true` et l'absence de
 * désinscription : cette fonction ne refait pas ce contrôle, elle envoie.
 */
export async function sendNurtureEmail(params: SendNurtureEmailParams) {
  const { from, replyTo } = getEmailConfig();
  const siteUrl = normalizeSiteUrl(params.siteUrl);

  const email = params.step.render({
    siteUrl,
    unsubscribeUrl: params.unsubscribeUrl,
  });

  return getResendClient().emails.send({
    from,
    to: params.to,
    replyTo,
    subject: email.subject,
    html: email.html,
    text: email.text,
    headers: {
      // RFC 8058 : désinscription en un clic depuis Gmail/Outlook, sans
      // ouvrir la page. Améliore nettement la délivrabilité et évite que la
      // personne passe par le bouton "spam" pour se débarrasser des emails.
      "List-Unsubscribe": `<${params.unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
}

export async function sendAccessCodeEmail(params: SendAccessCodeEmailParams) {
  const { from, replyTo } = getEmailConfig();
  const siteUrl = normalizeSiteUrl(params.siteUrl);
  const merciUrl = `${siteUrl}/merci`;
  const connexionUrl = `${siteUrl}/connexion`;
  const resolvedOfferId = isOfferId(params.offerId)
    ? params.offerId
    : PACK_REVISION_EXPRESS_OFFER_ID;
  const offerLabel = OFFERS[resolvedOfferId]?.label || PACK_REVISION_EXPRESS_LABEL;
  const subject =
    resolvedOfferId === PACK_REVISION_EXPRESS_OFFER_ID
      ? "Votre accès au Pack Révision Express SprintMaths"
      : `Votre accès au ${offerLabel} — SprintMaths`;

  const text = `Bonjour,

Merci pour votre achat du ${offerLabel}.

Voici votre code d'accès personnel :

${params.accessCode}

1) Pour créer l'espace élève et accéder au pack :
${merciUrl}

2) Si vous avez déjà créé l'espace :
${connexionUrl}

Ce code est personnel et utilisable une seule fois pour créer l'espace élève.
Le pack est une web app accessible depuis un navigateur sur téléphone, tablette et ordinateur.

Besoin d'aide ? Écrivez à ${CONTACT_EMAIL}.

À bientôt,
L'équipe SprintMaths`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6;">
      <p>Bonjour,</p>
      <p>Merci pour votre achat du <strong>${offerLabel}</strong>.</p>
      <p>Voici votre code d'accès personnel :</p>
      <p style="font-size: 24px; font-weight: 700; letter-spacing: 0.08em; color: #4f46e5;">${params.accessCode}</p>
      <p><strong>1) Pour créer l'espace élève et accéder au pack :</strong><br><a href="${merciUrl}">${merciUrl}</a></p>
      <p><strong>2) Si vous avez déjà créé l'espace :</strong><br><a href="${connexionUrl}">${connexionUrl}</a></p>
      <p>Ce code est personnel et utilisable une seule fois pour créer l'espace élève.</p>
      <p>Le pack est une web app accessible depuis un navigateur sur téléphone, tablette et ordinateur.</p>
      <p>Besoin d'aide ? Écrivez à <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
      <p>À bientôt,<br>L'équipe SprintMaths</p>
    </div>
  `;

  const payload = {
    from,
    to: params.to,
    replyTo,
    subject,
    html,
    text,
  };

  if (params.idempotencyKey) {
    return getResendClient().emails.send(payload, {
      idempotencyKey: params.idempotencyKey,
    });
  }

  return getResendClient().emails.send(payload);
}

export function buildTeacherEmailIdempotencyKey(kind: string, identifier: string) {
  const trimmedKind = kind.trim();
  const trimmedId = identifier.trim();
  if (!trimmedKind || !trimmedId) {
    throw new Error("Paramètres manquants pour la clé d'idempotence Resend.");
  }
  return `teacher-${trimmedKind}/${trimmedId}`;
}

export async function sendStageConfirmationEmail(params: {
  to: string;
  hasExistingTerminaleAccess: boolean;
  meetLinksSentImmediately?: boolean;
  idempotencyKey?: string;
}) {
  const { from } = getEmailConfig();
  const subject = "Confirmation de votre inscription — Stage Bac blanc Maths (2 et 3 janvier 2027)";
  const visioLineText = params.meetLinksSentImmediately
    ? "Visio : vous recevez les liens de visio dans un second e-mail."
    : "Visio : le lien de la visio et les consignes vous seront envoyés par e-mail au plus tard le 1er janvier.";
  const visioLineHtml = params.meetLinksSentImmediately
    ? "<strong>Visio :</strong> vous recevez les liens de visio dans un second e-mail."
    : "<strong>Visio :</strong> le lien de la visio et les consignes vous seront envoyés par e-mail au plus tard le 1er janvier.";
  const packLineText = params.hasExistingTerminaleAccess
    ? `Pack inclus : votre accès au ${PACK_REVISION_EXPRESS_LABEL} est déjà actif avec cette adresse e-mail ; aucun nouveau code n'a été créé.`
    : `Pack inclus : vous recevez séparément par e-mail votre code d'accès personnel au ${PACK_REVISION_EXPRESS_LABEL}.`;
  const packLineHtml = params.hasExistingTerminaleAccess
    ? `<strong>Pack inclus :</strong> votre accès au ${PACK_REVISION_EXPRESS_LABEL} est déjà actif avec cette adresse e-mail ; aucun nouveau code n'a été créé.`
    : `<strong>Pack inclus :</strong> vous recevez séparément par e-mail votre code d'accès personnel au ${PACK_REVISION_EXPRESS_LABEL}.`;

  const text = `Bonjour,

Votre inscription au ${STAGE_LABEL} est confirmée.

Dates et horaires : ${STAGE_DATES_LABEL} (2 séances de 2 h en direct, en visio).

${visioLineText}

Matériel : un ordinateur ou une tablette avec une connexion internet, et de quoi écrire.

${packLineText}

Remboursement : remboursement intégral sur simple demande à ${CONTACT_EMAIL} jusqu'au début de la première séance.

Une question ? Répondez à cet e-mail ou écrivez à ${CONTACT_EMAIL}.

À bientôt,
L'équipe SprintMaths`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6;">
      <p>Bonjour,</p>
      <p>Votre inscription au <strong>${STAGE_LABEL}</strong> est confirmée.</p>
      <p><strong>Dates et horaires :</strong> ${STAGE_DATES_LABEL} (2 séances de 2 h en direct, en visio).</p>
      <p>${visioLineHtml}</p>
      <p><strong>Matériel :</strong> un ordinateur ou une tablette avec une connexion internet, et de quoi écrire.</p>
      <p>${packLineHtml}</p>
      <p><strong>Remboursement :</strong> remboursement intégral sur simple demande à <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> jusqu'au début de la première séance.</p>
      <p>Une question ? Répondez à cet e-mail ou écrivez à <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
      <p>À bientôt,<br>L'équipe SprintMaths</p>
    </div>
  `;

  const payload = {
    from,
    to: params.to,
    replyTo: CONTACT_EMAIL,
    subject,
    html,
    text,
  };

  if (params.idempotencyKey) {
    return getResendClient().emails.send(payload, {
      idempotencyKey: params.idempotencyKey,
    });
  }

  return getResendClient().emails.send(payload);
}

export async function sendCopieConfirmationEmail(params: {
  to: string;
  idempotencyKey?: string;
}) {
  const { from } = getEmailConfig();
  const subject = "Envoie maintenant ta copie à corriger — SprintMaths";

  const text = `Bonjour,

Merci ! Envoie maintenant ta copie (photo ou PDF, ${COPIE_MAX_PAGES} pages au plus) et son énoncé en répondant à cet e-mail ou à ${CONTACT_EMAIL}. Tu recevras ta copie corrigée sous ${COPIE_DELAY_LABEL}.

Remboursement : remboursement intégral sur simple demande à ${CONTACT_EMAIL} tant que la copie corrigée n'a pas été envoyée.

À bientôt,
L'équipe SprintMaths`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6;">
      <p>Bonjour,</p>
      <p>Merci ! Envoie maintenant ta copie (photo ou PDF, ${COPIE_MAX_PAGES} pages au plus) et son énoncé en répondant à cet e-mail ou à <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>. Tu recevras ta copie corrigée sous ${COPIE_DELAY_LABEL}.</p>
      <p><strong>Remboursement :</strong> remboursement intégral sur simple demande à <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> tant que la copie corrigée n'a pas été envoyée.</p>
      <p>À bientôt,<br>L'équipe SprintMaths</p>
    </div>
  `;

  const payload = {
    from,
    to: params.to,
    replyTo: CONTACT_EMAIL,
    subject,
    html,
    text,
  };

  if (params.idempotencyKey) {
    return getResendClient().emails.send(payload, {
      idempotencyKey: params.idempotencyKey,
    });
  }

  return getResendClient().emails.send(payload);
}

function sanitizeInlineText(value: string | null | undefined, max = 80): string {
  return (value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isResendIdempotencyConflict(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as {
    name?: unknown;
    statusCode?: unknown;
    status?: unknown;
    message?: unknown;
  };
  if (candidate.statusCode === 409 || candidate.status === 409) {
    return true;
  }
  if (
    candidate.name === "invalid_idempotent_request" ||
    candidate.name === "concurrent_idempotent_requests"
  ) {
    return true;
  }
  if (
    typeof candidate.message === "string" &&
    /idempoten/i.test(candidate.message) &&
    /already|used|conflict|mismatch|reused|different/i.test(candidate.message)
  ) {
    return true;
  }
  return false;
}

export function buildStageMeetEmailIdempotencyKey(stripeSessionId: string): string {
  const trimmed = stripeSessionId.trim();
  if (!trimmed) {
    throw new Error("Identifiant de session Stripe manquant pour la clé d'idempotence Resend.");
  }
  return `stage-meet/${trimmed}`;
}

export function renderStageMeetLinksEmail(params: {
  studentFirstName?: string | null;
  siteUrl?: string;
}) {
  const [session1, session2] = STAGE_MEET_SESSIONS;
  const firstName = sanitizeInlineText(params.studentFirstName, 80);
  const worksheetUrl = getStageWorksheetUrl(params.siteUrl);
  const subject = "Stage Bac blanc des 2 et 3 janvier : vos liens de visio";

  const introText = firstName
    ? `Bonjour, voici les liens du stage Bac blanc Maths de ${firstName}.`
    : "Bonjour, voici les liens du stage Bac blanc Maths.";
  const introHtml = firstName
    ? `Bonjour, voici les liens du stage Bac blanc Maths de ${escapeHtml(firstName)}.`
    : "Bonjour, voici les liens du stage Bac blanc Maths.";

  const text = `${introText}

${session1.label} : ${session1.url}
${session2.label} : ${session2.url}

Connectez-vous 5 minutes avant ; sans compte Google, cliquez sur « Demander à participer » et le professeur vous fera entrer.

Matériel : ordinateur ou tablette, de quoi écrire, la calculatrice du lycée.

La fiche d’exercices est disponible ici : ${worksheetUrl}

Une question, un empêchement : répondez à cet e-mail.

À samedi !
SprintMaths — conçu par un professeur de mathématiques`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6;">
      <p>${introHtml}</p>
      <p><strong>${session1.label} :</strong><br><a href="${session1.url}">${session1.url}</a></p>
      <p><strong>${session2.label} :</strong><br><a href="${session2.url}">${session2.url}</a></p>
      <p>Connectez-vous 5 minutes avant ; sans compte Google, cliquez sur « Demander à participer » et le professeur vous fera entrer.</p>
      <p><strong>Matériel :</strong> ordinateur ou tablette, de quoi écrire, la calculatrice du lycée.</p>
      <p>La fiche d’exercices est disponible ici : <a href="${worksheetUrl}">${worksheetUrl}</a></p>
      <p>Une question, un empêchement : répondez à cet e-mail.</p>
      <p>À samedi !<br>SprintMaths — conçu par un professeur de mathématiques</p>
    </div>
  `;

  return { subject, text, html };
}

export async function sendStageMeetLinksEmail(params: {
  to: string;
  studentFirstName?: string | null;
  siteUrl?: string;
  idempotencyKey?: string;
}) {
  const { from } = getEmailConfig();
  const { subject, text, html } = renderStageMeetLinksEmail({
    studentFirstName: params.studentFirstName,
    siteUrl: params.siteUrl,
  });

  const payload = {
    from,
    to: params.to,
    replyTo: CONTACT_EMAIL,
    subject,
    html,
    text,
  };

  if (params.idempotencyKey) {
    return getResendClient().emails.send(payload, {
      idempotencyKey: params.idempotencyKey,
    });
  }

  return getResendClient().emails.send(payload);
}

export type StageStripeDeactivationSummary =
  | { readonly status: "deactivated" | "already_inactive" }
  | { readonly status: "error"; readonly errorSummary: string };

export function buildStageClosureSummaryIdempotencyKey(params: {
  paidCount: number;
  meetEmailsSentCount: number;
  meetEmailsFailedCount: number;
  stripeLinkState: "inactive" | "error";
}): string {
  return `stage-summary/2027-01/${params.paidCount}-${params.meetEmailsSentCount}-${params.meetEmailsFailedCount}-${params.stripeLinkState}`;
}

export function resolveStageSummaryRecipients(
  env: NodeJS.ProcessEnv = process.env,
): string | [string, string] {
  const extraRaw = env.STAGE_SUMMARY_EMAIL_TO?.trim() ?? "";
  if (
    extraRaw &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(extraRaw) &&
    extraRaw.toLowerCase() !== CONTACT_EMAIL.toLowerCase()
  ) {
    return [CONTACT_EMAIL, extraRaw];
  }
  return CONTACT_EMAIL;
}

export function renderStageClosureSummaryEmail(params: {
  paidCount: number;
  studentFirstNames: readonly (string | null | undefined)[];
  stripeDeactivation: StageStripeDeactivationSummary;
  meetEmailsSentCount: number;
  meetEmailsFailedCount: number;
  missingEmailCount?: number;
  siteUrl?: string;
}) {
  const [session1, session2] = STAGE_MEET_SESSIONS;
  const worksheetUrl = getStageWorksheetUrl(params.siteUrl);
  const subject = `Stage des 2 et 3 janvier : ${params.paidCount} inscrit${params.paidCount > 1 ? "s" : ""}`;

  const studentNamesText =
    params.paidCount === 0
      ? "aucun"
      : params.studentFirstNames
          .map((name) => sanitizeInlineText(name, 80) || "non renseigné")
          .join(", ");

  const stripeLinkStatusText =
    params.stripeDeactivation.status === "error"
      ? `échec de désactivation (${sanitizeInlineText(params.stripeDeactivation.errorSummary, 120) || "erreur Stripe"}) — à vérifier dans Stripe`
      : "désactivé (inactif)";

  const missingEmailCount = params.missingEmailCount ?? 0;
  const missingSuffix =
    missingEmailCount > 0
      ? ` (dont ${missingEmailCount} sans adresse e-mail)`
      : "";
  const meetEmailsText = `${params.meetEmailsSentCount} envoyé${params.meetEmailsSentCount > 1 ? "s" : ""} sur ${params.paidCount}, ${params.meetEmailsFailedCount} en échec${missingSuffix}`;

  const text = `Clôture des inscriptions — ${STAGE_LABEL}

Inscrits payés : ${params.paidCount} / ${STAGE_MAX_STUDENTS}
Prénoms des élèves : ${studentNamesText}
Lien de paiement Stripe : ${stripeLinkStatusText}
E-mails de liens de visio : ${meetEmailsText}

Rappel des séances et liens de visio :
- ${session1.label} : ${session1.url}
- ${session2.label} : ${session2.url}

Fiche d’exercices : ${worksheetUrl}

Le stage est maintenu dès le premier inscrit. Avec 0 inscrit, il n’a pas lieu et il n’y a rien à faire.`;

  return { subject, text };
}

export async function sendStageClosureSummaryEmail(params: {
  paidCount: number;
  studentFirstNames: readonly (string | null | undefined)[];
  stripeDeactivation: StageStripeDeactivationSummary;
  meetEmailsSentCount: number;
  meetEmailsFailedCount: number;
  missingEmailCount?: number;
  siteUrl?: string;
  idempotencyKey?: string;
}) {
  const { from, replyTo } = getEmailConfig();
  const to = resolveStageSummaryRecipients();
  const { subject, text } = renderStageClosureSummaryEmail(params);

  const payload = {
    from,
    to,
    replyTo,
    subject,
    text,
  };

  const stripeLinkState = params.stripeDeactivation.status === "error" ? "error" : "inactive";
  const idempotencyKey =
    params.idempotencyKey ??
    buildStageClosureSummaryIdempotencyKey({
      paidCount: params.paidCount,
      meetEmailsSentCount: params.meetEmailsSentCount,
      meetEmailsFailedCount: params.meetEmailsFailedCount,
      stripeLinkState,
    });

  return getResendClient().emails.send(payload, {
    idempotencyKey,
  });
}

/**
 * Alerte interne (boîte de l'équipe) : texte seul, aucun contenu client dans le sujet.
 * Peut lever : l'appelant (src/lib/opsAlerts.ts) garantit qu'elle n'échoue jamais en cascade.
 */
export async function sendInternalAlertEmail(params: {
  subject: string;
  text: string;
  idempotencyKey?: string;
}) {
  const { from, replyTo } = getEmailConfig();
  const payload = {
    from,
    to: CONTACT_EMAIL,
    replyTo,
    subject: params.subject,
    text: params.text,
  };

  if (params.idempotencyKey) {
    return getResendClient().emails.send(payload, {
      idempotencyKey: params.idempotencyKey,
    });
  }

  return getResendClient().emails.send(payload);
}
