import type { Metadata } from "next";
import { LegalPageLayout, LegalSection } from "@/components/legal/LegalPageLayout";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import {
  isPremiereSaleOpen,
  PACK_PREMIERE_EXAM_DATE_LABEL,
  PACK_PREMIERE_LABEL,
  PACK_PREMIERE_PRICE,
} from "@/lib/premiereOffer";
import { absoluteUrl, CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import {
  COPIE_DELAY_LABEL,
  COPIE_LABEL,
  COPIE_MAX_PAGES,
  COPIE_PRICE,
  STAGE_DATES_LABEL,
  STAGE_LABEL,
  STAGE_MAX_STUDENTS,
  STAGE_PRICE,
} from "@/lib/teacherOffers";

const pagePath = "/remboursement";
const description = `Remboursement intégral sans condition sur simple demande pendant ${REFUND_WINDOW_DAYS} jours suivant l’achat d’un pack numérique SprintMaths (Terminale ou Première).`;

export const metadata: Metadata = {
  title: "Politique de remboursement",
  description,
  alternates: {
    canonical: absoluteUrl(pagePath),
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title: `Politique de remboursement | ${SITE_NAME}`,
    description,
    url: absoluteUrl(pagePath),
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RemboursementPage() {
  const premiereOpen = isPremiereSaleOpen();
  const premiereExamDate = PACK_PREMIERE_EXAM_DATE_LABEL.replace(/^lundi /, "");
  return (
    <LegalPageLayout
      title="Politique de remboursement"
      description="Cette page explique comment demander un remboursement ou signaler un problème d’accès après l’achat d’un pack numérique ou d’une prestation avec un professeur SprintMaths."
      updatedAt="15 décembre 2026"
    >
      <LegalSection
        title={`Remboursement sans condition pendant ${REFUND_WINDOW_DAYS} jours`}
      >
        <p>
          Le remboursement intégral de chaque pack ({PACK_REVISION_EXPRESS_LABEL}{" "}
          et {PACK_PREMIERE_LABEL}), sans condition et sans motif, est possible pendant {REFUND_WINDOW_DAYS}{" "}
          jours suivant l’achat, sur simple demande adressée à {CONTACT_EMAIL}.
          Ce délai correspond au droit légal de rétractation prévu par le Code
          de la consommation.
        </p>
        <p>
          Pour nous aider à retrouver le paiement, vous pouvez indiquer
          l’adresse e-mail utilisée lors de l’achat et, si vous avez acheté les
          deux packs, le pack ou le code concerné : chaque pack se rembourse
          séparément. Le remboursement est
          effectué par le même moyen de paiement que celui utilisé pour l’achat,
          au plus tard {REFUND_WINDOW_DAYS} jours après réception de votre
          demande. L’usage normal du service pendant ce délai n’exclut pas le
          remboursement, et l’accès au service est fermé à la date du
          remboursement.
        </p>
        <p>
          Le prix public du {PACK_REVISION_EXPRESS_LABEL} est de{" "}
          {PACK_REVISION_EXPRESS_PRICE} € TTC, en paiement unique ; son accès
          est valable jusqu’à la fin des épreuves du baccalauréat 2027, soit
          jusqu’au 10 juillet 2027 inclus. Le prix
          public du {PACK_PREMIERE_LABEL} est de {PACK_PREMIERE_PRICE} € TTC, en
          paiement unique ; son accès est valable jusqu’à la fin de l’épreuve
          anticipée de mathématiques du {premiereExamDate}.
        </p>
        <p>
          Cette politique s’applique à chaque pack dès son ouverture à la vente
          sur le site.{" "}
          {premiereOpen
            ? `Le ${PACK_PREMIERE_LABEL} est disponible à la vente.`
            : `Le ${PACK_PREMIERE_LABEL} est en ouverture prochaine : il ne peut pas encore être acheté.`}
        </p>
      </LegalSection>

      <LegalSection title="Prestations avec un professeur">
        <p>
          SprintMaths propose deux prestations en paiement unique, vendues
          séparément :
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>{STAGE_LABEL}</strong> ({STAGE_PRICE} € TTC) : stage en
            visio et en direct animé par un professeur de mathématiques (
            {STAGE_DATES_LABEL}, {STAGE_MAX_STUDENTS} élèves au maximum,{" "}
            {PACK_REVISION_EXPRESS_LABEL} inclus). Le lien de visio et les
            consignes sont envoyés par e-mail au plus tard la veille de la
            première séance ; le stage a lieu aux dates annoncées. Remboursement
            intégral sur simple demande à {CONTACT_EMAIL} jusqu’au début de la
            première séance.
          </li>
          <li>
            <strong>{COPIE_LABEL}</strong> ({COPIE_PRICE} € TTC par copie) :
            correction et annotation d’une copie de mathématiques de Première ou
            Terminale ({COPIE_MAX_PAGES} pages au plus, en photo ou en PDF avec
            son énoncé, envoyée par e-mail), retournée par e-mail sous{" "}
            {COPIE_DELAY_LABEL} après réception de la copie complète avec une
            note indicative et trois priorités de travail. Remboursement
            intégral sur simple demande à {CONTACT_EMAIL} tant que la copie
            corrigée n’a pas été envoyée.
          </li>
        </ul>
        <p>
          Ces conditions s’ajoutent au droit légal de rétractation lorsqu’il
          s’applique.
        </p>
      </LegalSection>

      <LegalSection title="Accès non reçu">
        <p>
          Si l’acheteur n’a pas reçu son code d’accès après paiement, il peut
          contacter {CONTACT_EMAIL}. SprintMaths vérifiera le paiement et
          fournira un accès dans les meilleurs délais.
        </p>
        <p>
          Si l’accès ne peut pas être fourni malgré un paiement confirmé, un
          remboursement pourra être proposé.
        </p>
      </LegalSection>

      <LegalSection title="Erreur de paiement">
        <p>
          En cas de double paiement, de montant incorrect ou d’achat effectué par
          erreur manifeste, l’acheteur est invité à contacter SprintMaths
          rapidement à {CONTACT_EMAIL}.
        </p>
        <p>
          Après vérification, un remboursement total ou partiel pourra être
          effectué via Stripe. Le droit au remboursement intégral pendant{" "}
          {REFUND_WINDOW_DAYS} jours s’applique également à ces achats.
        </p>
      </LegalSection>

      <LegalSection title="Absence de garantie de résultat scolaire">
        <p>
          SprintMaths aide à structurer les révisions et à s’entraîner, mais ne
          garantit ni une note au bac, ni une mention, ni une progression
          déterminée. La note indicative /20 affichée dans le service sert
          uniquement de repère dans SprintMaths.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Pour toute demande liée à un remboursement ou à un accès, écrivez à{" "}
          {CONTACT_EMAIL}. Vous pouvez indiquer l’adresse email utilisée lors
          de l’achat pour nous aider à retrouver le paiement.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
