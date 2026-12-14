import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  FileText,
  Info,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { GuaranteeNote } from "@/components/marketing/GuaranteeNote";
import { PremiereWaitlist } from "@/components/marketing/PremiereWaitlist";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { TeacherOffersBlock } from "@/components/marketing/TeacherOffersBlock";
import { ShareWithParent } from "@/components/marketing/ShareWithParent";
import { JsonLd } from "@/components/seo/JsonLd";
import { OfferViewTracker } from "@/components/tracking/OfferViewTracker";
import { TrackedLink } from "@/components/tracking/TrackedLink";
import { REFUND_WINDOW_DAYS } from "@/lib/offers";
import {
  isPremiereSaleOpen,
  PACK_PREMIERE_EXAM_DATE_LABEL,
  PACK_PREMIERE_LABEL,
  PACK_PREMIERE_OFFER_ID,
  PACK_PREMIERE_PATH,
  PACK_PREMIERE_PAYMENT_LINK,
  PACK_PREMIERE_PRICE,
  premiereProductJsonLd,
} from "@/lib/premiereOffer";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

const pagePath = PACK_PREMIERE_PATH;
const automatismesPath = "/automatismes-maths-premiere";
const sujetBlancPath = "/sujet-blanc-epreuve-anticipee-maths-premiere-2027";
const epreuvePath = "/epreuve-anticipee-maths-premiere";

const saleOpen = isPremiereSaleOpen();

const title = `${PACK_PREMIERE_LABEL} : exercices guidés et sujets blancs`;
const description = saleOpen
  ? `Conçu par un professeur de mathématiques : 6 exercices guidés pas à pas (30 étapes) et 2 sujets blancs complets inédits (n° 2 et n° 3) au format 2027 pour l’épreuve anticipée de maths du 21 juin 2027. ${PACK_PREMIERE_PRICE} € en une fois, sans abonnement.`
  : `Conçu par un professeur de mathématiques : 6 exercices guidés pas à pas (30 étapes) et 2 sujets blancs complets inédits (n° 2 et n° 3) au format 2027 pour l’épreuve anticipée de maths du 21 juin 2027. Ouverture imminente, ${PACK_PREMIERE_PRICE} € en une fois, sans abonnement.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl(pagePath) },
  openGraph: {
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu.",
      },
    ],
    title,
    description,
    url: absoluteUrl(pagePath),
    siteName: SITE_NAME,
    locale: "fr_FR",
    type: "website",
  },
  robots: { index: true, follow: true },
};

const contents = [
  {
    icon: BookOpenCheck,
    title: "6 exercices guidés rédigés pas à pas (30 étapes)",
    text: "Fonction exponentielle, variables aléatoires, géométrie repérée, second degré, suites arithmético-géométriques avec Python, probabilités conditionnelles. Chaque étape propose 2 indices progressifs, puis une rédaction modèle pour comparer avec la tienne.",
  },
  {
    icon: FileText,
    title: "2 sujets blancs complets et inédits (n° 2 et n° 3), au format 2027",
    text: "Deux sujets de 2 heures sans calculatrice : chaque énoncé est imprimable sur environ 5 pages A4 sans les réponses, avec son corrigé détaillé replié à l’écran après l’épreuve. Sujet blanc n° 2 : produit scalaire et cercle, variable aléatoire, dérivation d’une fonction rationnelle. Sujet blanc n° 3 : trigonométrie, suites avec Python, exponentielle. Barème de 20 points pour chacun : 6 (réponses courtes) + 12 (exercices) + 2 (maîtrise de la langue) avec grille d’auto-évaluation.",
  },
  {
    icon: Unlock,
    title: "Accès à l’espace dédié jusqu’à l’épreuve",
    text: `L’accès reste ouvert jusqu’à la fin de l’épreuve anticipée (${PACK_PREMIERE_EXAM_DATE_LABEL}).`,
  },
];

const notIncluded = [
  "Aucune garantie de note : le pack aide à s’entraîner, il ne prédit ni le sujet officiel ni le résultat.",
  "Les 50 automatismes et le sujet blanc n° 1 restent gratuits, sans compte : tu peux les essayer avant de décider.",
  "Le pack ne couvre pas encore la voie technologique ni les mathématiques intégrées : il vise la Première générale spécialité mathématiques.",
  "Ce n’est pas un cours ni un suivi individuel : SprintMaths ne remplace ni ton professeur ni un cours particulier.",
];

function buildFaq(open: boolean): FaqItem[] {
  return [
    {
      question: "À qui s’adresse le pack ?",
      answer:
        "Aux élèves de Première générale qui suivent la spécialité mathématiques et préparent l’épreuve anticipée du lundi 21 juin 2027. Il ne couvre pas encore la voie technologique ni les mathématiques intégrées.",
    },
    {
      question: "Le pack est-il déjà en vente ?",
      answer: open
        ? "Oui, le paiement se fait en ligne en une seule fois, sans abonnement."
        : `Pas encore : l’ouverture est imminente. Tu peux t’inscrire à la liste d’alerte sur cette page pour être prévenu par e-mail dès l’ouverture. Le prix prévu est de ${PACK_PREMIERE_PRICE} € TTC en une seule fois, sans abonnement.`,
    },
    {
      question: "Que contient exactement le pack ?",
      answer:
        "Six exercices guidés rédigés pas à pas (30 étapes au total, avec 2 indices progressifs par étape et une rédaction modèle), 2 sujets blancs complets et inédits (n° 2 et n° 3) au format 2027 (énoncés imprimables sur environ 5 pages A4 sans les réponses, corrigés détaillés repliés à l’écran, barème de 20 points et grille d’auto-évaluation des 2 points de maîtrise de la langue), et l’accès à l’espace dédié jusqu’à la fin de l’épreuve.",
    },
    {
      question: "Qu’est-ce qui reste gratuit ?",
      answer:
        "Les 50 automatismes au format 2027 et le sujet blanc n° 1 corrigé restent gratuits, sans compte et sans carte bancaire. Le pack ajoute des exercices guidés rédigés et deux sujets blancs inédits (n° 2 et n° 3).",
    },
    {
      question: "Quel format d’épreuve prépare-t-il ?",
      answer:
        "Le format fixé par la note de service du 11 septembre 2026 (BO spécial n° 4 du 17 septembre 2026) : 2 heures, sans calculatrice, notée sur 20, avec une première partie de questions à réponses courtes sur les automatismes puis des exercices rédigés. 2 points sur 20 évaluent la maîtrise de la langue.",
    },
    {
      question: "Combien coûte-t-il et y a-t-il un abonnement ?",
      answer: `${PACK_PREMIERE_PRICE} € TTC en une seule fois. Il n’y a aucun abonnement ni reconduction.`,
    },
    {
      question: "Puis-je être remboursé ?",
      answer: `Oui : remboursement intégral sans condition sur simple demande à ${CONTACT_EMAIL} dans les ${REFUND_WINDOW_DAYS} jours suivant l’achat. Ce n’est pas une garantie de note.`,
    },
    {
      question: "Les sujets sont-ils officiels ?",
      answer:
        "Non. Les exercices et les sujets blancs sont des créations originales de SprintMaths, conçues par un professeur de mathématiques pour s’entraîner au format 2027. Ils ne prédisent pas les thèmes du sujet officiel.",
    },
  ];
}

const faqItems = buildFaq(saleOpen);

const linkClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-indigo-300 bg-white px-4 py-2 text-center text-sm font-bold text-indigo-950 transition-colors hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800";
const primaryClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-indigo-800 px-5 py-2 text-center text-base font-bold text-white shadow-sm transition-colors hover:bg-indigo-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800";

const baseEventParams = {
  source_page: pagePath,
  offer: PACK_PREMIERE_OFFER_ID,
  level: "premiere",
  price: PACK_PREMIERE_PRICE,
  currency: "EUR",
};

export default function PackEpreuveAnticipeeMathsPremierePage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          ...(saleOpen ? [premiereProductJsonLd()] : []),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: title,
            description,
            url: absoluteUrl(pagePath),
            inLanguage: "fr-FR",
          },
          faqJsonLd(faqItems),
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Épreuve anticipée de maths", path: epreuvePath },
            { name: PACK_PREMIERE_LABEL, path: pagePath },
          ]),
        ]}
      />

      <section className="bg-gradient-to-b from-indigo-50 via-white to-white px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl min-w-0">
          <p className="mb-4 inline-flex max-w-full rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-950">
            Conçu par un professeur de mathématiques · Première générale spécialité
          </p>
          <h1 className="max-w-4xl text-3xl font-extrabold leading-tight text-slate-950 sm:text-5xl">
            {PACK_PREMIERE_LABEL}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-700">
            Pour préparer l’épreuve anticipée de mathématiques du {PACK_PREMIERE_EXAM_DATE_LABEL} :
            des exercices guidés rédigés pas à pas et deux sujets blancs complets au format 2027, à faire
            sans calculatrice et à ton rythme.
          </p>

          <div
            id="offre"
            className="mt-6 max-w-3xl rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm sm:p-6"
          >
            {saleOpen ? (
              <>
                <OfferViewTracker
                  sourcePage={pagePath}
                  offer={PACK_PREMIERE_OFFER_ID}
                  price={PACK_PREMIERE_PRICE}
                  currency="EUR"
                  ctaLocation="pack_premiere_offer_card"
                />
                <p className="text-2xl font-black text-indigo-950">
                  {PACK_PREMIERE_PRICE} € TTC en une seule fois
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  Sans abonnement · Remboursement intégral sans condition sous {REFUND_WINDOW_DAYS} jours ·
                  Accès jusqu’à la fin de l’épreuve ({PACK_PREMIERE_EXAM_DATE_LABEL})
                </p>
                <div className="mt-4">
                  <TrackedLink
                    href={PACK_PREMIERE_PAYMENT_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    eventName="click_pack_premiere_stripe"
                    eventParams={{
                      ...baseEventParams,
                      destination_page: "stripe_checkout",
                      payment_provider: "stripe",
                      cta_location: "pack_premiere_offer_card",
                    }}
                    className={`${primaryClass} w-full sm:w-auto`}
                  >
                    Acheter le pack — {PACK_PREMIERE_PRICE} €
                  </TrackedLink>
                </div>
                <GuaranteeNote
                  offer="premiere"
                  sourcePage={pagePath}
                  variant="compact"
                  className="mt-4"
                />
              </>
            ) : (
              <>
                <p className="text-2xl font-black text-indigo-950">
                  Ouverture imminente — {PACK_PREMIERE_PRICE} € en une fois
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  Prix prévu : {PACK_PREMIERE_PRICE} € TTC, sans abonnement, avec remboursement intégral
                  sans condition sous {REFUND_WINDOW_DAYS} jours. Le pack n’est pas encore en vente :
                  inscris-toi ci-dessous pour être prévenu dès l’ouverture.
                </p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <TrackedLink
                    href="#liste-alerte"
                    eventName="click_pack_premiere_offer"
                    eventParams={{
                      ...baseEventParams,
                      destination_page: `${pagePath}#liste-alerte`,
                      cta_location: "pack_premiere_hero_waitlist",
                    }}
                    className={`${primaryClass} w-full sm:w-auto`}
                  >
                    Être prévenu à l’ouverture
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TrackedLink>
                </div>
              </>
            )}
            <p className="mt-4 text-sm font-semibold text-slate-700">
              {saleOpen ? "Pour essayer avant d’acheter, gratuitement et sans compte :" : "En attendant, essaie gratuitement, sans compte :"}
            </p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <TrackedLink
                href={automatismesPath}
                eventName="click_pack_premiere_offer"
                eventParams={{
                  ...baseEventParams,
                  destination_page: automatismesPath,
                  cta_location: "pack_premiere_hero_free_automatismes",
                  link_type: "free_trial",
                }}
                className={linkClass}
              >
                Les 50 automatismes (gratuit)
              </TrackedLink>
              <TrackedLink
                href={sujetBlancPath}
                eventName="click_pack_premiere_offer"
                eventParams={{
                  ...baseEventParams,
                  destination_page: sujetBlancPath,
                  cta_location: "pack_premiere_hero_free_sujet_blanc",
                  link_type: "free_trial",
                }}
                className={linkClass}
              >
                Le sujet blanc n° 1 corrigé (gratuit)
              </TrackedLink>
            </div>
            <ShareWithParent
              offer="premiere"
              sourcePage={pagePath}
              ctaLocation="pack_premiere_offer_share_parent"
              className="mt-4"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="contenu-pack" className="px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="contenu-pack" className="text-2xl font-bold text-slate-950 sm:text-3xl">
            Ce que contient le pack
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {contents.map((item) => (
              <li
                key={item.title}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <item.icon className="h-6 w-6 text-indigo-800" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">{item.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            {PACK_PREMIERE_PRICE} € TTC en une seule fois, sans abonnement. Remboursement intégral sans
            condition sous {REFUND_WINDOW_DAYS} jours.
          </p>
        </div>
      </section>

      <section aria-labelledby="format-epreuve" className="bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="format-epreuve" className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <CalendarDays className="h-6 w-6 shrink-0 text-indigo-800" aria-hidden="true" />
            <span>L’épreuve visée : le {PACK_PREMIERE_EXAM_DATE_LABEL}</span>
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
            Épreuve écrite de 2 heures, sans calculatrice, notée sur 20 : une première partie de
            questions à réponses courtes sur les automatismes, puis des exercices rédigés. 2 points sur
            20 évaluent la maîtrise de la langue. Format fixé par la note de service du 11 septembre
            2026 (BO spécial n° 4 du 17 septembre 2026).{" "}
            <TrackedLink
              href={epreuvePath}
              eventName="click_pack_premiere_offer"
              eventParams={{
                ...baseEventParams,
                destination_page: epreuvePath,
                cta_location: "pack_premiere_format_epreuve",
                link_type: "guide",
              }}
              className="font-semibold text-indigo-900 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800"
            >
              Lire le guide complet de l’épreuve
            </TrackedLink>
            .
          </p>
        </div>
      </section>

      <section aria-labelledby="limites-pack" className="px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="limites-pack" className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <Info className="h-6 w-6 shrink-0 text-indigo-800" aria-hidden="true" />
            <span>Ce qu’il faut savoir avant de choisir</span>
          </h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
            {notIncluded.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-4 flex max-w-3xl items-start gap-2 text-sm leading-6 text-slate-700">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>
              Remboursement intégral sans condition sur simple demande à {CONTACT_EMAIL} dans les{" "}
              {REFUND_WINDOW_DAYS} jours suivant l’achat.
            </span>
          </p>
        </div>
      </section>

      {!saleOpen && (
        <div id="liste-alerte" className="scroll-mt-20">
          <PremiereWaitlist sourcePage={pagePath} />
        </div>
      )}

      <TeacherOffersBlock sourcePage={pagePath} ctaLocation="pack_premiere_avec_professeur" offers={["copie"]} />

      <section className="px-4 py-10">
        <div className="mx-auto max-w-4xl min-w-0">
          <FaqAccordion items={faqItems} sourcePage={pagePath} />
        </div>
      </section>
    </SeoPageLayout>
  );
}
