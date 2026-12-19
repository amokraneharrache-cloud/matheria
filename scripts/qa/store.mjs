// Magasin en mémoire partagé entre les fakes (Supabase/Resend) et le test.
// Aucune I/O réelle : tout vit dans globalThis pour la durée du process de test.
export function store() {
  if (!globalThis.__QA__) {
    globalThis.__QA__ = {
      accessCodes: [],
      teacherOfferOrders: [],
      leads: [],
      // J58 : état de séquence email (table email_sequence_sends).
      sequenceSends: [],
      emails: [],
      internalEmails: [],
      // Traces d'appels et cache d'idempotence 24 h du fake Resend.
      resendSendCalls: [],
      resendIdempotencyCache: new Map(),
      idSeq: 0,
      leadClientModes: [],
      lastLeadClientMode: null,
      supabaseClientModes: [],
      // Contrôle de test : simuler une erreur Supabase sur un insert `leads`
      // (null = insert normal). N'affecte ni le webhook ni access_codes.
      leadsInsertError: null,
      // Contrôles de test : simuler une erreur Supabase sur `access_codes`
      // (null = lecture/écriture normale).
      accessCodesSelectError: null,
      accessCodesInsertError: null,
      accessCodesUpdateError: null,
      accessCodesNoResendCountColumn: false,
      teacherOfferOrdersMissingTable: false,
      teacherOfferOrdersNoMeetColumn: false,
      teacherOfferOrdersError: null,
      // Contrôle de test : simuler une erreur sur un insert email_sequence_sends.
      sequenceInsertError: null,
      // Contrôles de test : simuler un échec ou une latence Resend sur emails.send
      // (null / 0 = envoi normal immédiat capturé dans `emails`).
      emailsSendError: null,
      emailsSendDelayMs: 0,
      // Erreur (ou fonction qui la fabrique) levée par emails.send : réseau, timeout du SDK.
      emailsSendThrow: null,
      // Contrôles de test pour le healthcheck : simuler une erreur ou une
      // lenteur sur un SELECT (null / 0 = lecture normale immédiate).
      selectError: null,
      selectDelayMs: 0,
    };
  }
  return globalThis.__QA__;
}
