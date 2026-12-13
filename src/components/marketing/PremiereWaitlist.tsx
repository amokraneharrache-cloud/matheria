"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { TrackedLink } from "@/components/tracking/TrackedLink";
import {
  PREMIERE_WAITLIST,
  PREMIERE_WAITLIST_CONSENT_LABEL,
  PREMIERE_WAITLIST_EXAM_GOAL,
  premiereWaitlistLocations,
  type PremiereWaitlistSource,
} from "@/lib/premiereWaitlist";
import { isPremiereSaleOpen, PACK_PREMIERE_PATH, PACK_PREMIERE_PRICE } from "@/lib/premiereOffer";
import { trackEvent } from "@/lib/tracking";
import { getStoredUtmEventParams } from "@/lib/utm";

const privacyHref = "/politique-confidentialite";
const memoHref = "/automatismes-maths-premiere#memo";
const focusClass = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800";
const textLinkClass = `font-semibold text-indigo-900 underline underline-offset-2 ${focusClass}`;

function waitlistEventParams(sourcePage: PremiereWaitlistSource) {
  return {
    source_page: sourcePage,
    cta_location: premiereWaitlistLocations[sourcePage],
    lead_magnet: PREMIERE_WAITLIST,
    level: "premiere",
    exam_goal: PREMIERE_WAITLIST_EXAM_GOAL,
  };
}

export function PremiereWaitlist({ sourcePage }: { sourcePage: PremiereWaitlistSource }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isSubmitting = useRef(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const eventParams = waitlistEventParams(sourcePage);
  const saleOpen = isPremiereSaleOpen();

  useEffect(() => {
    const heading = headingRef.current;
    // Vente ouverte : l’encart d’achat remplace le formulaire, rien à mesurer ici.
    if (!heading || saleOpen) return;

    const trackView = () => {
      trackEvent("lead_magnet_view", waitlistEventParams(sourcePage));
    };

    if (!("IntersectionObserver" in window)) {
      trackView();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect();
        trackView();
      }
    });
    observer.observe(heading);
    return () => observer.disconnect();
  }, [sourcePage, saleOpen]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting.current) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    if (!fields.has("marketingConsent")) return;

    isSubmitting.current = true;
    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/leads/planning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadMagnet: PREMIERE_WAITLIST,
          sourcePage,
          email: fields.get("email"),
          website: fields.get("website"),
          marketingConsent: true,
          utmSource: getStoredUtmEventParams().utm_source,
        }),
      });
      const result = (await response.json().catch(() => null)) as
        | { success?: boolean; saved?: boolean; duplicate?: boolean; message?: string }
        | null;
      if (!response.ok || !result?.success || !result.saved) {
        setErrorMessage(result?.message ?? "Impossible d’enregistrer ton inscription. Réessaie dans un instant.");
        setStatus("error");
        return;
      }

      if (!result.duplicate) {
        trackEvent("lead_magnet_request", eventParams);
        trackEvent("email_optin", { ...eventParams, marketing_consent: "true" });
      }
      form.reset();
      setStatus("success");
    } catch {
      setErrorMessage("Impossible d’enregistrer ton inscription. Réessaie dans un instant.");
      setStatus("error");
    } finally {
      isSubmitting.current = false;
    }
  }

  if (saleOpen) {
    return (
      <div className="mx-auto max-w-6xl px-4 pb-6 print:hidden">
        <section
          aria-labelledby="premiere-waitlist-title"
          className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 sm:p-6"
        >
          <h2 id="premiere-waitlist-title" ref={headingRef} className="text-xl font-bold text-slate-950">
            Le Pack Première 2027 est ouvert — {PACK_PREMIERE_PRICE} € en une fois
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-700">
            6 exercices guidés pas à pas et 2 sujets blancs complets inédits (n° 2 et n° 3) au format 2027,
            sans abonnement.
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-700">
            Les 50 automatismes et le sujet blanc n° 1 restent gratuits, sans compte. Tu peux aussi{" "}
            <TrackedLink
              href={memoHref}
              eventName="click_lead_magnet_premiere"
              eventParams={{ ...eventParams, destination_page: memoHref, link_type: "memo" }}
              className={textLinkClass}
            >
              ouvrir le mémo imprimable des automatismes
            </TrackedLink>
            .
          </p>
          {sourcePage !== PACK_PREMIERE_PATH && (
            <div className="mt-3">
              <TrackedLink
                href={PACK_PREMIERE_PATH}
                eventName="click_lead_magnet_premiere"
                eventParams={{ ...eventParams, destination_page: PACK_PREMIERE_PATH, link_type: "pack_page" }}
                className={`inline-flex min-h-11 items-center justify-center rounded-full bg-indigo-800 px-5 py-2 text-center text-sm font-bold text-white hover:bg-indigo-900 ${focusClass}`}
              >
                Voir le Pack Première — {PACK_PREMIERE_PRICE} €
              </TrackedLink>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-6 print:hidden">
      <section
        aria-labelledby="premiere-waitlist-title"
        className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 sm:p-6"
      >
        <h2 id="premiere-waitlist-title" ref={headingRef} className="text-xl font-bold text-slate-950">
          Pack Première · Épreuve anticipée 2027
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-700">
          Inscris-toi pour être prévenu par e-mail si un pack de révision pour la Première sort.
        </p>
        <p className="mt-1 text-sm leading-6 text-slate-700">
          Pour réviser dès maintenant,{" "}
          <TrackedLink
            href={memoHref}
            eventName="click_lead_magnet_premiere"
            eventParams={{ ...eventParams, destination_page: memoHref, link_type: "memo" }}
            className={textLinkClass}
          >
            ouvre le mémo imprimable des automatismes
          </TrackedLink>
          .
        </p>

        {sourcePage !== PACK_PREMIERE_PATH && (
          <p className="mt-1 text-sm leading-6 text-slate-700">
            <TrackedLink
              href={PACK_PREMIERE_PATH}
              eventName="click_lead_magnet_premiere"
              eventParams={{ ...eventParams, destination_page: PACK_PREMIERE_PATH, link_type: "pack_page" }}
              className={textLinkClass}
            >
              Voir ce que contiendra le Pack Première
            </TrackedLink>{" "}
            (exercices guidés, sujets blancs n° 2 et n° 3, prix prévu).
          </p>
        )}

        <form method="post" onSubmit={handleSubmit} className="mt-3 max-w-xl">
          <label htmlFor="premiere-waitlist-email" className="text-sm font-bold text-slate-900">
            Ton adresse e-mail
          </label>
          <input
            id="premiere-waitlist-email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className={`mt-1 block min-h-11 w-full rounded-lg border border-slate-500 bg-white px-3 text-base text-slate-950 ${focusClass}`}
          />
          <div className="hidden" aria-hidden="true">
            <label htmlFor="premiere-waitlist-website">Site web</label>
            <input id="premiere-waitlist-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm leading-5 text-slate-800">
            <input
              name="marketingConsent"
              type="checkbox"
              required
              className={`mt-0.5 h-5 w-5 shrink-0 accent-indigo-800 ${focusClass}`}
            />
            <span>{PREMIERE_WAITLIST_CONSENT_LABEL}</span>
          </label>
          <TrackedLink
            href={privacyHref}
            eventName="click_lead_magnet_premiere"
            eventParams={{ ...eventParams, destination_page: privacyHref, link_type: "privacy" }}
            className={`mt-1 inline-block text-sm ${textLinkClass}`}
          >
            Politique de confidentialité
          </TrackedLink>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              type="submit"
              disabled={status === "loading"}
              onClick={() => trackEvent("click_lead_magnet_premiere", { ...eventParams, link_type: "submit" })}
              className={`min-h-11 rounded-full bg-indigo-800 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-900 disabled:opacity-70 ${focusClass}`}
            >
              {status === "loading" ? "Inscription en cours…" : "Me prévenir à la sortie"}
            </button>
            <p role="status" className="text-sm font-semibold text-emerald-900">
              {status === "success" ? "Ton inscription est enregistrée." : ""}
            </p>
          </div>
          {status === "error" && (
            <p role="alert" className="mt-2 text-sm font-semibold text-red-900">{errorMessage}</p>
          )}
        </form>
      </section>
    </div>
  );
}
