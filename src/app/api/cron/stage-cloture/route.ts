import { isCronAuthorized } from "@/lib/cronAuth";
import { absoluteUrl } from "@/lib/site";
import { runStageClosure } from "@/lib/stageClosure";

export const runtime = "nodejs";
export const maxDuration = 60;

async function handle(request: Request) {
  if (!isCronAuthorized(request)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const result = await runStageClosure({
    siteUrl: absoluteUrl("/"),
    allowEarlyWait: true,
  });

  if (!result.ok) {
    return Response.json(
      {
        error: result.error,
        stripeLinkStatus: result.stripeLinkStatus,
      },
      { status: result.status },
    );
  }

  if ("skipped" in result) {
    return Response.json({ skipped: result.skipped });
  }

  // Réponse volontairement agrégée : aucun e-mail, aucun prénom, aucun secret.
  return Response.json(result);
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
