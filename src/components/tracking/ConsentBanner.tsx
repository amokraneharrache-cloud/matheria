"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  consentButtonClass,
  consentLinkClass,
  TrackingPreferenceControls,
} from "@/components/tracking/TrackingPreferenceControls";
import { useTrackingConsent } from "@/components/tracking/useTrackingConsent";
import { CONSENT_STORAGE_ERROR, getTrackingMode, saveAudienceConsent } from "@/lib/audienceConsent";

export function ConsentBanner() {
  const pathname = usePathname();
  const status = useTrackingConsent();
  if (status !== "undecided" || getTrackingMode() === "off" ||
      pathname === "/preferences-confidentialite" ||
      /^\/(app|admin|api)(\/|$)/.test(pathname)) return null;

  return <Banner />;
}

function Banner() {
  const [saveError, setSaveError] = useState(false);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function closePanel() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <section aria-labelledby="cookie-consent-title" className="border-b border-slate-300 bg-slate-50 print:hidden">
      <div className="mx-auto max-w-5xl space-y-3 px-4 py-4">
        <h2 id="cookie-consent-title" className="font-bold text-slate-950">
          Cookies et mesure d’audience
        </h2>
        <p className="max-w-3xl text-sm leading-5 text-slate-700">
          Avec votre accord, SprintMaths utilise Google Analytics et des cookies pour comprendre quelles pages et étapes du parcours sont utilisées. Vous pouvez continuer à utiliser SprintMaths sans faire de choix. En cliquant sur « Accepter », vous confirmez avoir au moins 15 ans. Vous pouvez modifier votre choix à tout moment depuis « Gérer mes cookies ».
        </p>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button type="button" className={`${consentButtonClass} min-w-24`} onClick={() => {
            setSaveError(!saveAudienceConsent("granted"));
          }}>
            Accepter
          </button>
          <button type="button" className={`${consentButtonClass} min-w-24`} onClick={() => {
            saveAudienceConsent("denied");
          }}>
            Refuser
          </button>
          <button
            type="button"
            ref={trigger}
            aria-haspopup="dialog"
            onClick={() => {
              setOpen(true);
              dialog.current?.showModal();
            }}
            className={`rounded px-1 py-2 text-sm ${consentLinkClass}`}
          >
            Personnaliser
          </button>
          <Link href="/politique-confidentialite" className={`rounded px-1 py-2 text-sm ${consentLinkClass}`}>
            Politique de confidentialité
          </Link>
        </div>
        {saveError && <p className="text-sm text-slate-800" role="status">{CONSENT_STORAGE_ERROR}</p>}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="cookie-dialog-title"
        onClose={closePanel}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-xl border border-slate-300 bg-white p-4 text-slate-950 shadow-xl backdrop:bg-slate-950/50 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="cookie-dialog-title" className="text-xl font-extrabold">Gérer mes cookies</h2>
          <button
            type="button"
            aria-label="Fermer les préférences"
            onClick={() => dialog.current?.close()}
            className={`${consentButtonClass} min-w-10`}
          >
            ×
          </button>
        </div>
        {open && <TrackingPreferenceControls onClose={() => dialog.current?.close()} />}
      </dialog>
    </section>
  );
}
