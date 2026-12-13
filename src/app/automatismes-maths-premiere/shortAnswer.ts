/**
 * Correction des réponses courtes des automatismes (format 2027).
 *
 * Principe : on compare des VALEURS (rationnels exacts, polynômes à coefficients
 * rationnels, ensembles de solutions), pas des chaînes. Aucun `eval`, aucune
 * dépendance : un petit analyseur lexical/syntaxique ne reconnaît que des
 * écritures finies et complètes ; une saisie tronquée ou inconnue est refusée.
 *
 * Quand la consigne impose une forme (fraction irréductible, pourcentage,
 * écriture scientifique, développé réduit, factorisé), une valeur juste écrite
 * autrement renvoie le statut « format » : elle n’est pas comptée, mais le
 * message dit clairement que la valeur est juste.
 */
import type { AutomationQuestion } from "./questions";

export type AnswerVerdict = {
  status: "correct" | "format" | "wrong";
  note?: string;
};

const CORRECT: AnswerVerdict = { status: "correct" };
const WRONG: AnswerVerdict = { status: "wrong" };
const format = (note: string): AnswerVerdict => ({ status: "format", note });

const MAX_INPUT_LENGTH = 120;

/* ───────────────────────── Rationnels exacts ───────────────────────── */

type Q = { n: number; d: number };

function gcd(a: number, b: number): number {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    throw new Error("entier hors limites");
  }
  let x = a < 0 ? -a : a;
  let y = b < 0 ? -b : b;
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}
function q(n: number, d: number = 1): Q {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) {
    throw new Error("entier hors limites");
  }
  if (d === 0) throw new Error("division par zéro");
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return { n: (sign * n) / g, d: (sign * d) / g };
}
const qAdd = (a: Q, b: Q) => {
  const left = a.n * b.d;
  const right = b.n * a.d;
  if (!Number.isSafeInteger(left) || !Number.isSafeInteger(right)) {
    throw new Error("entier hors limites");
  }
  return q(left + right, a.d * b.d);
};
const qMul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
const qNeg = (a: Q) => q(-a.n, a.d);
const qInv = (a: Q) => q(a.d, a.n);
const qEq = (a: Q, b: Q) => a.n === b.n && a.d === b.d;
const qZero = (a: Q) => a.n === 0;
const qCmp = (a: Q, b: Q) => {
  const l = a.n * b.d;
  const r = b.n * a.d;
  if (!Number.isSafeInteger(l) || !Number.isSafeInteger(r)) {
    throw new Error("entier hors limites");
  }
  return l < r ? -1 : l > r ? 1 : 0;
};

/** « 12 », « 0,5 », « 0.5 » → rationnel exact. */
function decimalToQ(text: string): Q {
  if (text.replace(/\D/g, "").length > 12) throw new Error("nombre trop long");
  const [intPart, fracPart = ""] = text.replace(".", ",").split(",");
  return q(Number(intPart + fracPart), 10 ** fracPart.length);
}

/* ───────────────────────── Normalisation ───────────────────────── */

const SUPERSCRIPTS: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
  "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-",
};

export function normalizeInput(raw: string): string {
  return raw
    .normalize("NFC")
    .toLowerCase()
    .replace(/[   ]/g, " ")
    .replace(/[−–—‒]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[≤⩽]/g, "<=")
    .replace(/[≥⩾]/g, ">=")
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => `^${[...run].map((c) => SUPERSCRIPTS[c]).join("")}`)
    .replace(/∞/g, "inf")
    .replace(/∈/g, " in ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Supprime les espaces autour des opérateurs et à l’intérieur des chiffres. */
function squash(text: string): string {
  return text.replace(/\s*([+\-*/=<>^;()[\]{}%€])\s*/g, "$1").replace(/\s+/g, " ").trim();
}

/* ───────────────────────── Nombres isolés ───────────────────────── */

type ParsedNumber = {
  value: Q;
  shape: "int" | "decimal" | "fraction";
  reduced: boolean;
  percent: boolean;
};

const NUMBER_RE = /^([+-])?(\d+(?:[.,]\d+)?)(?:\/(\d+(?:[.,]\d+)?))?(%)?$/;

/** Un seul nombre : entier, décimal ou fraction a/b, signe et % facultatifs. */
function parseNumber(text: string): ParsedNumber | null {
  const match = NUMBER_RE.exec(squash(text));
  if (!match) return null;
  const [, sign, top, bottom, percent] = match;
  let value = decimalToQ(top);
  let reduced = true;
  if (bottom !== undefined) {
    const den = decimalToQ(bottom);
    if (qZero(den)) return null;
    const integers = !/[.,]/.test(top) && !/[.,]/.test(bottom);
    reduced = integers && gcd(Number(top), Number(bottom)) === 1;
    value = qMul(value, qInv(den));
  }
  if (sign === "-") value = qNeg(value);
  return {
    value,
    shape: bottom !== undefined ? "fraction" : /[.,]/.test(top) ? "decimal" : "int",
    reduced,
    percent: percent === "%",
  };
}

function expectedQ(text: string): Q {
  const parsed = parseNumber(normalizeInput(text));
  if (!parsed) throw new Error(`valeur attendue illisible : ${text}`);
  return parsed.value;
}

/* ───────────────────────── Polynômes à plusieurs lettres ───────────────────────── */

type Poly = Map<string, Q>; // clé de monôme "a1c2" → coefficient

const polyConst = (c: Q): Poly => (qZero(c) ? new Map() : new Map([["", c]]));
const polyVar = (v: string): Poly => new Map([[`${v}1`, q(1)]]);

function polyAdd(a: Poly, b: Poly): Poly {
  const out = new Map(a);
  for (const [key, coef] of b) {
    const sum = qAdd(out.get(key) ?? q(0), coef);
    if (qZero(sum)) out.delete(key);
    else out.set(key, sum);
  }
  return out;
}
const polyNeg = (a: Poly): Poly => new Map([...a].map(([k, c]) => [k, qNeg(c)]));
function mulKeys(k1: string, k2: string): string {
  const exps = new Map<string, number>();
  for (const key of [k1, k2]) {
    for (const m of Array.from(key.matchAll(/([a-z])(\d+)/g))) {
      exps.set(m[1], (exps.get(m[1]) ?? 0) + Number(m[2]));
    }
  }
  return [...exps].sort(([a], [b]) => (a < b ? -1 : 1)).map(([v, e]) => `${v}${e}`).join("");
}
function polyMul(a: Poly, b: Poly): Poly {
  let out: Poly = new Map();
  for (const [k1, c1] of a) {
    for (const [k2, c2] of b) {
      out = polyAdd(out, new Map([[mulKeys(k1, k2), qMul(c1, c2)]]));
    }
  }
  return out;
}
function polyPow(a: Poly, exp: number): Poly {
  let out = polyConst(q(1));
  for (let i = 0; i < exp; i += 1) out = polyMul(out, a);
  return out;
}
function polyEq(a: Poly, b: Poly): boolean {
  if (a.size !== b.size) return false;
  for (const [key, coef] of a) {
    const other = b.get(key);
    if (!other || !qEq(coef, other)) return false;
  }
  return true;
}
const polyDegree = (a: Poly): number =>
  Math.max(
    0,
    ...[...a.keys()].map((k) => [...k.matchAll(/(\d+)/g)].reduce((s, m) => s + Number(m[1]), 0)),
  );
const polyConstantValue = (a: Poly): Q | null =>
  a.size === 0 ? q(0) : a.size === 1 && a.has("") ? (a.get("") as Q) : null;

type PolyToken =
  | { t: "num"; v: Q }
  | { t: "var"; v: string }
  | { t: "op"; v: "+" | "-" | "*" | "/" | "^" | "(" | ")" };

function tokenizePoly(text: string, allowed: ReadonlySet<string>): PolyToken[] | null {
  const tokens: PolyToken[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === " ") {
      i += 1;
    } else if (/\d/.test(c)) {
      const m = /^\d+(?:[.,]\d+)?/.exec(text.slice(i)) as RegExpExecArray;
      tokens.push({ t: "num", v: decimalToQ(m[0]) });
      i += m[0].length;
    } else if (/[a-z]/.test(c)) {
      if (!allowed.has(c)) return null;
      tokens.push({ t: "var", v: c });
      i += 1;
    } else if ("+-*/^()".includes(c)) {
      tokens.push({ t: "op", v: c as "+" });
      i += 1;
    } else {
      return null;
    }
  }
  return tokens;
}

type ParsedPoly = {
  poly: Poly;
  /** Chaque terme du niveau supérieur ne contient ni parenthèse ni somme. */
  flat: boolean;
  /** Monômes du niveau supérieur sans doublon de degré/lettres. */
  distinct: boolean;
  /** Expression = un seul produit (pas de somme au niveau supérieur). */
  singleProduct: boolean;
  /** Facteurs entre parenthèses de degré ≥ 1 dans ce produit. */
  groupFactors: number;
};

function parsePoly(text: string, allowed: ReadonlySet<string>): ParsedPoly | null {
  const tokens = tokenizePoly(text, allowed);
  if (!tokens || tokens.length === 0) return null;
  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (tok: PolyToken | undefined, v: string) => tok?.t === "op" && tok.v === v;

  type Term = { poly: Poly; parens: boolean; groups: number };
  class SyntaxFail extends Error {}

  function parseAtom(): { poly: Poly; paren: boolean } {
    const tok = tokens![pos];
    if (!tok) throw new SyntaxFail();
    if (tok.t === "num") {
      pos += 1;
      return { poly: polyConst(tok.v), paren: false };
    }
    if (tok.t === "var") {
      pos += 1;
      return { poly: polyVar(tok.v), paren: false };
    }
    if (isOp(tok, "(")) {
      pos += 1;
      const inner = parseSum(true);
      if (!isOp(peek(), ")")) throw new SyntaxFail();
      pos += 1;
      return { poly: inner.poly, paren: true };
    }
    throw new SyntaxFail();
  }

  function parsePower(): { poly: Poly; paren: boolean } {
    const base = parseAtom();
    if (isOp(peek(), "^")) {
      pos += 1;
      const wrapped = isOp(peek(), "(");
      if (wrapped) pos += 1;
      const tok = peek();
      if (tok?.t !== "num" || tok.v.d !== 1 || tok.v.n > 8) throw new SyntaxFail();
      pos += 1;
      if (wrapped) {
        if (!isOp(peek(), ")")) throw new SyntaxFail();
        pos += 1;
      }
      return { poly: polyPow(base.poly, Number(tok.v.n)), paren: base.paren };
    }
    return base;
  }

  function parseTerm(allowLeadingMinus: boolean): Term {
    let sign = q(1);
    if (isOp(peek(), "-")) {
      if (!allowLeadingMinus) throw new SyntaxFail();
      pos += 1;
      sign = q(-1);
    } else if (isOp(peek(), "+")) {
      if (!allowLeadingMinus) throw new SyntaxFail();
      pos += 1;
    }
    let poly = polyConst(sign);
    let parens = false;
    let groups = 0;
    let first = true;
    for (;;) {
      const next = peek();
      if (!first) {
        if (isOp(next, "*")) {
          pos += 1;
        } else if (isOp(next, "/")) {
          pos += 1;
          const divisor = parsePower();
          const constant = polyConstantValue(divisor.poly);
          if (!constant || qZero(constant)) throw new SyntaxFail();
          poly = polyMul(poly, polyConst(qInv(constant)));
          if (divisor.paren) parens = true;
          continue;
        } else if (next?.t === "var" || isOp(next, "(")) {
          // multiplication implicite : 2x, x(…), )(
        } else {
          break;
        }
      }
      first = false;
      const factor = parsePower();
      if (factor.paren) {
        parens = true;
        if (polyDegree(factor.poly) >= 1) groups += 1;
      }
      poly = polyMul(poly, factor.poly);
    }
    return { poly, parens, groups };
  }

  function parseSum(allowLeadingMinus: boolean): {
    poly: Poly;
    terms: Term[];
  } {
    const terms: Term[] = [parseTerm(allowLeadingMinus)];
    for (;;) {
      const next = peek();
      if (isOp(next, "+") || isOp(next, "-")) {
        const negative = next.v === "-";
        pos += 1;
        const term = parseTerm(false);
        terms.push(negative ? { ...term, poly: polyNeg(term.poly) } : term);
      } else {
        break;
      }
    }
    return { poly: terms.reduce((sum, t) => polyAdd(sum, t.poly), new Map() as Poly), terms };
  }

  try {
    const sum = parseSum(true);
    if (pos !== tokens.length) return null;
    const keys = sum.terms.map((t) => [...t.poly.keys()].join("|"));
    return {
      poly: sum.poly,
      flat: sum.terms.every((t) => !t.parens),
      distinct:
        new Set(keys).size === keys.length && sum.terms.every((t) => t.poly.size === 1),
      singleProduct: sum.terms.length === 1,
      groupFactors: sum.terms.length === 1 ? sum.terms[0].groups : 0,
    };
  } catch (error) {
    if (error instanceof SyntaxFail) return null;
    throw error;
  }
}

/* ───────────────────────── Ensembles de solutions ───────────────────────── */

type Bound = { v: Q | null; inf: -1 | 0 | 1; inc: boolean };
type Interval = { lo: Bound; hi: Bound };

const NEG_INF: Bound = { v: null, inf: -1, inc: false };
const POS_INF: Bound = { v: null, inf: 1, inc: false };

function parseBound(text: string): { v: Q | null; inf: -1 | 0 | 1 } | null {
  if (/^\+?inf$/.test(text)) return { v: null, inf: 1 };
  if (text === "-inf") return { v: null, inf: -1 };
  const n = parseNumber(text);
  if (!n || n.percent) return null;
  return { v: n.value, inf: 0 };
}

function boundEq(a: Bound, b: Bound): boolean {
  if (a.inf !== b.inf) return false;
  if (a.inf !== 0) return true;
  return qEq(a.v as Q, b.v as Q) && a.inc === b.inc;
}
const intervalEq = (a: Interval, b: Interval) => boundEq(a.lo, b.lo) && boundEq(a.hi, b.hi);

function intersect(a: Interval, b: Interval): Interval | null {
  const tighterLo = (x: Bound, y: Bound): Bound => {
    if (x.inf === -1) return y;
    if (y.inf === -1) return x;
    const c = qCmp(x.v as Q, y.v as Q);
    return c > 0 ? x : c < 0 ? y : { ...x, inc: x.inc && y.inc };
  };
  const tighterHi = (x: Bound, y: Bound): Bound => {
    if (x.inf === 1) return y;
    if (y.inf === 1) return x;
    const c = qCmp(x.v as Q, y.v as Q);
    return c < 0 ? x : c > 0 ? y : { ...x, inc: x.inc && y.inc };
  };
  return { lo: tighterLo(a.lo, b.lo), hi: tighterHi(a.hi, b.hi) };
}

/** x ◇ b  ou  b ◇ x  (◇ ∈ <, <=, >, >=) → intervalle. */
function simpleInequality(text: string): Interval | null {
  const m = /^(?:x(<=|>=|<|>)(.+)|(.+?)(<=|>=|<|>)x)$/.exec(text);
  if (!m) return null;
  let op: string;
  let boundText: string;
  if (m[1]) {
    op = m[1];
    boundText = m[2];
  } else {
    // b ◇ x  ⇔  x ◇' b (sens inversé)
    op = { "<": ">", "<=": ">=", ">": "<", ">=": "<=" }[m[4]] as string;
    boundText = m[3];
  }
  const b = parseBound(boundText);
  if (!b || b.inf !== 0) return null;
  const inc = op.endsWith("=");
  return op.startsWith(">")
    ? { lo: { v: b.v, inf: 0, inc }, hi: POS_INF }
    : { lo: NEG_INF, hi: { v: b.v, inf: 0, inc } };
}

function parseSolutionSet(raw: string): Interval | null {
  let text = normalizeInput(raw);
  text = text.replace(/^(?:s\s*=\s*)/, "").replace(/^x in /, "");
  const conj = text.split(/\s+et\s+/);
  if (conj.length === 1) {
    const flat = squash(text).replace(/\s/g, "");
    const bracket = /^([[\]])([^;[\]]+);([^;[\]]+)([[\]])$/.exec(flat);
    if (bracket) {
      const lo = parseBound(bracket[2]);
      const hi = parseBound(bracket[3]);
      if (!lo || !hi || lo.inf === 1 || hi.inf === -1) return null;
      const loInc = bracket[1] === "[";
      const hiInc = bracket[4] === "]";
      if ((lo.inf !== 0 && loInc) || (hi.inf !== 0 && hiInc)) return null;
      if (lo.inf === 0 && hi.inf === 0 && qCmp(lo.v as Q, hi.v as Q) >= 0) return null;
      return {
        lo: { ...lo, inc: lo.inf === 0 && loInc },
        hi: { ...hi, inc: hi.inf === 0 && hiInc },
      };
    }
    // chaîne a < x < b
    const chain = /^(.+?)(<=|<)x(<=|<)(.+)$|^(.+?)(>=|>)x(>=|>)(.+)$/.exec(flat);
    if (chain) {
      const lowFirst = chain[1] !== undefined;
      const [aText, op1, op2, bText] = lowFirst
        ? [chain[1], chain[2], chain[3], chain[4]]
        : [chain[5], chain[6], chain[7], chain[8]];
      const a = parseBound(aText);
      const b = parseBound(bText);
      if (!a || !b || a.inf !== 0 || b.inf !== 0) return null;
      const [lo, hi, loOp, hiOp] = lowFirst
        ? [a, b, op1, op2]
        : [b, a, op2, op1];
      if (qCmp(lo.v as Q, hi.v as Q) >= 0) return null;
      return {
        lo: { v: lo.v, inf: 0, inc: loOp.endsWith("=") },
        hi: { v: hi.v, inf: 0, inc: hiOp.endsWith("=") },
      };
    }
    return simpleInequality(flat);
  }
  if (conj.length !== 2) return null;
  const a = simpleInequality(squash(conj[0]).replace(/\s/g, ""));
  const b = simpleInequality(squash(conj[1]).replace(/\s/g, ""));
  return a && b ? intersect(a, b) : null;
}

/* ───────────────────────── Spécifications par question ───────────────────────── */

type NumberForm = "any" | "irreducible" | "irreducibleOrDecimal" | "integer";

export type ShortAnswerSpec =
  | {
      kind: "number";
      value: string;
      form?: NumberForm;
      /** Écritures « a = … » acceptées avant le nombre. */
      lhs?: readonly string[];
      units?: readonly string[];
      /** Accolades {6} / S = {6} acceptées. */
      braces?: boolean;
      /** Écriture en pourcentage équivalent acceptée (ex. probabilités). */
      allowPercent?: boolean;
    }
  | { kind: "percent"; value: string; signedWords?: boolean }
  | { kind: "science"; mantissa: string; exponent: number }
  | { kind: "pair"; values: readonly [string, string]; symmetric?: boolean }
  | {
      kind: "poly";
      value: string;
      vars: string;
      lhs?: string;
      /** « développer et réduire » : somme de monômes distincts. */
      reduced?: boolean;
      /** « factoriser » : produit d’au moins deux facteurs non constants. */
      factorized?: boolean;
    }
  | { kind: "interval"; value: string };

export const N = (value: string, extra: Partial<Extract<ShortAnswerSpec, { kind: "number" }>> = {}): ShortAnswerSpec => ({
  kind: "number",
  value,
  ...extra,
});

const SPECS: Record<string, ShortAnswerSpec> = {
  "calcul-01": N("11/12", { form: "irreducible" }),
  "calcul-02": N("7/12", { form: "irreducible" }),
  "calcul-03": N("1/14", { form: "irreducible" }),
  "calcul-04": N("1/8", { form: "irreducibleOrDecimal" }),
  "calcul-05": N("27", { form: "integer" }),
  "calcul-06": N("9"),
  "calcul-07": N("8"),
  "calcul-08": { kind: "science", mantissa: "1,8", exponent: 4 },
  "calcul-09": N("24", {
    units: ["images par seconde", "images/seconde", "images/s", "image/s", "img/s", "images"],
  }),
  "calcul-10": N("5/6", { form: "irreducible" }),
  "algebre-01": { kind: "poly", value: "x^2+6x+9", vars: "x", reduced: true },
  "algebre-02": { kind: "poly", value: "4x^2-9", vars: "x", factorized: true },
  "algebre-03": N("6", { lhs: ["x", "s"], braces: true }),
  "algebre-04": { kind: "pair", values: ["-5/2", "2"] },
  "algebre-05": { kind: "interval", value: "]-4;1[" },
  "algebre-06": { kind: "poly", value: "4x-11", vars: "x", reduced: true },
  "algebre-07": { kind: "interval", value: "[2;+inf[" },
  "algebre-08": { kind: "poly", value: "ec+b", vars: "ebc", lhs: "a" },
  "algebre-09": { kind: "pair", values: ["-3/2", "3/2"], symmetric: true },
  "algebre-10": N("50", { lhs: ["e"], units: ["joules", "joule", "j"] }),
  "proportions-01": N("36"),
  "proportions-02": N("1,12"),
  "proportions-03": { kind: "percent", value: "-4", signedWords: true },
  "proportions-04": N("120", { units: ["euros", "euro", "€"] }),
  "proportions-05": { kind: "percent", value: "15" },
  "proportions-06": N("6", {
    units: ["points de pourcentage", "point de pourcentage", "points", "point", "pts", "pt"],
  }),
  "proportions-07": { kind: "percent", value: "15", signedWords: true },
  "proportions-08": { kind: "percent", value: "25", signedWords: true },
  "proportions-09": { kind: "percent", value: "21", signedWords: true },
  "proportions-10": N("30", { units: ["élèves", "eleves", "élève", "eleve"] }),
  "fonctions-01": N("2", { lhs: ["m", "a"] }),
  "fonctions-02": N("-2", { lhs: ["f(2)"] }),
  "fonctions-03": N("3", { lhs: ["x"] }),
  "fonctions-04": { kind: "poly", value: "-2x+7", vars: "x", lhs: "y", reduced: true },
  "fonctions-05": N("15", { lhs: ["y", "f(-2)"] }),
  "fonctions-06": { kind: "pair", values: ["-2", "2"], symmetric: true },
  "fonctions-07": N("2", { lhs: ["min", "g(3)"] }),
  "fonctions-08": { kind: "interval", value: "]-inf;3[" },
  "geometrie-01": N("10", { lhs: ["bc"], units: ["cm"] }),
  "geometrie-02": N("18", { units: ["cm^2", "cm2", "cm²"] }),
  "geometrie-03": N("6", { lhs: ["rs"], units: ["cm"] }),
  "statistiques-01": N("7,5", { lhs: ["m", "moyenne"] }),
  "statistiques-02": N("12", { lhs: ["m", "moyenne"] }),
  "statistiques-03": N("4", { lhs: ["me", "médiane", "mediane"] }),
  "statistiques-04": N("9"),
  "probabilites-01": N("0,73", { allowPercent: true }),
  "probabilites-02": N("1/4", { allowPercent: true }),
  "probabilites-03": N("0,2", { allowPercent: true }),
  "probabilites-04": N("3/5", { allowPercent: true }),
  "probabilites-05": N("0,32", { allowPercent: true }),
};

/* ───────────────────────── Évaluation ───────────────────────── */

/** Retire un préfixe « x = » et des unités, dans l’ordre ; null si rien d’autre ne reste. */
function stripWrappers(
  input: string,
  options: { lhs?: readonly string[]; units?: readonly string[]; braces?: boolean },
): string | null {
  let text = squash(input);
  const eq = text.indexOf("=");
  if (eq !== -1) {
    const left = text.slice(0, eq).replace(/\s/g, "");
    if (!options.lhs?.includes(left)) return null;
    text = text.slice(eq + 1).trim();
  }
  if (text.startsWith("{") || text.endsWith("}")) {
    if (!options.braces || !(text.startsWith("{") && text.endsWith("}"))) return null;
    text = text.slice(1, -1).trim();
  }
  const units = [...(options.units ?? [])].sort((a, b) => b.length - a.length);
  for (const unit of units) {
    const u = squash(normalizeInput(unit));
    if (text.endsWith(u) && text.length > u.length) {
      const head = text.slice(0, text.length - u.length);
      if (/[\d% ]$/.test(head)) {
        text = head.trim();
        break;
      }
    }
  }
  return text;
}

function checkNumber(input: string, spec: Extract<ShortAnswerSpec, { kind: "number" }>): AnswerVerdict {
  const text = stripWrappers(input, spec);
  if (text === null) return WRONG;
  const parsed = parseNumber(text);
  if (!parsed) return WRONG;
  if (parsed.percent && !spec.allowPercent) return WRONG;
  let value = parsed.value;
  if (parsed.percent) value = qMul(value, q(1, 100));
  if (!qEq(value, expectedQ(spec.value))) return WRONG;
  if (parsed.percent) return CORRECT;

  switch (spec.form) {
    case "irreducible":
      if (parsed.shape === "decimal") {
        return format("Ta valeur est juste, mais la consigne demande une fraction irréductible (pas un décimal).");
      }
      if (!parsed.reduced) {
        return format("Ta valeur est juste, mais la fraction n’est pas irréductible : simplifie-la.");
      }
      return CORRECT;
    case "irreducibleOrDecimal":
      if (parsed.shape === "fraction" && !parsed.reduced) {
        return format("Ta valeur est juste, mais la fraction n’est pas irréductible : simplifie-la ou écris un décimal.");
      }
      return CORRECT;
    case "integer":
      if (parsed.shape === "fraction") {
        return format("Ta valeur est juste, mais la consigne demande un entier.");
      }
      return CORRECT;
    default:
      return CORRECT;
  }
}

function checkPercent(input: string, spec: Extract<ShortAnswerSpec, { kind: "percent" }>): AnswerVerdict {
  let text = squash(normalizeInput(input));
  let negate = false;
  if (spec.signedWords) {
    const word = /^(baisse|diminution|réduction|reduction|hausse|augmentation)(?: de| d')?/.exec(text);
    if (word) {
      negate = /^(baisse|diminution|réduction|reduction)/.test(word[1]);
      text = text.slice(word[0].length).trim();
      if (/^[+-]/.test(text)) return WRONG;
    }
  }
  const parsed = parseNumber(text);
  if (!parsed || parsed.shape === "fraction") return WRONG;
  const expected = expectedQ(spec.value);
  let typed = parsed.value;
  if (negate) typed = qNeg(typed);
  if (qEq(typed, expected)) return CORRECT;
  if (!parsed.percent && qEq(typed, qMul(expected, q(1, 100)))) {
    return format("Ce nombre est la proportion correspondante, mais la consigne demande un pourcentage : écris-le avec « % ».");
  }
  return WRONG;
}

function checkScience(input: string, spec: Extract<ShortAnswerSpec, { kind: "science" }>): AnswerVerdict {
  const text = squash(normalizeInput(input)).replace(/\s/g, "");
  const m = /^([+-]?\d+(?:[.,]\d+)?)(?:\*|x|\.)10\^(?:(-?\d+)|\{(-?\d+)\}|\((-?\d+)\))$/.exec(text);
  const expectedM = decimalToQ(spec.mantissa);
  if (m) {
    const mantissa = parseNumber(m[1]);
    const exp = Number(m[2] ?? m[3] ?? m[4]);
    if (!mantissa) return WRONG;
    if (Math.abs(exp) > 12) return WRONG;
    const ten = (e: number) => (e >= 0 ? q(10 ** e) : q(1, 10 ** -e));
    const typedValue = qMul(mantissa.value, ten(exp));
    const expectedValue = qMul(expectedM, ten(spec.exponent));
    if (!qEq(typedValue, expectedValue)) return WRONG;
    const abs = mantissa.value.n < 0 ? qNeg(mantissa.value) : mantissa.value;
    if (qCmp(abs, q(1)) >= 0 && qCmp(abs, q(10)) < 0) return CORRECT;
    return format("Ta valeur est juste, mais ce n’est pas une écriture scientifique : le facteur devant 10 doit être compris entre 1 et 10.");
  }
  const plain = parseNumber(text);
  if (plain && !plain.percent) {
    const expectedValue = qMul(expectedM, q(10 ** spec.exponent));
    if (qEq(plain.value, expectedValue)) {
      return format("Ta valeur est juste, mais la consigne demande l’écriture scientifique (a × 10^n).");
    }
  }
  return WRONG;
}

function checkPair(input: string, spec: Extract<ShortAnswerSpec, { kind: "pair" }>): AnswerVerdict {
  let text = normalizeInput(input).replace(/^s\s*=\s*/, "");
  if (text.startsWith("{") || text.endsWith("}")) {
    if (!(text.startsWith("{") && text.endsWith("}"))) return WRONG;
    text = text.slice(1, -1).trim();
  }
  const parts = text.split(/\s*;\s*|\s+(?:et|ou)\s+/).map((p) => squash(p));
  const values: Q[] = [];
  for (const part of parts) {
    const body = part.replace(/^x=/, "");
    if (!body) return WRONG;
    const pm = /^±(.+)$/.exec(body);
    if (pm) {
      if (!spec.symmetric || parts.length !== 1) return WRONG;
      const n = parseNumber(pm[1]);
      if (!n || n.percent || n.value.n < 0) return WRONG;
      values.push(n.value, qNeg(n.value));
      continue;
    }
    const n = parseNumber(body);
    if (!n || n.percent) return WRONG;
    values.push(n.value);
  }
  if (values.length !== 2) return WRONG;
  const wanted = spec.values.map(expectedQ).sort(qCmp);
  const typed = [...values].sort(qCmp);
  return qEq(typed[0], wanted[0]) && qEq(typed[1], wanted[1]) ? CORRECT : WRONG;
}

function checkPoly(input: string, spec: Extract<ShortAnswerSpec, { kind: "poly" }>): AnswerVerdict {
  const allowed = new Set(spec.vars.split(""));
  let text = squash(normalizeInput(input));
  const eqCount = text.split("=").length - 1;
  if (eqCount > 1) return WRONG;
  if (eqCount === 1) {
    const [left, right] = text.split("=");
    if (!spec.lhs || left.trim() !== spec.lhs) return WRONG;
    text = right;
  }
  const typed = parsePoly(text, allowed);
  const expected = parsePoly(spec.value, allowed);
  if (!typed || !expected || !polyEq(typed.poly, expected.poly)) return WRONG;
  if (spec.reduced && !(typed.flat && typed.distinct)) {
    return format("Ta valeur est juste, mais la consigne demande une forme développée et réduite : regroupe les termes semblables.");
  }
  if (spec.factorized && !(typed.singleProduct && typed.groupFactors >= 2)) {
    return format("Ta valeur est juste, mais la consigne demande une forme factorisée : un produit de facteurs.");
  }
  return CORRECT;
}

function checkInterval(input: string, spec: Extract<ShortAnswerSpec, { kind: "interval" }>): AnswerVerdict {
  const typed = parseSolutionSet(input);
  const expected = parseSolutionSet(spec.value);
  return typed && expected && intervalEq(typed, expected) ? CORRECT : WRONG;
}

export function checkShortAnswer(userInput: string, question: AutomationQuestion): AnswerVerdict {
  const spec = SPECS[question.id];
  if (!spec) throw new Error(`Question sans spécification de correction : ${question.id}`);
  return checkShortAnswerAgainst(userInput, spec);
}

/** Même correction, pour une banque de questions qui porte sa propre spécification. */
export function checkShortAnswerAgainst(userInput: string, spec: ShortAnswerSpec): AnswerVerdict {
  if (!userInput || userInput.length > MAX_INPUT_LENGTH || !userInput.trim()) return WRONG;
  try {
    switch (spec.kind) {
      case "number":
        return checkNumber(normalizeInput(userInput), spec);
      case "percent":
        return checkPercent(userInput, spec);
      case "science":
        return checkScience(userInput, spec);
      case "pair":
        return checkPair(userInput, spec);
      case "poly":
        return checkPoly(userInput, spec);
      case "interval":
        return checkInterval(userInput, spec);
    }
  } catch {
    return WRONG;
  }
}

export function isShortAnswerCorrect(userInput: string, question: AutomationQuestion): boolean {
  return checkShortAnswer(userInput, question).status === "correct";
}

export const shortAnswerSpecIds: readonly string[] = Object.keys(SPECS);
