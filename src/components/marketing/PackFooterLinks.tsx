import Link from "next/link";
import { PACK_REVISION_EXPRESS_PRICE } from "@/lib/offers";
import { PACK_PREMIERE_PATH, PACK_PREMIERE_PRICE } from "@/lib/premiereOffer";
import { COPIE_PATH, STAGE_PATH, STAGE_REGISTRATION_DEADLINE } from "@/lib/teacherOffers";
import { cn } from "@/lib/utils";

type PackFooterLinksProps = {
  className?: string;
  linkClassName?: string;
};

// Accès discret aux deux packs depuis le pied de page des pages publiques.
export function PackFooterLinks({ className, linkClassName }: PackFooterLinksProps) {
  return (
    <nav
      aria-label="Les packs et offres avec un professeur"
      className={cn("flex flex-wrap items-center justify-center gap-4 text-sm", className)}
    >
      <Link href={PACK_PREMIERE_PATH} className={linkClassName}>
        Pack Première · {PACK_PREMIERE_PRICE} €
      </Link>
      <Link href="/bac-maths-2027" className={linkClassName}>
        Pack Terminale · {PACK_REVISION_EXPRESS_PRICE} €
      </Link>
      <Link href={STAGE_PATH} prefetch={false} className={linkClassName}>
        Stage en visio · 2 et 3 janvier · Clôture le {STAGE_REGISTRATION_DEADLINE.label}
      </Link>
      <Link href={COPIE_PATH} className={linkClassName}>
        Copie corrigée par un professeur
      </Link>
    </nav>
  );
}
