import { TeacherTrackedLink } from "@/components/marketing/TeacherTrackedLink";
import {
  COPIE_LABEL,
  COPIE_PATH,
  COPIE_PRICE,
  STAGE_LABEL,
  STAGE_PATH,
  STAGE_PRICE,
  STAGE_REGISTRATION_DEADLINE,
  type TeacherOfferKey,
} from "@/lib/teacherOffers";

type Props = {
  sourcePage: string;
  ctaLocation: string;
  offers: TeacherOfferKey[];
  className?: string;
};

const linkClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-indigo-300 bg-white px-4 py-2 text-center text-sm font-bold text-indigo-950 transition-colors hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800";

// Bloc court « Avec un professeur » : renvoie vers les pages de vente.
export function TeacherOffersBlock({ sourcePage, ctaLocation, offers, className }: Props) {
  return (
    <section
      aria-labelledby={`avec-un-professeur-${ctaLocation}`}
      className={`px-4 py-8 print:hidden ${className ?? ""}`}
    >
      <div className="mx-auto max-w-6xl min-w-0 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 sm:p-6">
        <h2 id={`avec-un-professeur-${ctaLocation}`} className="text-xl font-bold text-slate-950 sm:text-2xl">
          Avec un professeur
        </h2>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-700">
          {offers.includes("stage")
            ? "Stage en visio pour les Terminales et correction de copie par un professeur."
            : "Un professeur de mathématiques peut corriger ta copie."}
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {offers.includes("stage") && (
            <TeacherTrackedLink
              href={STAGE_PATH}
              prefetch={false}
              eventName="click_teacher_stage_page"
              eventParams={{
                source_page: sourcePage,
                destination_page: STAGE_PATH,
                cta_location: ctaLocation,
                offer: "stage_bac_blanc_terminale_2027_01",
                price: STAGE_PRICE,
              }}
              className={linkClass}
            >
              {STAGE_LABEL} — 2 et 3 janvier · {STAGE_PRICE} € · Clôture le {STAGE_REGISTRATION_DEADLINE.label}
            </TeacherTrackedLink>
          )}
          {offers.includes("copie") && (
            <TeacherTrackedLink
              href={COPIE_PATH}
              eventName="click_teacher_copie_page"
              eventParams={{
                source_page: sourcePage,
                destination_page: COPIE_PATH,
                cta_location: ctaLocation,
                offer: "copie_corrigee_maths",
                price: COPIE_PRICE,
              }}
              className={linkClass}
            >
              {COPIE_LABEL.replace("Copie corrigée par un", "Ta copie corrigée par un")} · {COPIE_PRICE} €
            </TeacherTrackedLink>
          )}
        </div>
      </div>
    </section>
  );
}
