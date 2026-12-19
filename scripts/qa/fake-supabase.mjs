// Fake @supabase/supabase-js : client Postgres en mémoire.
// Couvre les chaînes du webhook (access_codes: select/eq/is/maybeSingle, insert/select/single,
// update/eq/is/select/maybeSingle) et de la route leads/planning (leads: `await insert([...])`).
import { store } from "./store.mjs";

const UNIQUE_VIOLATION = "23505";
const CHECK_VIOLATION = "23514";
const VALID_OFFER_IDS = new Set([
  "pack_revision_express_bac_2027",
  "pack_premiere_maths_2027",
]);
const VALID_TEACHER_OFFER_IDS = new Set([
  "stage_bac_blanc_terminale_2027_01",
  "copie_corrigee_maths",
]);
const VALID_TEACHER_ORDER_STATUSES = new Set(["paid", "refunded"]);
const VALID_EMAIL_DELIVERY_STATUSES = new Set(["pending", "sent", "failed"]);

function validateTeacherOrderRow(row) {
  if (!VALID_TEACHER_OFFER_IDS.has(row.offer_id)) {
    return { code: CHECK_VIOLATION, message: "teacher_offer_orders_offer_id_check violation" };
  }
  if (!VALID_TEACHER_ORDER_STATUSES.has(row.status)) {
    return { code: CHECK_VIOLATION, message: "teacher_offer_orders_status_check violation" };
  }
  return null;
}

function validateAccessCodeRow(row) {
  if (row.offer_id !== null && !VALID_OFFER_IDS.has(row.offer_id)) {
    return { code: CHECK_VIOLATION, message: "access_codes_offer_id_check violation" };
  }
  if (
    row.email_delivery_status !== null &&
    !VALID_EMAIL_DELIVERY_STATUSES.has(row.email_delivery_status)
  ) {
    return {
      code: CHECK_VIOLATION,
      message: "access_codes_email_delivery_status_check violation",
    };
  }
  if (row.email_delivery_status === "sent" && !row.email_sent_at) {
    return {
      code: CHECK_VIOLATION,
      message: "access_codes_email_sent_proof_check violation",
    };
  }
  return null;
}

class Query {
  constructor(table, clientMode) {
    this.table = table;
    this.clientMode = clientMode;
    this._op = "select";
    this._filters = [];
    this._insertRow = null;
  }
  select(columns) {
    if (typeof columns === "string") this._columns = columns;
    return this;
  }
  insert(row) {
    this._op = "insert";
    this._insertRow = Array.isArray(row) ? row[0] : row;
    return this;
  }
  // J58 : `update(...).eq(...)` (désinscription, finalisation d'un envoi).
  update(patch) {
    this._op = "update";
    this._patch = patch;
    return this;
  }
  eq(col, val) {
    this._filters.push((row) => row[col] === val);
    return this;
  }
  neq(col, val) {
    this._filters.push((row) => row[col] !== val);
    return this;
  }
  is(col, val) {
    this._filters.push((row) => (row[col] ?? null) === val);
    return this;
  }
  // Utilisé par le healthcheck (`select("id").limit(1)`), awaité directement.
  limit(n) {
    this._limit = n;
    return this;
  }
  _rows() {
    const s = store();
    if (this.table === "leads") return s.leads;
    if (this.table === "email_sequence_sends") return s.sequenceSends;
    if (this.table === "teacher_offer_orders") return s.teacherOfferOrders;
    return s.accessCodes;
  }
  _match(r) {
    return this._filters.every((matches) => matches(r));
  }
  async maybeSingle() {
    return this._exec("maybeSingle");
  }
  async single() {
    return this._exec("single");
  }
  // Rend la Query "awaitable" pour `await client.from(...).insert([...])`
  // (insert sans .single()). Sans effet sur les chaînes qui terminent par
  // .single()/.maybeSingle() (le webhook), qui renvoient déjà une Promise.
  then(onFulfilled, onRejected) {
    return this._exec(null).then(onFulfilled, onRejected);
  }
  async _exec(kind) {
    const s = store();
    if (this._op === "select") {
      // Lenteur simulée (test de timeout du healthcheck).
      if (s.selectDelayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, s.selectDelayMs));
      }
      // Erreur simulée (Supabase en pause, projet injoignable...).
      if (s.selectError) {
        return { data: null, error: s.selectError };
      }
      if (this.table === "access_codes" && s.accessCodesSelectError) {
        return { data: null, error: s.accessCodesSelectError };
      }
      if (this.table === "teacher_offer_orders") {
        if (s.teacherOfferOrdersMissingTable) {
          return {
            data: null,
            error: { code: "42P01", message: 'relation "public.teacher_offer_orders" does not exist' },
          };
        }
        if (s.teacherOfferOrdersError) {
          return { data: null, error: s.teacherOfferOrdersError };
        }
        if (s.teacherOfferOrdersNoMeetColumn && this._columns?.includes("meet_links_sent_at")) {
          return { data: null, error: { code: "42703", message: "column meet_links_sent_at does not exist" } };
        }
      }
      // Migration du compteur de renvois pas encore appliquée : Postgres refuse la colonne inconnue.
      if (s.accessCodesNoResendCountColumn && this._columns?.includes("email_manual_resend_count")) {
        return { data: null, error: { code: "42703", message: "column email_manual_resend_count does not exist" } };
      }
      const found = this._rows().filter((r) => this._match(r));
      // Sans .single()/.maybeSingle(), Supabase renvoie un tableau de lignes.
      if (kind === null) {
        return {
          data: typeof this._limit === "number" ? found.slice(0, this._limit) : found,
          error: null,
        };
      }
      const row = found[0] || null;
      if (!row && kind === "single") {
        return { data: null, error: { code: "PGRST116", message: "no rows" } };
      }
      return { data: row ? { ...row } : null, error: null };
    }
    if (this._op === "update") {
      if (s.accessCodesNoResendCountColumn && "email_manual_resend_count" in (this._patch ?? {})) {
        return { data: null, error: { code: "42703", message: "column email_manual_resend_count does not exist" } };
      }
      if (this.table === "access_codes" && s.accessCodesUpdateError) {
        return { data: null, error: s.accessCodesUpdateError };
      }
      if (this.table === "teacher_offer_orders") {
        if (s.teacherOfferOrdersMissingTable) {
          return {
            data: null,
            error: { code: "42P01", message: 'relation "public.teacher_offer_orders" does not exist' },
          };
        }
        if (s.teacherOfferOrdersError) {
          return { data: null, error: s.teacherOfferOrdersError };
        }
        if (s.teacherOfferOrdersNoMeetColumn && "meet_links_sent_at" in (this._patch ?? {})) {
          return { data: null, error: { code: "42703", message: "column meet_links_sent_at does not exist" } };
        }
      }
      const matched = this._rows().filter((r) => this._match(r));
      if (this.table === "access_codes") {
        for (const row of matched) {
          const nextRow = { ...row, ...this._patch };
          const checkErr = validateAccessCodeRow(nextRow);
          if (checkErr) {
            return { data: null, error: checkErr };
          }
        }
      }
      if (this.table === "teacher_offer_orders") {
        for (const row of matched) {
          const nextRow = { ...row, ...this._patch };
          const checkErr = validateTeacherOrderRow(nextRow);
          if (checkErr) {
            return { data: null, error: checkErr };
          }
        }
      }
      for (const row of matched) {
        Object.assign(row, this._patch);
      }
      if (kind === "maybeSingle") {
        return { data: matched[0] ? { id: matched[0].id } : null, error: null };
      }
      if (kind === "single") {
        if (!matched[0]) {
          return { data: null, error: { code: "PGRST116", message: "no rows" } };
        }
        return { data: { id: matched[0].id }, error: null };
      }
      // `.update(...).select("id")` renvoie les lignes touchées.
      return { data: matched.map((r) => ({ id: r.id })), error: null };
    }
    if (this._op === "insert") {
      if (this.table === "teacher_offer_orders") {
        if (s.teacherOfferOrdersMissingTable) {
          return {
            data: null,
            error: { code: "42P01", message: 'relation "public.teacher_offer_orders" does not exist' },
          };
        }
        if (s.teacherOfferOrdersError) {
          return { data: null, error: s.teacherOfferOrdersError };
        }
        if (s.teacherOfferOrdersNoMeetColumn && this._columns?.includes("meet_links_sent_at")) {
          return { data: null, error: { code: "42703", message: "column meet_links_sent_at does not exist" } };
        }
        const row = {
          created_at: new Date(Date.now()).toISOString(),
          stripe_payment_intent_id: null,
          customer_email: null,
          custom_field_value: null,
          amount_total: null,
          currency: null,
          status: "paid",
          confirmation_email_sent_at: null,
          confirmation_email_provider_id: null,
          internal_alert_sent_at: null,
          refund_alert_sent_at: null,
          meet_links_sent_at: null,
          ...this._insertRow,
        };
        const checkErr = validateTeacherOrderRow(row);
        if (checkErr) {
          return { data: null, error: checkErr };
        }
        if (
          row.stripe_session_id &&
          s.teacherOfferOrders.some((r) => r.stripe_session_id === row.stripe_session_id)
        ) {
          return { data: null, error: { code: UNIQUE_VIOLATION, message: "duplicate teacher session" } };
        }
        row.id = "to_" + ++s.idSeq;
        s.teacherOfferOrders.push(row);
        return { data: { ...row }, error: null };
      }
      if (this.table === "email_sequence_sends") {
        if (s.sequenceInsertError) {
          return { data: null, error: s.sequenceInsertError };
        }
        const row = { ...this._insertRow };
        // Reproduit l'index UNIQUE(lead_id, step) : c'est lui qui porte
        // l'idempotence en production, le test doit l'exercer vraiment.
        if (
          s.sequenceSends.some((r) => r.lead_id === row.lead_id && r.step === row.step)
        ) {
          return { data: null, error: { code: UNIQUE_VIOLATION, message: "duplicate step" } };
        }
        row.id = "seq_" + ++s.idSeq;
        s.sequenceSends.push(row);
        return { data: { id: row.id }, error: null };
      }
      if (this.table === "leads") {
        s.lastLeadClientMode = this.clientMode;
        s.leadClientModes.push(this.clientMode);
        // Erreur simulée par le test (Supabase indisponible, contrainte, etc.).
        if (s.leadsInsertError) {
          return { data: null, error: s.leadsInsertError };
        }
        const leadRow = { ...this._insertRow, id: "lead_" + ++s.idSeq };
        if (
          leadRow.exam_goal === "epreuve_anticipee_maths_2027" &&
          s.leads.some((row) => row.exam_goal === leadRow.exam_goal && row.parent_email === leadRow.parent_email)
        ) {
          return { data: null, error: { code: UNIQUE_VIOLATION, message: "duplicate waitlist email" } };
        }
        s.leads.push(leadRow);
        return { data: { id: leadRow.id }, error: null };
      }
      if (s.accessCodesInsertError) {
        return { data: null, error: s.accessCodesInsertError };
      }
      const row = {
        created_at: new Date(Date.now()).toISOString(),
        offer_id: null,
        email_delivery_status: null,
        email_sent_at: null,
        email_provider_id: null,
        email_last_attempt_at: null,
        email_manual_resend_count: 0,
        ...this._insertRow,
      };
      const checkErr = validateAccessCodeRow(row);
      if (checkErr) {
        return { data: null, error: checkErr };
      }
      if (s.accessCodes.some((r) => r.code === row.code)) {
        return { data: null, error: { code: UNIQUE_VIOLATION, message: "duplicate code" } };
      }
      if (
        row.stripe_session_id &&
        s.accessCodes.some((r) => r.stripe_session_id === row.stripe_session_id)
      ) {
        return { data: null, error: { code: UNIQUE_VIOLATION, message: "duplicate session" } };
      }
      row.id = "ac_" + ++s.idSeq;
      s.accessCodes.push(row);
      return {
        data: {
          id: row.id,
          code: row.code,
          offer_id: row.offer_id,
          parent_email: row.parent_email ?? null,
          created_at: row.created_at,
          status: row.status ?? null,
          email_delivery_status: row.email_delivery_status,
          email_sent_at: row.email_sent_at,
          email_provider_id: row.email_provider_id,
          email_last_attempt_at: row.email_last_attempt_at,
        },
        error: null,
      };
    }
    return { data: null, error: null };
  }
}

class FakeSupabase {
  constructor(clientMode) {
    this.clientMode = clientMode;
  }

  from(table) {
    return new Query(table, this.clientMode);
  }
}

export function createClient(_url, key) {
  const clientMode = key === process.env.SUPABASE_SERVICE_ROLE_KEY ? "admin" : "anon";
  store().supabaseClientModes.push(clientMode);
  return new FakeSupabase(clientMode);
}
