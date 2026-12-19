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
import {
  absoluteUrl,
  CONTACT_EMAIL,
  LEGAL_ENTITY_ADDRESS,
  LEGAL_ENTITY_CAPITAL,
  LEGAL_ENTITY_FORM,
  LEGAL_ENTITY_NAME,
  LEGAL_ENTITY_SIREN,
  LEGAL_ENTITY_VAT_NOTE,
  SITE_NAME,
} from "@/lib/site";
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

const pagePath = "/cgv";

export const metadata: Metadata = {
  title: "Conditions générales de vente",
  description:
    `Conditions générales de vente des packs numériques SprintMaths (Terminale et Première) : prix, paiement, accès, droit de rétractation de ${REFUND_WINDOW_DAYS} jours et remboursement.`,
  alternates: {
    canonical: absoluteUrl(pagePath),
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title: `Conditions générales de vente | ${SITE_NAME}`,
    description:
      "Conditions applicables à l’achat des packs numériques SprintMaths.",
    url: absoluteUrl(pagePath),
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CgvPage() {
  const premiereOpen = isPremiereSaleOpen();
  const premiereExamDate = PACK_PREMIERE_EXAM_DATE_LABEL.replace(/^lundi /, "");
  return (
    <LegalPageLayout
      title="Conditions générales de vente"
      description="Ces conditions générales de vente encadrent l’achat des packs numériques et des prestations avec un professeur SprintMaths par des particuliers en France. Elles peuvent évoluer pour rester alignées avec le service et les obligations applicables."
      updatedAt="19 décembre 2026"
    >
      <LegalSection title="Vendeur">
        <p>
          Le service SprintMaths est vendu par {LEGAL_ENTITY_NAME},{" "}
          {LEGAL_ENTITY_FORM} au capital de {LEGAL_ENTITY_CAPITAL}, immatriculée
          sous le numéro SIREN {LEGAL_ENTITY_SIREN}, dont le siège social est
          situé {LEGAL_ENTITY_ADDRESS}. Contact : {CONTACT_EMAIL}.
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

      <LegalSection title="Produits vendus">
        <p>
          SprintMaths propose deux offres numériques, vendues séparément :
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            le {PACK_REVISION_EXPRESS_LABEL} (Terminale spécialité
            mathématiques) ;
          </li>
          <li>
            le {PACK_PREMIERE_LABEL} (Première générale, spécialité
            mathématiques).
          </li>
        </ul>
        <p>
          Chaque pack donne accès à une web app de révision en mathématiques
          comprenant notamment des exercices, corrections, méthodes et outils de
          suivi, selon le périmètre disponible au moment de l’achat et décrit
          sur la page de présentation du pack.
        </p>
        <p>
          Les présentes conditions s’appliquent à chaque pack dès son
          ouverture à la vente sur le site.{" "}
          {premiereOpen
            ? `Le ${PACK_PREMIERE_LABEL} est disponible à la vente.`
            : `Le ${PACK_PREMIERE_LABEL} est en ouverture prochaine : il ne peut pas encore être acheté, et aucun paiement n’est possible tant que sa page de vente n’affiche pas de bouton de paiement.`}
        </p>
        <p>
          Les services sont fournis sous forme numérique. Il n’y a pas de
          livraison physique.
        </p>
      </LegalSection>

      <LegalSection title="Prix et paiement">
        <p>
          Le prix public du {PACK_REVISION_EXPRESS_LABEL} est de{" "}
          {PACK_REVISION_EXPRESS_PRICE} €, en paiement unique. Le prix
          public du {PACK_PREMIERE_LABEL} est de {PACK_PREMIERE_PRICE} €, en
          paiement unique.
        </p>
        <p>
          Les prix sont indiqués en euros et constituent le prix final payé. {LEGAL_ENTITY_VAT_NOTE}.
        </p>
        <p>
          Le prix applicable est celui affiché au moment de la commande. Aucun
          abonnement ni prélèvement récurrent n&apos;est associé à ces achats.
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
          des épreuves du baccalauréat 2027, soit jusqu’au 10 juillet 2027 inclus. L’accès au {PACK_PREMIERE_LABEL}{" "}
          est valable jusqu’à la fin de l’épreuve anticipée de mathématiques du{" "}
          {premiereExamDate}.
        </p>
        <p>
          Chaque code d’accès ouvre uniquement le pack acheté : il n’y a pas
          d’accès croisé entre le pack Terminale et le pack Première. Un
          acheteur qui acquiert les deux packs reçoit deux codes distincts.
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
          Chaque pack SprintMaths est vendu en paiement unique. Il ne s’agit pas
          d’un abonnement et aucun prélèvement récurrent n’est prévu.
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
          Le remboursement intégral de chaque pack ({PACK_REVISION_EXPRESS_LABEL}{" "}
          et {PACK_PREMIERE_LABEL}), sans condition et sans motif, est possible pendant {REFUND_WINDOW_DAYS}{" "}
          jours suivant l’achat, sur simple demande adressée à {CONTACT_EMAIL}.
          Ce délai correspond au droit légal de rétractation décrit ci-dessus.
          Pour nous aider à retrouver le paiement, vous pouvez indiquer
          l’adresse e-mail utilisée lors de l’achat et, si vous avez acheté les
          deux packs, le pack ou le code concerné. L’usage normal du service
          pendant ce délai n’exclut pas le remboursement.
        </p>
        <p>
          En cas de double paiement, d’erreur de paiement ou d’accès non reçu
          après paiement, l’acheteur est invité à contacter {CONTACT_EMAIL} avec
          l’adresse e-mail utilisée lors du paiement.
        </p>
      </LegalSection>

      <LegalSection title="Prestations avec un professeur">
        <p>
          En complément des packs numériques, SprintMaths propose deux
          prestations en paiement unique, vendues séparément :
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>{STAGE_LABEL}</strong> ({STAGE_PRICE} €) : stage en
            visio et en direct animé par un professeur de mathématiques (
            {STAGE_DATES_LABEL}, {STAGE_MAX_STUDENTS} élèves au maximum,{" "}
            {PACK_REVISION_EXPRESS_LABEL} inclus). Le lien de visio et les
            consignes sont envoyés par e-mail au plus tard la veille de la
            première séance ; le stage a lieu aux dates annoncées et n’est pas
            enregistré. Remboursement intégral sur simple demande à{" "}
            {CONTACT_EMAIL} jusqu’au début de la première séance.
          </li>
          <li>
            <strong>{COPIE_LABEL}</strong> ({COPIE_PRICE} € par copie) :
            correction et annotation par un professeur de mathématiques d’une
            copie de mathématiques de Première ou Terminale ({COPIE_MAX_PAGES}{" "}
            pages au plus, en photo ou en PDF avec son énoncé, envoyée par
            e-mail), retournée par e-mail avec une note indicative et trois
            priorités de travail. Délai : sous {COPIE_DELAY_LABEL} après
            réception de la copie complète. Remboursement intégral sur simple
            demande à {CONTACT_EMAIL} tant que la copie corrigée n’a pas été
            envoyée.
          </li>
        </ul>
        <p>
          Ces conditions s’ajoutent au droit légal de rétractation lorsqu’il
          s’applique.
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
