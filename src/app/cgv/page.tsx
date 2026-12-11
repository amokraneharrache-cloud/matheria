import type { Metadata } from "next";
import { LegalPageLayout, LegalSection } from "@/components/legal/LegalPageLayout";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import {
  absoluteUrl,
  CONTACT_EMAIL,
  LEGAL_ENTITY_ADDRESS,
  LEGAL_ENTITY_FORM,
  LEGAL_ENTITY_NAME,
  LEGAL_ENTITY_SIREN,
  SITE_NAME,
} from "@/lib/site";

const pagePath = "/cgv";

export const metadata: Metadata = {
  title: "Conditions générales de vente",
  description:
    `Conditions générales de vente du Pack Révision Express SprintMaths : prix, paiement, accès, droit de rétractation de ${REFUND_WINDOW_DAYS} jours et remboursement.`,
  alternates: {
    canonical: absoluteUrl(pagePath),
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title: `Conditions générales de vente | ${SITE_NAME}`,
    description:
      "Conditions applicables à l’achat du Pack Révision Express SprintMaths.",
    url: absoluteUrl(pagePath),
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CgvPage() {
  return (
    <LegalPageLayout
      title="Conditions générales de vente"
      description="Ces conditions générales de vente encadrent l’achat du Pack Révision Express SprintMaths par des particuliers en France. Elles peuvent évoluer pour rester alignées avec le service et les obligations applicables."
      updatedAt="11 décembre 2026"
    >
      <LegalSection title="Vendeur">
        <p>
          Le service SprintMaths est vendu par {LEGAL_ENTITY_NAME},{" "}
          {LEGAL_ENTITY_FORM}, immatriculée sous le numéro SIREN{" "}
          {LEGAL_ENTITY_SIREN}, dont le siège social est situé{" "}
          {LEGAL_ENTITY_ADDRESS}. Contact : {CONTACT_EMAIL}.
        </p>
      </LegalSection>

      <LegalSection title="Objet">
        <p>
          Les présentes conditions générales de vente ont pour objet de définir
          les conditions dans lesquelles {LEGAL_ENTITY_NAME}, éditeur de
          SprintMaths, vend aux consommateurs un accès numérique au service
          SprintMaths.
        </p>
      </LegalSection>

      <LegalSection title="Produit vendu">
        <p>
          Le produit vendu est le {PACK_REVISION_EXPRESS_LABEL}. Il donne accès
          à une web app de révision en mathématiques comprenant notamment des
          exercices, corrections, méthodes, plans de révision et outils de suivi
          selon le périmètre disponible au moment de l’achat.
        </p>
        <p>
          Le service est fourni sous forme numérique. Il n’y a pas de livraison
          physique.
        </p>
      </LegalSection>

      <LegalSection title="Prix et paiement">
        <p>
          Le prix public du {PACK_REVISION_EXPRESS_LABEL} est de{" "}
          {PACK_REVISION_EXPRESS_PRICE} € TTC, en paiement unique.
        </p>
        <p>
          Le prix applicable est celui affiché au moment de la commande. Aucun
          abonnement ni prélèvement récurrent n&apos;est associé à cet achat.
        </p>
        <p>
          Le paiement est effectué via Stripe, prestataire de paiement sécurisé.
          SprintMaths ne stocke pas les données complètes de carte bancaire.
        </p>
      </LegalSection>

      <LegalSection title="Accès au service">
        <p>
          Après paiement, l’accès au service est fourni au moyen d’un code d’accès
          unique permettant de créer l’espace élève sur SprintMaths.
        </p>
        <p>
          L’accès au {PACK_REVISION_EXPRESS_LABEL} est valable jusqu’à la fin
          des épreuves du baccalauréat 2027.
        </p>
        <p>
          Le code est envoyé automatiquement par email après confirmation du
          paiement. En cas de difficulté d’accès après paiement, l’acheteur peut
          contacter {CONTACT_EMAIL}.
        </p>
      </LegalSection>

      <LegalSection title="Codes d’accès uniques">
        <p>
          Chaque code d’accès est personnel, unique et destiné à un seul espace
          élève. Il ne doit pas être partagé publiquement ni utilisé pour créer
          plusieurs espaces.
        </p>
        <p>
          SprintMaths peut révoquer un code en cas d’utilisation manifestement
          abusive, frauduleuse ou contraire aux présentes conditions.
        </p>
      </LegalSection>

      <LegalSection title="Absence d’abonnement">
        <p>
          Le Pack Révision Express SprintMaths est vendu en paiement unique. Il ne
          s’agit pas d’un abonnement et aucun prélèvement récurrent n’est prévu.
        </p>
      </LegalSection>

      <LegalSection title="Nature numérique du service">
        <p>
          SprintMaths est un service numérique accessible depuis un navigateur web,
          sur ordinateur, tablette ou téléphone compatible. L’utilisateur est
          responsable de disposer d’une connexion internet et d’un équipement
          compatible.
        </p>
      </LegalSection>

      <LegalSection title="Droit de rétractation">
        <p>
          Conformément au Code de la consommation, vous disposez d’un délai de{" "}
          {REFUND_WINDOW_DAYS} jours à compter de la conclusion du contrat (le
          jour de l’achat) pour exercer votre droit de rétractation, sans avoir
          à motiver votre décision.
        </p>
        <p>
          Pour l’exercer, il suffit d’écrire à {CONTACT_EMAIL} avant
          l’expiration de ce délai, par une déclaration dénuée d’ambiguïté, en
          indiquant si possible l’adresse e-mail utilisée lors de l’achat. Vous
          êtes alors remboursé de la totalité des sommes versées, par le même
          moyen de paiement que celui utilisé pour l’achat, au plus tard{" "}
          {REFUND_WINDOW_DAYS} jours après réception de votre demande. L’accès
          au service est fermé à la date du remboursement.
        </p>
      </LegalSection>

      <LegalSection title="Remboursement">
        <p>
          Le remboursement intégral du {PACK_REVISION_EXPRESS_LABEL}, sans
          condition et sans motif, est possible pendant {REFUND_WINDOW_DAYS}{" "}
          jours suivant l’achat, sur simple demande adressée à {CONTACT_EMAIL}.
          Ce délai correspond au droit légal de rétractation décrit ci-dessus.
          Pour nous aider à retrouver le paiement, vous pouvez indiquer
          l’adresse e-mail utilisée lors de l’achat. L’usage normal du service
          pendant ce délai n’exclut pas le remboursement.
        </p>
        <p>
          En cas de double paiement, d’erreur de paiement ou d’accès non reçu
          après paiement, l’acheteur est invité à contacter {CONTACT_EMAIL} avec
          l’adresse e-mail utilisée lors du paiement.
        </p>
      </LegalSection>

      <LegalSection title="Responsabilité pédagogique">
        <p>
          SprintMaths aide les élèves à structurer leurs révisions et à s’entraîner
          en mathématiques. Le service ne remplace pas l’enseignement scolaire,
          un professeur, ni un accompagnement individualisé complet.
        </p>
        <p>
          Les scores et notes /20 affichés dans SprintMaths sont indicatifs. Ils
          servent à suivre le travail dans le service et ne constituent pas une
          prédiction de note au bac. SprintMaths ne garantit pas une note, une
          progression déterminée, ni la réussite à un examen.
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          Les données personnelles sont traitées conformément à la politique de
          confidentialité de SprintMaths. Cette politique précise les données
          collectées, les finalités, les prestataires techniques et les droits
          des personnes concernées.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Pour toute question sur une commande, un accès ou les présentes
          conditions, l’acheteur peut écrire à : {CONTACT_EMAIL}.
        </p>
      </LegalSection>

      <LegalSection title="Droit applicable">
        <p>
          Les présentes conditions sont soumises au droit français. En cas de
          différend, les parties sont invitées à rechercher une solution amiable
          avant toute autre démarche.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
