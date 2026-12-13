// Fake @supabase/supabase-js dédié aux tests des droits payants (access_codes,
// beta_access, practice_sessions + RPC activate_access_code). En mémoire, sans I/O.
// L'état vit dans globalThis.__QA_ACCESS__ ; le test le remet à zéro via resetDb().
import { randomUUID } from "node:crypto";

export function resetDb() {
  globalThis.__QA_ACCESS__ = {
    accessCodes: [],
    betaAccess: [],
    practiceSessions: [],
    queries: [],
    // "ok" | "missing" (PGRST202) | "error" | "bad_payload" | "no_rows"
    rpcMode: "ok",
    rpcCalls: [],
    // Erreurs injectables : clé `${table}.${op}` -> objet erreur Supabase.
    errors: {},
    // Chaîne de verrou : émule FOR UPDATE dans la RPC.
    lock: Promise.resolve(),
    // Rappels exécutés juste avant une opération (`${table}.${op}`) : course simulée.
    beforeOp: {},
  };
  return globalThis.__QA_ACCESS__;
}

export function db() {
  return globalThis.__QA_ACCESS__ ?? resetDb();
}

const tick = () => new Promise((resolve) => setImmediate(resolve));

function rowsOf(table) {
  const state = db();
  if (table === "access_codes") return state.accessCodes;
  if (table === "beta_access") return state.betaAccess;
  if (table === "practice_sessions") return state.practiceSessions;
  throw new Error(`table inconnue dans le fake : ${table}`);
}

class Query {
  constructor(table) {
    this.table = table;
    this.op = "select";
    this.filters = [];
  }
  select() {
    return this;
  }
  insert(row) {
    this.op = "insert";
    this.row = Array.isArray(row) ? row[0] : row;
    return this;
  }
  update(patch) {
    this.op = "update";
    this.patch = patch;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  eq(col, val) {
    this.filters.push((row) => row[col] === val);
    return this;
  }
  maybeSingle() {
    return this.run("maybeSingle");
  }
  single() {
    return this.run("single");
  }
  then(onFulfilled, onRejected) {
    return this.run(null).then(onFulfilled, onRejected);
  }
  match(row) {
    return this.filters.every((f) => f(row));
  }
  async run(kind) {
    const state = db();
    await tick();
    state.queries.push(`${this.table}.${this.op}`);
    state.beforeOp[`${this.table}.${this.op}`]?.();
    const injected = state.errors[`${this.table}.${this.op}`];
    if (injected) return { data: null, error: injected };

    const rows = rowsOf(this.table);
    if (this.op === "select") {
      const found = rows.filter((r) => this.match(r));
      if (kind === null) return { data: found.map((r) => ({ ...r })), error: null };
      if (found.length > 1) {
        return { data: null, error: { code: "PGRST116", message: "multiple rows" } };
      }
      if (!found[0]) {
        return kind === "single"
          ? { data: null, error: { code: "PGRST116", message: "no rows" } }
          : { data: null, error: null };
      }
      return { data: { ...found[0] }, error: null };
    }
    if (this.op === "insert") {
      const row = { id: randomUUID(), ...this.row };
      if (this.table === "beta_access") {
        row.created_at = new Date().toISOString();
      }
      rows.push(row);
      return { data: { id: row.id }, error: null };
    }
    if (this.op === "update") {
      const matched = rows.filter((r) => this.match(r));
      for (const row of matched) Object.assign(row, this.patch);
      if (kind === null) return { data: matched.map((r) => ({ id: r.id })), error: null };
      return { data: matched[0] ? { id: matched[0].id } : null, error: null };
    }
    if (this.op === "delete") {
      for (let i = rows.length - 1; i >= 0; i--) {
        if (this.match(rows[i])) rows.splice(i, 1);
      }
      return { data: null, error: null };
    }
    return { data: null, error: null };
  }
}

// Port fidèle de supabase/migrations/2026-12-12-activate-access-code-rpc.sql.
function activateAccessCodeSql(args) {
  const state = db();
  const code = String(args.p_access_code ?? "").trim().toUpperCase();
  const email = String(args.p_parent_email ?? "").trim().toLowerCase();
  const pseudo = String(args.p_student_pseudo ?? "").trim();
  const level = String(args.p_current_level ?? "").trim();
  const reqGoal = String(args.p_requested_exam_goal ?? "").trim() || null;
  const out = (outcome, beta, ac, offer, goal) => [
    {
      outcome,
      beta_access_id: beta ?? null,
      access_code_id: ac ?? null,
      offer_id: offer ?? null,
      resolved_exam_goal: goal ?? null,
    },
  ];

  if (!code || !email || !pseudo || !level) return out("invalid_input");
  const row = state.accessCodes.find((r) => r.code === code);
  if (!row) return out("not_found");
  if (row.status === "used") return out("already_used", row.beta_access_id, row.id, row.offer_id);
  if (row.status === "revoked") return out("revoked", null, row.id, row.offer_id);
  if (row.status !== "unused") return out("invalid_status", null, row.id, row.offer_id);
  if (row.parent_email?.trim() && row.parent_email.trim().toLowerCase() !== email) {
    return out("email_mismatch", null, row.id, row.offer_id);
  }

  let goal;
  if (row.offer_id === null || row.offer_id === undefined) {
    if (!reqGoal || !["brevet", "bac-premiere", "terminale"].includes(reqGoal)) {
      return out("missing_legacy_goal", null, row.id, null);
    }
    goal = reqGoal;
  } else if (row.offer_id === "pack_revision_express_bac_2027") {
    goal = "terminale";
    if (reqGoal && reqGoal !== goal) return out("goal_mismatch", null, row.id, row.offer_id, goal);
  } else if (row.offer_id === "pack_premiere_maths_2027") {
    if (!(args.p_allow_session_required_offers ?? false)) {
      return out("session_not_configured", null, row.id, row.offer_id, "bac-premiere");
    }
    goal = "bac-premiere";
    if (reqGoal && reqGoal !== goal) return out("goal_mismatch", null, row.id, row.offer_id, goal);
  } else {
    return out("unknown_offer", null, row.id, row.offer_id);
  }

  const betaId = randomUUID();
  state.betaAccess.push({
    id: betaId,
    created_at: new Date().toISOString(),
    parent_email: email,
    student_pseudo: pseudo,
    exam_goal: goal,
    current_level: level,
    access_code: code,
  });
  row.parent_email = row.parent_email?.trim() || email;
  row.status = "used";
  row.used_at = new Date().toISOString();
  row.beta_access_id = betaId;
  return out("activated", betaId, row.id, row.offer_id, goal);
}

class FakeSupabase {
  from(table) {
    return new Query(table);
  }
  async rpc(name, args) {
    const state = db();
    state.rpcCalls.push({ name, args });
    if (name !== "activate_access_code") {
      return { data: null, error: { code: "PGRST202", message: "unknown function" } };
    }
    if (state.rpcMode === "missing") {
      return { data: null, error: { code: "PGRST202", message: "function not found" } };
    }
    if (state.rpcMode === "error") {
      return { data: null, error: { code: "XX000", message: "boom" } };
    }
    if (state.rpcMode === "bad_payload") return { data: [{ nope: true }], error: null };
    if (state.rpcMode === "no_rows") return { data: [], error: null };

    // FOR UPDATE : les appels concurrents se sérialisent.
    const previous = state.lock;
    let release;
    state.lock = new Promise((resolve) => {
      release = resolve;
    });
    await previous;
    try {
      await tick();
      return { data: activateAccessCodeSql(args), error: null };
    } finally {
      release();
    }
  }
}

export function createClient() {
  return new FakeSupabase();
}
