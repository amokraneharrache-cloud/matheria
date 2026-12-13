import { OfferViewTracker } from "@/components/tracking/OfferViewTracker";
import { ShareWithParent } from "@/components/marketing/ShareWithParent";
import { TrackedLink } from "@/components/tracking/TrackedLink";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_OFFER_ID,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";

const offerHref = "/bac-maths-2027#offre";
const diagnosticHref = "/diagnostic";
const linkClassName =
  "inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-center text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900";

type TerminaleOfferProps = {
  sourcePage: string;
  ctaLocation: string;
  context: string;
};

export function TerminaleOffer({ sourcePage, ctaLocation, context }: TerminaleOfferProps) {
  const eventParams = {
    source_page: sourcePage,
    cta_location: ctaLocation,
    level: "terminale",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-6 print:hidden">
      <section
        aria-labelledby="terminale-offer-title"
        className="relative rounded-2xl border border-blue-200 bg-blue-50 p-4 text-left sm:p-6"
      >
        <OfferViewTracker
          sourcePage={sourcePage}
          offer={PACK_REVISION_EXPRESS_OFFER_ID}
          price={PACK_REVISION_EXPRESS_PRICE}
          currency="EUR"
          ctaLocation={ctaLocation}
        />
        <h2 id="terminale-offer-title" className="text-xl font-bold text-slate-950">
          {PACK_REVISION_EXPRESS_LABEL}
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-700">
          {context} Exercices guidés pas à pas, sujets type bac, plans de révision et suivi de tes scores.
          Conçu par un professeur de mathématiques.
        </p>
        <p className="mt-2 text-sm leading-5 text-slate-800">
          <strong>{PACK_REVISION_EXPRESS_PRICE} € en paiement unique.</strong>{" "}
          Remboursement intégral sans condition dans les {REFUND_WINDOW_DAYS} jours suivant l’achat.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <TrackedLink
            href={offerHref}
            eventName="click_bac2027_offer"
            eventParams={{
              ...eventParams,
              destination_page: offerHref,
              offer: PACK_REVISION_EXPRESS_OFFER_ID,
              price: PACK_REVISION_EXPRESS_PRICE,
              currency: "EUR",
            }}
            className={`${linkClassName} bg-blue-900 text-white hover:bg-blue-800`}
          >
            Voir l’offre
          </TrackedLink>
          <TrackedLink
            href={diagnosticHref}
            eventName="click_diagnostic"
            eventParams={{ ...eventParams, destination_page: diagnosticHref }}
            className={`${linkClassName} border border-blue-900 bg-white text-blue-900 hover:bg-blue-100`}
          >
            Essayer gratuitement, sans carte
          </TrackedLink>
        </div>
        <ShareWithParent
          sourcePage={sourcePage}
          ctaLocation={`${ctaLocation}_share_parent`}
          className="mt-3"
        />
      </section>
    </div>
  );
}
