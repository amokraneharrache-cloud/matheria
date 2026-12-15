import { OFFERS } from "@/lib/serverOffers";
import { verifiedPurchaseFromResolvedSession } from "@/lib/purchase";
import { purchaseTransactionId } from "@/lib/purchaseFingerprint";
import { stripe } from "@/lib/stripe";
import { getStripeOfferMode, resolveOfferFromStripeSession } from "@/lib/stripeOffers";

export const runtime = "nodejs";

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return reply({ verified: false }, 403);
  }
  let sessionId: unknown;
  try {
    sessionId = (await request.json())?.sessionId;
  } catch {
    return reply({ verified: false }, 400);
  }
  if (typeof sessionId !== "string" || !/^cs_(live|test)_[a-zA-Z0-9]{8,200}$/.test(sessionId)) {
    return reply({ verified: false }, 400);
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return reply({ verified: false }, 503);
  }

  const offerMode = getStripeOfferMode(process.env);
  const expectedPrefix = offerMode.mode === "live" ? "cs_live_" : "cs_test_";
  if (!sessionId.startsWith(expectedPrefix)) {
    return reply({ verified: false });
  }

  try {
    // URL data only identifies the session; the authenticated Stripe API proves payment and offer.
    const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items"] });
    if (session.id !== sessionId) {
      return reply({ verified: false });
    }
    const resolved = resolveOfferFromStripeSession(session, offerMode);
    if (!resolved.ok) {
      return reply({ verified: false });
    }
    const purchase = verifiedPurchaseFromResolvedSession(session, {
      id: resolved.offerId,
      label: OFFERS[resolved.offerId].label,
    });
    // L'identifiant de session ne repart jamais vers le navigateur ni la mesure : empreinte stable.
    return reply(
      purchase
        ? { verified: true, purchase: { ...purchase, transaction_id: purchaseTransactionId(session.id) } }
        : { verified: false },
    );
  } catch {
    // No email, access code, Stripe secret or raw Stripe error reaches the client/log.
    return reply({ verified: false }, 502);
  }
}
