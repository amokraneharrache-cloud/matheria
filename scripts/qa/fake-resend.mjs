// Fake resend : capture les emails au lieu de les envoyer. Aucun email réel.
// Reproduit le contrat des clés d'idempotence Resend (fenêtre 24 h, même payload
// -> même réponse sans second envoi ; payload différent -> 409).
import { store } from "./store.mjs";

const RESEND_IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;

export class Resend {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.emails = {
      send: async (payload, options) => {
        const s = store();
        // Alertes internes et comptes rendus (vers la boîte de l'équipe) : tracés à part dans
        // `resendAttempts` / `internalEmails`, jamais mêlés aux e-mails destinés aux acheteurs.
        const isInternalAlert =
          payload?.to === "contact@sprintmaths.com" ||
          (Array.isArray(payload?.to) && payload.to.includes("contact@sprintmaths.com"));
        const idempotencyKey =
          typeof options?.idempotencyKey === "string" && options.idempotencyKey.trim()
            ? options.idempotencyKey.trim()
            : null;

        if (s.emailsSendDelayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, s.emailsSendDelayMs));
        }

        // Trace de TOUTES les tentatives (réussies ou non), pour vérifier les alertes internes.
        (s.resendAttempts ??= []).push({
          to: payload.to,
          replyTo: payload.replyTo,
          subject: payload.subject,
          text: payload.text,
          idempotencyKey,
        });

        if (s.emailsSendThrow && (!s.emailsSendThrowWhen || s.emailsSendThrowWhen(payload))) {
          const thrown =
            typeof s.emailsSendThrow === "function" ? s.emailsSendThrow() : s.emailsSendThrow;
          if (!isInternalAlert) s.resendSendCalls.push({ idempotencyKey, deduplicated: false, threw: true });
          throw thrown;
        }

        const payloadJson = JSON.stringify(payload);
        const nowMs = Date.now();

        if (idempotencyKey) {
          const cached = s.resendIdempotencyCache.get(idempotencyKey);
          if (cached && nowMs - cached.createdAtMs < RESEND_IDEMPOTENCY_TTL_MS) {
            if (cached.payloadJson !== payloadJson) {
              const error = {
                name: "invalid_idempotent_request",
                statusCode: 409,
                message: "Idempotency key already used with a different payload",
              };
              if (!isInternalAlert) s.resendSendCalls.push({
                idempotencyKey,
                deduplicated: false,
                errorName: error.name,
              });
              return { data: null, error };
            }

            if (!isInternalAlert) s.resendSendCalls.push({
              idempotencyKey,
              deduplicated: true,
              emailId: cached.id,
            });
            return { data: { id: cached.id }, error: null };
          }
        }

        // Échec simulé par le test (API down, clé invalide, etc.) : le SDK
        // Resend renvoie { error } sans throw, on reproduit ce contrat.
        if (s.emailsSendError && (!s.emailsSendErrorWhen || s.emailsSendErrorWhen(payload))) {
          if (!isInternalAlert) s.resendSendCalls.push({
            idempotencyKey,
            deduplicated: false,
            errorName: s.emailsSendError.name ?? "error",
          });
          return { data: null, error: s.emailsSendError };
        }

        const id = "re_fake_" + ++s.idSeq;
        if (idempotencyKey) {
          s.resendIdempotencyCache.set(idempotencyKey, {
            id,
            payloadJson,
            createdAtMs: nowMs,
          });
        }
        if (!isInternalAlert) s.resendSendCalls.push({
          idempotencyKey,
          deduplicated: false,
          emailId: id,
        });
        if (!isInternalAlert) s.emails.push({ id, idempotencyKey, ...payload });
        else (s.internalEmails ??= []).push({ id, idempotencyKey, ...payload });
        return { data: { id }, error: null };
      },
    };
  }
}
