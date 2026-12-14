import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageLayout, LegalSection } from "@/components/legal/LegalPageLayout";
import { PACK_REVISION_EXPRESS_LABEL } from "@/lib/offers";
import { PACK_PREMIERE_LABEL } from "@/lib/premiereOffer";
import {
  absoluteUrl,
  CONTACT_EMAIL,
  LEGAL_ENTITY_ADDRESS,
  LEGAL_ENTITY_FORM,
  LEGAL_ENTITY_NAME,
  LEGAL_ENTITY_SIREN,
  SITE_NAME,
} from "@/lib/site";

const pagePath = "/politique-confidentialite";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Politique de confidentialité de SprintMaths : données collectées, finalités, prestataires, conservation, cookies et droits RGPD.",
  alternates: {
    canonical: absoluteUrl(pagePath),
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title: `Politique de confidentialité | ${SITE_NAME}`,
    description:
      "Informations sur le traitement des données personnelles dans SprintMaths.",
    url: absoluteUrl(pagePath),
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PolitiqueConfidentialitePage() {
  return (
    <LegalPageLayout
      title="Politique de confidentialité"
      description="Cette politique décrit les données personnelles susceptibles d’être collectées par SprintMaths, leurs finalités, les prestataires utilisés et les droits des utilisateurs."
      updatedAt="14 décembre 2026"
    >
      <LegalSection title="Responsable du traitement">
        <p>
          Le responsable du traitement est {LEGAL_ENTITY_NAME} ({LEGAL_ENTITY_FORM}), éditeur et vendeur du
          service SprintMaths (SIREN {LEGAL_ENTITY_SIREN}), dont le siège social
          est situé {LEGAL_ENTITY_ADDRESS}. Ses coordonnées complètes figurent
          dans les mentions légales.
        </p>
        <p>Contact : {CONTACT_EMAIL}.</p>
      </LegalSection>

      <LegalSection title="Données collectées">
        <p>
          Selon l’utilisation du service, SprintMaths peut collecter les données
          suivantes :
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Email du parent ou de l’acheteur.</li>
          <li>Pseudo ou prénom saisi pour l’élève.</li>
          <li>Niveau scolaire, objectif d’examen et niveau ressenti.</li>
          <li>Difficultés déclarées dans le diagnostic.</li>
          <li>Scores, nombre de questions, chapitres travaillés et historique de sessions.</li>
          <li>Historique local conservé dans le navigateur de l’utilisateur.</li>
          <li>Données de leads issues du diagnostic gratuit.</li>
          <li>
            Choix concernant les emails facultatifs, date et version du
            consentement, source d’acquisition et état de désinscription.
          </li>
          <li>Informations techniques strictement nécessaires au fonctionnement du site.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Finalités">
        <p>Ces données peuvent être utilisées pour :</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            Fournir l’accès aux offres SprintMaths ({PACK_REVISION_EXPRESS_LABEL} et{" "}
            {PACK_PREMIERE_LABEL}).
          </li>
          <li>Créer ou retrouver un espace élève.</li>
          <li>Adapter l’expérience de révision au niveau et à l’objectif indiqués.</li>
          <li>Enregistrer les résultats de sessions et afficher la progression.</li>
          <li>Répondre aux demandes de support, d’accès ou de remboursement.</li>
          <li>Suivre les demandes issues du diagnostic gratuit.</li>
          <li>
            Envoyer, uniquement avec un consentement facultatif, des conseils,
            exercices et informations sur les offres SprintMaths.
          </li>
          <li>Assurer la sécurité et le bon fonctionnement technique du service.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Emails facultatifs et désinscription">
        <p>
          La réception du planning ou du résultat du diagnostic ne dépend pas de
          l’inscription aux emails de conseils. La case proposée dans les
          formulaires est facultative et n’est jamais précochée.
        </p>
        <p>
          En cas d’accord, SprintMaths peut utiliser l’adresse email, la source
          d’acquisition et les informations générales fournies dans le formulaire
          pour envoyer des conseils de révision, des exercices et, ponctuellement,
          des informations sur ses offres. La base juridique de ces envois est le
          consentement.
        </p>
        <p>
          Ce consentement peut être retiré à tout moment grâce au lien de
          désinscription présent dans chaque email, ou en écrivant à {CONTACT_EMAIL}.
          Le retrait n’empêche pas l’envoi des messages strictement nécessaires à
          une demande ou à un achat.
        </p>
      </LegalSection>

      <LegalSection title="Mesure d’audience et cookies">
        <p>
          Avec votre consentement, SprintMaths peut utiliser Google Analytics 4 par l’intermédiaire de Google Tag Manager pour mesurer la fréquentation des pages du site et l’utilisation de l’espace élève, ainsi que les grandes étapes du diagnostic, de la consultation de l’offre et du passage au paiement.
          Si vous revenez du paiement sur le site avec la mesure activée, SprintMaths peut mesurer la confirmation d’un achat, à l’aide de sa valeur, de sa devise et d’une référence de mesure.
          Les données de mesure comprennent les pages consultées, les interactions prises en compte, des identifiants de mesure du navigateur et, lorsqu’ils sont présents, des paramètres de campagne.
          Les cookies de mesure sont <code>_ga</code> et <code>_ga_761C7Z47JG</code>. Les paramètres de campagne peuvent être conservés dans le navigateur.
          Les informations de mesure sont destinées à SprintMaths et à Google. Lorsque la mesure est active, SprintMaths transmet à Google des signaux de refus pour le stockage publicitaire, l’envoi de données utilisateur à des fins publicitaires et la personnalisation des annonces.
        </p>
        <p>
          SprintMaths peut transmettre à Google Tag Manager le palier du résultat du diagnostic gratuit, le niveau et l’objectif déclarés et le chapitre sélectionné dans le plan de révision de l’espace élève.
          Les événements que SprintMaths fournit à la mesure ne comportent pas de champs pour l’adresse e-mail, le nom ou le pseudo, le code d’accès ou les réponses détaillées.
          Dans Google Analytics 4, la collecte automatique des données fournies par l’utilisateur (coordonnées) et la mesure automatique des formulaires sont désactivées, et le masquage automatique des adresses e-mail ainsi que du paramètre d’URL <code>session_id</code> est activé (en complément du retrait de <code>session_id</code> de l’URL dans le navigateur avant tout chargement de balise sur la page de confirmation).
        </p>
        <p>
          Le stockage nécessaire au fonctionnement du service, notamment pour retrouver votre progression sur cet appareil, reste disponible quel que soit votre choix.
          Le site conserve votre accord ou votre refus pendant six mois dans ce navigateur pour respecter votre choix.
          Vous pouvez le modifier à tout moment depuis « <Link href="/preferences-confidentialite" className="font-semibold text-blue-900 underline underline-offset-4">Gérer mes cookies</Link> » en pied de page.
          Le retrait met fin à la mesure pour la suite et efface les traceurs d’audience que SprintMaths maîtrise sur cet appareil.
          Il n’affecte ni votre accès ni la licéité du traitement antérieur fondé sur votre accord.
        </p>
      </LegalSection>

      <LegalSection title="Bases légales">
        <p>
          Les bases légales susceptibles de s’appliquer sont notamment
          l’exécution d’un contrat pour fournir l’accès au service acheté,
          l’intérêt légitime pour assurer la sécurité et répondre au support, le
          consentement lorsque celui-ci est requis, et le respect d’obligations
          légales le cas échéant.
        </p>
      </LegalSection>

      <LegalSection title="Conservation">
        <p>
          Les données sont conservées pour une durée proportionnée aux finalités
          poursuivies : gestion de l’accès, suivi de progression, support
          client, obligations comptables ou fiscales éventuelles.
        </p>
        <p>
          L’historique local stocké dans le navigateur peut être supprimé par
          l’utilisateur en vidant les données du site dans son navigateur.
        </p>
        <p>
          Le choix de mesure d’audience (<code>sprintmaths_cookie_consent</code>) est conservé pendant six mois dans votre navigateur. En cas d’accord, les clés locales de mesure (<code>sprintmaths_utm_context</code>, <code>sprintmaths_tracking_debug</code>, <code>sprintmaths_verified_purchases</code>) restent dans le stockage local jusqu’au retrait ou à l’expiration du choix (ou vidage du navigateur), et <code>sprintmaths_qa_session</code> est conservée 30 minutes dans le stockage de session.
        </p>
        <p>
          Lorsque la mesure d’audience est acceptée, Google Analytics 4 conserve les données d’événements et d’utilisateurs pendant 14 mois, la durée étant réinitialisée à chaque nouvelle activité. Les cookies de mesure GA4 (<code>_ga</code>, <code>_ga_761C7Z47JG</code>) suivent la durée standard, plafonnée par le navigateur (jusqu’à 400 jours sur Chrome). Le retrait via « Gérer mes cookies » met fin à la mesure pour la suite et efface sur l’appareil les traceurs maîtrisés par SprintMaths.
        </p>
        <p>
          Les données liées aux emails facultatifs sont conservées pendant une
          durée raisonnable au regard de la relation avec SprintMaths. La preuve
          du consentement et la désinscription peuvent être conservées afin de
          respecter le choix exprimé et d’éviter tout nouvel envoi non souhaité.
        </p>
      </LegalSection>

      <LegalSection title="Prestataires techniques">
        <p>SprintMaths utilise des prestataires techniques pour fournir le service :</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Supabase : base de données et services techniques associés.</li>
          <li>Stripe : traitement sécurisé des paiements.</li>
          <li>
            Resend : envoi des emails transactionnels et, lorsque la personne y
            a consenti, des emails de conseils et d’offres.
          </li>
          <li>Vercel : hébergement et déploiement du site et de l’application.</li>
        </ul>
        <p>
          Ces prestataires peuvent traiter certaines données pour le compte de
          SprintMaths, selon leurs propres conditions et politiques de
          confidentialité.
        </p>
        <p>Google : mesure d’audience avec Google Tag Manager et Google Analytics 4, selon votre choix.</p>
      </LegalSection>

      <LegalSection title="Droits RGPD">
        <p>
          Sous réserve des conditions prévues par la réglementation applicable,
          les personnes concernées peuvent demander l’accès, la rectification,
          l’effacement, la limitation du traitement, l’opposition au traitement,
          ou la portabilité de leurs données.
        </p>
        <p>
          Pour exercer ces droits, il est possible d’écrire à {CONTACT_EMAIL}.
          Une vérification d’identité peut être demandée lorsque cela est
          nécessaire.
        </p>
        <p>
          En cas de difficulté non résolue, l’utilisateur peut contacter
          l’autorité de contrôle compétente, notamment la CNIL en France.
        </p>
      </LegalSection>

      <LegalSection title="Cookies et stockage local">
        <p className="break-words">
          Pour l’accès sécurisé aux espaces protégés (notamment l’entraînement du {PACK_PREMIERE_LABEL}), SprintMaths utilise le cookie technique strictement nécessaire <code>sm_access_session</code> (cookie signé, <code>HttpOnly</code>, valable 30 jours), indépendant de votre choix de mesure d’audience.
        </p>
        <p className="break-words">
          Le choix de mesure d’audience est conservé dans <code>sprintmaths_cookie_consent</code>. Le site peut relire un refus enregistré avec une ancienne version sous <code>sprintmaths_tracking_preference</code> ou <code>matheria_tracking_preference</code>.
        </p>
        <p className="break-words">Avec votre accord, le site peut utiliser les clés suivantes pour la mesure :</p>
        <ul className="list-disc space-y-2 break-words pl-6">
          <li><code>sprintmaths_utm_context</code> pour les paramètres de campagne.</li>
          <li><code>sprintmaths_tracking_debug</code> pour un journal local des événements de mesure.</li>
          <li><code>sprintmaths_verified_purchases</code> pour limiter les envois répétés d’une même confirmation d’achat.</li>
          <li><code>sprintmaths_qa_session</code> dans le stockage de session pour reconnaître les visites de test et les écarter de la mesure de production.</li>
          <li><code>sprintmaths_internal_device</code> dans le stockage local sert à exclure de la mesure d’audience les appareils de l’équipe SprintMaths ; elle n’est créée que par une action volontaire et n’est jamais posée lors d’une visite ordinaire.</li>
        </ul>
        <p className="break-words">
          L’espace élève utilise le stockage local pour conserver le profil (<code>sprintmaths_student_profile</code>), l’historique des sessions (<code>sprintmaths_session_history</code>), la configuration du plan de révision (<code>sprintmaths_next_test_plan_config</code>), l’historique des exercices guidés (<code>sprintmaths_guided_exercise_history</code>), celui des examens blancs (<code>sprintmaths_bac_mock_exam_history</code>) et le dernier résultat de session (<code>sprintmaths_last_session_result</code>).
          Les anciennes versions ont utilisé des clés commençant par <code>matheria_</code>.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Pour toute question relative à cette politique ou aux données
          personnelles, contactez : {CONTACT_EMAIL}.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
