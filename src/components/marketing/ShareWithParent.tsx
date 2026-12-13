"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Mail,
  MessageCircle,
  MessageSquare,
  Share2,
} from "lucide-react";
import {
  buildShareParentLinks,
  getShareParentOfferConfig,
  type ShareParentChannel,
  type ShareParentOffer,
} from "@/lib/shareParent";
import { trackEvent } from "@/lib/tracking";
import { cn } from "@/lib/utils";

type ShareWithParentProps = {
  sourcePage: string;
  ctaLocation: string;
  className?: string;
  align?: "left" | "center";
  /** Pack partagé ; « terminale » (Pack Révision Express) par défaut. */
  offer?: ShareParentOffer;
};

type CopyStatus = "idle" | "copied" | "fallback";

const actionClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900";

function copyWithExecCommand(text: string): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  document.body.appendChild(textarea);

  try {
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export function ShareWithParent({
  sourcePage,
  ctaLocation,
  className,
  align = "left",
  offer = "terminale",
}: ShareWithParentProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const panelId = useId();
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const resetTimerRef = useRef<number | null>(null);

  const { message, whatsappHref, smsHref, emailHref } = buildShareParentLinks(offer);
  const offerConfig = getShareParentOfferConfig(offer);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  function trackShare(channel: ShareParentChannel) {
    trackEvent("click_share_parent", {
      source_page: sourcePage,
      cta_location: ctaLocation,
      intent: channel,
      offer: offerConfig.offerId,
      level: offerConfig.level,
    });
  }

  async function handleCopy() {
    trackShare("copy");

    let copied = false;
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(message);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      copied = copyWithExecCommand(message);
    }

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    if (copied) {
      setCopyStatus("copied");
      resetTimerRef.current = window.setTimeout(() => {
        setCopyStatus("idle");
        resetTimerRef.current = null;
      }, 3000);
    } else {
      setCopyStatus("fallback");
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && isOpen) {
      setIsOpen(false);
      toggleButtonRef.current?.focus();
    }
  }

  return (
    <div
      className={cn(
        "min-w-0",
        align === "center" ? "text-center" : "text-left",
        className,
      )}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={toggleButtonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
      >
        <Share2 className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
        <span>Envoyer cette page à un parent</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-slate-500 transition-transform",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={panelId}
          className="mt-2.5 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm"
        >
          <p className="text-xs font-medium leading-5 text-slate-600">
            Partager le résumé de l’offre ({offerConfig.price} €, paiement unique) :
          </p>

          <div className="mt-2.5 grid grid-cols-1 gap-2 min-[340px]:grid-cols-2 sm:flex sm:flex-wrap">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackShare("whatsapp")}
              className={actionClassName}
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <a
              href={smsHref}
              onClick={() => trackShare("sms")}
              className={actionClassName}
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
              <span>SMS</span>
            </a>

            <a
              href={emailHref}
              onClick={() => trackShare("email")}
              className={actionClassName}
            >
              <Mail className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
              <span>E-mail</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className={cn(
                actionClassName,
                copyStatus === "copied" &&
                  "border-emerald-300 bg-emerald-50 text-emerald-900 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900",
              )}
            >
              {copyStatus === "copied" ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>Message copié</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                  <span>Copier le message</span>
                </>
              )}
            </button>
          </div>

          <p role="status" aria-live="polite" className="sr-only">
            {copyStatus === "copied"
              ? "Message copié dans le presse-papiers."
              : copyStatus === "fallback"
                ? "Copie automatique indisponible. Sélectionnez le message ci-dessous."
                : ""}
          </p>

          {copyStatus === "fallback" && (
            <div className="mt-3">
              <label
                htmlFor={`${panelId}-fallback`}
                className="block text-xs font-semibold text-slate-700"
              >
                Copie automatique indisponible — sélectionnez le message :
              </label>
              <textarea
                id={`${panelId}-fallback`}
                readOnly
                rows={4}
                value={message}
                onFocus={(event) => event.currentTarget.select()}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-xs leading-5 text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
