"use client";

import { useState } from "react";
import { Mail, MessageCircle, MessageSquare, Share2 } from "lucide-react";
import { trackEvent } from "@/lib/tracking";
import { buildTeacherShareLinks, type TeacherOfferKey } from "@/lib/teacherOffers";

type Props = { offer: TeacherOfferKey; sourcePage: string; ctaLocation: string };

const actionClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900";

export function TeacherOfferShare({ offer, sourcePage, ctaLocation }: Props) {
  const [open, setOpen] = useState(false);
  const links = buildTeacherShareLinks(offer);
  const track = (intent: string) =>
    trackEvent("click_share_parent", {
      source_page: sourcePage,
      cta_location: ctaLocation,
      intent,
      offer: offer === "stage" ? "stage_bac_blanc_terminale_2027_01" : "copie_corrigee_maths",
    });

  return (
    <div className="min-w-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
      >
        <Share2 className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
        <span>Envoyer cette page à un parent</span>
      </button>
      {open && (
        <div className="mt-2.5 grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-white p-3 min-[340px]:grid-cols-2 sm:flex sm:flex-wrap">
          <a href={links.whatsappHref} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp")} className={actionClass}>
            <MessageCircle className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <a href={links.smsHref} onClick={() => track("sms")} className={actionClass}>
            <MessageSquare className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
            <span>SMS</span>
          </a>
          <a href={links.emailHref} onClick={() => track("email")} className={actionClass}>
            <Mail className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
            <span>E-mail</span>
          </a>
        </div>
      )}
    </div>
  );
}
