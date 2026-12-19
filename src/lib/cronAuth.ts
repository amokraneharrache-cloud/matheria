import "server-only";

import { timingSafeEqual } from "node:crypto";

/**
 * Vérifie l'en-tête `Authorization: Bearer $CRON_SECRET` envoyé par Vercel Cron.
 * Sans `CRON_SECRET` configuré, refuse systématiquement.
 */
export function isCronAuthorized(request: Request): boolean {
  const expected = process.env.CRON_SECRET;

  if (!expected) {
    return false;
  }

  const provided = request.headers.get("authorization") ?? "";
  const expectedHeader = `Bearer ${expected}`;

  const a = Buffer.from(provided);
  const b = Buffer.from(expectedHeader);

  return a.length === b.length && timingSafeEqual(a, b);
}
