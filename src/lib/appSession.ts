import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const APP_SESSION_COOKIE_NAME = "sm_access_session";
export const APP_SESSION_SECRET_ENV_NAME = "APP_SESSION_SECRET";
export const APP_SESSION_MIN_SECRET_LENGTH = 32;
export const APP_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
export const APP_SESSION_MAX_CLOCK_SKEW_SECONDS = 60;

const TOKEN_VERSION = "v1";
const MAX_TOKEN_LENGTH = 1024;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ServerEnv = Readonly<Record<string, string | undefined>>;

export type AppSessionPayload = {
  readonly v: 1;
  readonly sub: string;
  readonly aid: string;
  readonly iat: number;
  readonly exp: number;
};

export type VerifyAppSessionTokenFailureReason =
  | "missing"
  | "misconfigured"
  | "malformed"
  | "invalid_signature"
  | "expired";

export type VerifyAppSessionTokenResult =
  | { readonly valid: true; readonly session: AppSessionPayload }
  | {
      readonly valid: false;
      readonly reason: VerifyAppSessionTokenFailureReason;
    };

export type SetAppSessionCookieResult =
  | { readonly ok: true; readonly expiresAtSeconds: number }
  | {
      readonly ok: false;
      readonly reason: "misconfigured" | "invalid_subject" | "cookie_write_failed";
    };

function getSessionSecretBytes(env: ServerEnv = process.env): Buffer | null {
  const rawSecret = env[APP_SESSION_SECRET_ENV_NAME];
  if (typeof rawSecret !== "string") {
    return null;
  }

  const trimmed = rawSecret.trim();
  if (trimmed.length < APP_SESSION_MIN_SECRET_LENGTH) {
    return null;
  }

  const bytes = Buffer.from(trimmed, "utf8");
  return bytes.length >= APP_SESSION_MIN_SECRET_LENGTH ? bytes : null;
}

export function isAppSessionConfigured(env: ServerEnv = process.env): boolean {
  return getSessionSecretBytes(env) !== null;
}

export function isSecureCookieRuntime(env: ServerEnv = process.env): boolean {
  if (env.VERCEL_ENV) {
    return env.VERCEL_ENV === "production" || env.VERCEL_ENV === "preview";
  }

  return env.NODE_ENV === "production";
}

function normalizeUuid(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim().toLowerCase();
  return UUID_PATTERN.test(trimmed) ? trimmed : null;
}

function computeSignatureBytes(signingInput: string, secretBytes: Buffer): Buffer {
  return createHmac("sha256", secretBytes)
    .update(signingInput, "utf8")
    .digest();
}

export function signAppSessionToken(
  params: {
    betaAccessId: string;
    accessCodeId: string;
    nowSeconds?: number;
    ttlSeconds?: number;
  },
  env: ServerEnv = process.env,
): string | null {
  const secretBytes = getSessionSecretBytes(env);
  if (!secretBytes) {
    return null;
  }

  const sub = normalizeUuid(params.betaAccessId);
  const aid = normalizeUuid(params.accessCodeId);
  if (!sub || !aid) {
    return null;
  }

  const nowSeconds =
    params.nowSeconds !== undefined
      ? Math.floor(params.nowSeconds)
      : Math.floor(Date.now() / 1000);
  const ttlSeconds =
    params.ttlSeconds !== undefined
      ? Math.floor(params.ttlSeconds)
      : APP_SESSION_TTL_SECONDS;

  if (
    !Number.isSafeInteger(nowSeconds) ||
    nowSeconds <= 0 ||
    !Number.isSafeInteger(ttlSeconds) ||
    ttlSeconds <= 0 ||
    ttlSeconds > APP_SESSION_TTL_SECONDS
  ) {
    return null;
  }

  // Le cookie ne contient jamais le code d'accès, le secret ni les coordonnées.
  const payload: AppSessionPayload = {
    v: 1,
    sub,
    aid,
    iat: nowSeconds,
    exp: nowSeconds + ttlSeconds,
  };

  const payloadEncoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signingInput = `${TOKEN_VERSION}.${payloadEncoded}`;
  const signatureEncoded = computeSignatureBytes(
    signingInput,
    secretBytes,
  ).toString("base64url");

  return `${signingInput}.${signatureEncoded}`;
}

export function verifyAppSessionToken(
  token: string | null | undefined,
  options: { nowSeconds?: number } = {},
  env: ServerEnv = process.env,
): VerifyAppSessionTokenResult {
  if (typeof token !== "string" || token.length === 0) {
    return { valid: false, reason: "missing" };
  }

  const secretBytes = getSessionSecretBytes(env);
  if (!secretBytes) {
    return { valid: false, reason: "misconfigured" };
  }

  if (token.length > MAX_TOKEN_LENGTH) {
    return { valid: false, reason: "malformed" };
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return { valid: false, reason: "malformed" };
  }

  const [version, payloadEncoded, signatureEncoded] = parts;
  if (
    version !== TOKEN_VERSION ||
    !payloadEncoded ||
    !signatureEncoded ||
    !BASE64URL_PATTERN.test(payloadEncoded) ||
    !BASE64URL_PATTERN.test(signatureEncoded)
  ) {
    return { valid: false, reason: "malformed" };
  }

  const providedSig = Buffer.from(signatureEncoded, "base64url");
  if (providedSig.toString("base64url") !== signatureEncoded) {
    return { valid: false, reason: "malformed" };
  }

  const expectedSig = computeSignatureBytes(
    `${version}.${payloadEncoded}`,
    secretBytes,
  );

  if (
    providedSig.length !== expectedSig.length ||
    !timingSafeEqual(providedSig, expectedSig)
  ) {
    return { valid: false, reason: "invalid_signature" };
  }

  let parsed: unknown;
  try {
    const rawJson = Buffer.from(payloadEncoded, "base64url").toString("utf8");
    parsed = JSON.parse(rawJson);
  } catch {
    return { valid: false, reason: "malformed" };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { valid: false, reason: "malformed" };
  }

  const record = parsed as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length !== 5) {
    return { valid: false, reason: "malformed" };
  }

  const sub = normalizeUuid(record.sub);
  const aid = normalizeUuid(record.aid);
  const iat = record.iat;
  const exp = record.exp;

  if (
    record.v !== 1 ||
    !sub ||
    !aid ||
    typeof iat !== "number" ||
    !Number.isSafeInteger(iat) ||
    iat <= 0 ||
    typeof exp !== "number" ||
    !Number.isSafeInteger(exp) ||
    exp <= iat ||
    exp - iat > APP_SESSION_TTL_SECONDS
  ) {
    return { valid: false, reason: "malformed" };
  }

  const nowSeconds =
    options.nowSeconds !== undefined
      ? Math.floor(options.nowSeconds)
      : Math.floor(Date.now() / 1000);

  if (!Number.isSafeInteger(nowSeconds) || nowSeconds <= 0) {
    return { valid: false, reason: "malformed" };
  }

  if (iat > nowSeconds + APP_SESSION_MAX_CLOCK_SKEW_SECONDS) {
    return { valid: false, reason: "malformed" };
  }

  if (nowSeconds >= exp) {
    return { valid: false, reason: "expired" };
  }

  return {
    valid: true,
    session: {
      v: 1,
      sub,
      aid,
      iat,
      exp,
    },
  };
}

export function getAppSessionCookieOptions(
  expiresAtSeconds: number,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  env: ServerEnv = process.env,
) {
  const maxAge = Math.max(0, expiresAtSeconds - nowSeconds);
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureCookieRuntime(env),
    path: "/",
    maxAge,
    expires: new Date(expiresAtSeconds * 1000),
  };
}

export async function setAppSessionCookie(
  params: {
    betaAccessId: string;
    accessCodeId: string;
    nowSeconds?: number;
  },
  env: ServerEnv = process.env,
): Promise<SetAppSessionCookieResult> {
  if (!isAppSessionConfigured(env)) {
    return { ok: false, reason: "misconfigured" };
  }

  const nowSeconds =
    params.nowSeconds !== undefined
      ? Math.floor(params.nowSeconds)
      : Math.floor(Date.now() / 1000);

  const token = signAppSessionToken(
    {
      betaAccessId: params.betaAccessId,
      accessCodeId: params.accessCodeId,
      nowSeconds,
      ttlSeconds: APP_SESSION_TTL_SECONDS,
    },
    env,
  );

  if (!token) {
    return { ok: false, reason: "invalid_subject" };
  }

  const expiresAtSeconds = nowSeconds + APP_SESSION_TTL_SECONDS;

  try {
    const cookieStore = await cookies();
    cookieStore.set(
      APP_SESSION_COOKIE_NAME,
      token,
      getAppSessionCookieOptions(expiresAtSeconds, nowSeconds, env),
    );
    return { ok: true, expiresAtSeconds };
  } catch {
    return { ok: false, reason: "cookie_write_failed" };
  }
}

export async function clearAppSessionCookie(
  env: ServerEnv = process.env,
): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    cookieStore.set(APP_SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookieRuntime(env),
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });
    return true;
  } catch {
    return false;
  }
}

export async function readAppSessionCookie(
  options: { nowSeconds?: number } = {},
  env: ServerEnv = process.env,
): Promise<VerifyAppSessionTokenResult> {
  let rawToken: string | undefined;
  try {
    const cookieStore = await cookies();
    rawToken = cookieStore.get(APP_SESSION_COOKIE_NAME)?.value;
  } catch {
    return { valid: false, reason: "missing" };
  }

  return verifyAppSessionToken(rawToken, options, env);
}
