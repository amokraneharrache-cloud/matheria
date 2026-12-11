import type { Metadata } from "next";
import { LegalPageLayout, LegalSection } from "@/components/legal/LegalPageLayout";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import { absoluteUrl, CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

const pagePath = "/remboursement";
const description = `Remboursement intégral sans condition sur simple demande pendant ${REFUND_WINDOW_DAYS} jours suivant l’achat du Pack Révision Express SprintMaths.`;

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
  return (
    <LegalPageLayout
      title="Politique de remboursement"
      description="Cette page explique comment demander un remboursement ou signaler un problème d’accès après l’achat du Pack Révision Express SprintMaths."
      updatedAt="11 décembre 2026"
    >
      <LegalSection
        title={`Remboursement sans condition pendant ${REFUND_WINDOW_DAYS} jours`}
      >
        <p>
          Le remboursement intégral du {PACK_REVISION_EXPRESS_LABEL}, sans
          condition et sans motif, est possible pendant {REFUND_WINDOW_DAYS}{" "}
          jours suivant l’achat, sur simple demande adressée à {CONTACT_EMAIL}.
          Ce délai correspond au droit légal de rétractation prévu par le Code
          de la consommation.
        </p>
        <p>
          Pour nous aider à retrouver le paiement, vous pouvez indiquer
          l’adresse e-mail utilisée lors de l’achat. Le remboursement est
          effectué par le même moyen de paiement que celui utilisé pour l’achat,
          au plus tard {REFUND_WINDOW_DAYS} jours après réception de votre
          demande. L’usage normal du service pendant ce délai n’exclut pas le
          remboursement, et l’accès au service est fermé à la date du
          remboursement.
        </p>
        <p>
          Le prix public du pack est de {PACK_REVISION_EXPRESS_PRICE} € TTC, en
          paiement unique. L’accès est valable jusqu’à la fin des épreuves du
          baccalauréat 2027.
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
