import { ArrowRight, CalendarDays } from "lucide-react";
import { TrackedLink } from "@/components/tracking/TrackedLink";
import {
  isStageEnded,
  STAGE_DATES_LABEL,
  STAGE_MAX_STUDENTS,
  STAGE_OFFER_ID,
  STAGE_PATH,
  STAGE_PRICE,
  STAGE_REGISTRATION_DEADLINE,
} from "@/lib/teacherOffers";

export type StageTeaserProps = {
  topicLabel: string;
  topicFocus: string;
  sourcePage: string;
  ctaLocation: string;
  linkLabel?: string;
  nowMs?: number;
};

export function StageTeaser({
  topicLabel,
  topicFocus,
  sourcePage,
  ctaLocation,
  linkLabel = "Voir le programme du stage",
  nowMs,
}: StageTeaserProps) {
  if (isStageEnded(nowMs)) {
    return null;
  }

  const headingId = `stage-teaser-${ctaLocation}`;
  const summary = `${topicFocus} Deux séances de 2 h en visio avec un professeur de mathématiques, ${STAGE_DATES_LABEL}. ${STAGE_PRICE} € (Pack Révision Express inclus), ${STAGE_MAX_STUDENTS} élèves au plus.`;

  return (
    <aside
      aria-labelledby={headingId}
      className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 sm:p-6 print:hidden"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-indigo-900">
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Stage Bac blanc · Terminale spécialité</span>
          </p>
          <h2 id={headingId} className="mt-2 text-xl font-bold text-slate-950">
            {topicLabel}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
            {summary} Clôture des inscriptions le {STAGE_REGISTRATION_DEADLINE.label}.
          </p>
        </div>
        <TrackedLink
          href={STAGE_PATH}
          prefetch={false}
          eventName="click_stage_teaser"
          eventParams={{
            source_page: sourcePage,
            destination_page: STAGE_PATH,
            cta_location: ctaLocation,
            level: "terminale",
            offer: STAGE_OFFER_ID,
            price: STAGE_PRICE,
            currency: "EUR",
          }}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-indigo-300 bg-white px-5 py-2.5 text-center text-sm font-bold text-indigo-950 transition-colors hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </TrackedLink>
      </div>
    </aside>
  );
}
