"use client";

import { useLayoutEffect, useRef, useState } from "react";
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
  const [scrolls, setScrolls] = useState(false);
  const banner = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const section = banner.current;
    if (!section) return;

    const root = document.documentElement;
    const reserveSpace = () => {
      root.style.setProperty("--consent-banner-height", `${section.getBoundingClientRect().height}px`);
      // Only a banner that really scrolls needs a keyboard stop to be scrollable.
      setScrolls(section.scrollHeight > section.clientHeight + 1);
    };
    reserveSpace();
    const observer = new ResizeObserver(reserveSpace);
    observer.observe(section);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--consent-banner-height");
    };
  }, []);

  return (
    <>
      <section
        ref={banner}
        aria-labelledby="cookie-consent-title"
        tabIndex={scrolls ? 0 : undefined}
        className="fixed inset-x-0 bottom-0 z-[60] max-h-[60dvh] overflow-y-auto overscroll-contain border-t border-slate-300 bg-slate-50 shadow-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-800 print:hidden"
      >
        <div className="mx-auto max-w-5xl space-y-2 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:pt-3">
          <p id="cookie-consent-title" className="font-bold text-slate-950">
            Cookies et mesure d’audience
          </p>
          <p className="max-w-3xl text-[0.8125rem] leading-[1.125rem] text-slate-700 sm:text-sm sm:leading-5">
            Avec votre accord, Google Analytics et ses cookies mesurent la fréquentation du site et l’usage de l’espace élève. Vous pouvez continuer sans choisir et modifier votre choix à tout moment depuis « Gérer mes cookies ». En cliquant sur « Accepter », vous confirmez avoir au moins 15 ans.
          </p>
          <div className="flex flex-col gap-1 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center min-[480px]:gap-3">
            <div className="grid grid-cols-2 gap-2 min-[480px]:contents">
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
            </div>
            <div className="flex flex-wrap items-center gap-x-3 min-[480px]:contents">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  // The native dialog restores the focus it captured when opening.
                  event.currentTarget.focus();
                  setOpen(true);
                  dialog.current?.showModal();
                }}
                className={`rounded px-1 py-1.5 text-[0.8125rem] sm:text-sm ${consentLinkClass}`}
              >
                Personnaliser
              </button>
              <Link href="/politique-confidentialite" className={`rounded px-1 py-1.5 text-[0.8125rem] sm:text-sm ${consentLinkClass}`}>
                Politique de confidentialité
              </Link>
            </div>
          </div>
          {saveError && <p className="text-sm text-slate-800" role="status">{CONSENT_STORAGE_ERROR}</p>}
        </div>
        <dialog
          ref={dialog}
          aria-labelledby="cookie-dialog-title"
          onClose={() => setOpen(false)}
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
      <div aria-hidden="true" className="h-[var(--consent-banner-height,0px)] shrink-0 print:hidden" />
    </>
  );
}
