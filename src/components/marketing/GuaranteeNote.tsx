"use client";

import { useEffect, useRef } from "react";
import { ShieldCheck } from "lucide-react";
import { REFUND_WINDOW_DAYS } from "@/lib/offers";
import { PACK_PREMIERE_EXAM_DATE_LABEL } from "@/lib/premiereOffer";
import { CONTACT_EMAIL } from "@/lib/site";
import { trackEvent } from "@/lib/tracking";
import { cn } from "@/lib/utils";

type GuaranteeNoteProps = {
  className?: string;
  sourcePage?: string;
  variant?: "card" | "compact";
  offer?: "terminale" | "premiere";
};

export function GuaranteeNote({
  className,
  sourcePage = "marketing_page",
  variant = "card",
  offer = "terminale",
}: GuaranteeNoteProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    let tracked = false;
    const trackView = () => {
      if (tracked) {
        return;
      }

      tracked = true;
      trackEvent("guarantee_view", {
        source_page: sourcePage,
      });
    };

    if (!("IntersectionObserver" in window)) {
      trackView();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          trackView();
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [sourcePage]);

  return (
    <div
      ref={ref}
      className={cn(
        "flex gap-3 rounded-xl text-left",
        variant === "card"
          ? "border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
          : "bg-emerald-50 p-4 text-emerald-950",
        className,
      )}
    >
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
      <div>
        <p className="font-bold">
          Remboursement intégral sans condition sous {REFUND_WINDOW_DAYS} jours.
        </p>
        <p className="mt-1 text-sm leading-6 text-emerald-900">
          Essayez SprintMaths. Dans les {REFUND_WINDOW_DAYS} jours suivant
          l’achat, une simple demande à {CONTACT_EMAIL} suffit pour être
          remboursé intégralement, sans condition. Accès jusqu’à{" "}
          {offer === "premiere"
            ? `la fin de l’épreuve anticipée du ${PACK_PREMIERE_EXAM_DATE_LABEL.replace(/^lundi /, "")}`
            : "la fin des épreuves du baccalauréat 2027"}
          .
        </p>
      </div>
    </div>
  );
}

