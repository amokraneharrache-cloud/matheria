"use client";

import { trackEvent } from "@/lib/tracking";
import { resolveTeacherOfferCta, type TeacherOfferKey } from "@/lib/teacherOffers";

type TeacherOfferButtonProps = {
  offer: TeacherOfferKey;
  sourcePage: string;
  ctaLocation: string;
  className?: string;
};

// Bouton de réservation : lien Stripe si la constante est renseignée dans
// `teacherOffers.ts`, sinon e-mail prérempli vers contact@. Un seul composant
// pour les deux états, afin qu’ils ne divergent pas.
export function TeacherOfferButton({ offer, sourcePage, ctaLocation, className }: TeacherOfferButtonProps) {
  const cta = resolveTeacherOfferCta(offer);
  const isStripe = cta.mode === "stripe";

  return (
    <div className="min-w-0">
      <a
        href={cta.href}
        {...(isStripe ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={() =>
          trackEvent(cta.eventName, {
            source_page: sourcePage,
            cta_location: ctaLocation,
            destination_page: isStripe ? "stripe_checkout" : "mailto_contact",
            offer: cta.offerId,
            level: offer === "stage" ? "terminale" : "premiere_terminale",
            price: cta.price,
            currency: "EUR",
            ...(isStripe ? { payment_provider: "stripe" } : {}),
          })
        }
        className={
          className ??
          "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-indigo-800 px-5 py-2 text-center text-base font-bold text-white shadow-sm transition-colors hover:bg-indigo-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800 sm:w-auto"
        }
      >
        {cta.label}
      </a>
      {cta.mode === "email" && (
        <p className="mt-2 text-sm leading-6 text-slate-700">{cta.note}</p>
      )}
    </div>
  );
}
