"use client";

import { useEffect, useState } from "react";
import { TeacherOfferButton } from "@/components/marketing/TeacherOfferButton";
import { TeacherOfferShare } from "@/components/marketing/TeacherOfferShare";
import { JsonLd } from "@/components/seo/JsonLd";
import { OfferViewTracker } from "@/components/tracking/OfferViewTracker";
import {
  areStageRegistrationsClosed,
  STAGE_OFFER_ID,
  STAGE_PATH,
  STAGE_PRICE,
  STAGE_REGISTRATION_DEADLINE,
  stageJsonLd,
} from "@/lib/teacherOffers";

export function StageRegistration({ initiallyClosed }: { initiallyClosed: boolean }) {
  const [closedInTab, setClosedInTab] = useState(false);
  const closed = initiallyClosed || closedInTab;

  useEffect(() => {
    if (closed) return;

    let timer: ReturnType<typeof setTimeout>;
    function checkDeadline() {
      clearTimeout(timer);
      if (areStageRegistrationsClosed()) {
        setClosedInTab(true);
      } else {
        const remaining = Date.parse(STAGE_REGISTRATION_DEADLINE.iso) - Date.now();
        // Les navigateurs bornent la durée d’un setTimeout à un entier signé de 32 bits.
        timer = setTimeout(checkDeadline, Math.max(0, Math.min(remaining, 2_147_483_647)));
      }
    }

    checkDeadline();
    document.addEventListener("visibilitychange", checkDeadline);
    window.addEventListener("pageshow", checkDeadline);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkDeadline);
      window.removeEventListener("pageshow", checkDeadline);
    };
  }, [closed]);

  return (
    <>
      <JsonLd data={stageJsonLd(closed)} />
      <div aria-live="polite">
        {closed ? (
          <p className="font-bold text-indigo-950">Inscriptions closes</p>
        ) : (
          <>
            <OfferViewTracker
              sourcePage={STAGE_PATH}
              offer={STAGE_OFFER_ID}
              price={STAGE_PRICE}
              currency="EUR"
              ctaLocation="stage_offer_card"
            />
            <p className="mb-2 text-sm leading-6 text-slate-700">
              Clôture des inscriptions le{" "}
              <time dateTime={STAGE_REGISTRATION_DEADLINE.iso}>{STAGE_REGISTRATION_DEADLINE.label}</time>.
            </p>
            <TeacherOfferButton offer="stage" sourcePage={STAGE_PATH} ctaLocation="stage_offer_card" />
            <div className="mt-4">
              <TeacherOfferShare offer="stage" sourcePage={STAGE_PATH} ctaLocation="stage_offer_share_parent" />
            </div>
          </>
        )}
      </div>
    </>
  );
}
