import type { Metadata } from "next";
import { CalendarDays, Clock, Info, MonitorPlay, Users } from "lucide-react";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { TeacherOfferButton } from "@/components/marketing/TeacherOfferButton";
import { TeacherOfferShare } from "@/components/marketing/TeacherOfferShare";
import { JsonLd } from "@/components/seo/JsonLd";
import { OfferViewTracker } from "@/components/tracking/OfferViewTracker";
import { TeacherTrackedLink } from "@/components/marketing/TeacherTrackedLink";
import { PACK_REVISION_EXPRESS_PRICE } from "@/lib/offers";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, CONTACT_EMAIL, LEGAL_ENTITY_NAME, SITE_NAME } from "@/lib/site";
import {
  STAGE_DATES_LABEL,
  STAGE_LABEL,
  STAGE_MAX_STUDENTS,
  STAGE_OFFER_ID,
  STAGE_PATH,
  STAGE_PRICE,
  stageJsonLd,
} from "@/lib/teacherOffers";

const pagePath = STAGE_PATH;
const title = `${STAGE_LABEL} : 2 et 3 janvier 2027 en visio`;
const description = `Stage en visio, en direct, animé par un professeur de mathématiques : ${STAGE_DATES_LABEL}, ${STAGE_MAX_STUDENTS} élèves au maximum. ${STAGE_PRICE} € TTC, Pack Révision Express inclus.`;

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

const faqItems: FaqItem[] = [
  {
    question: "Le stage est-il en direct ?",
    answer:
      "Oui, en visio et en direct, avec un professeur de mathématiques. Les séances ne sont pas enregistrées : il faut être présent aux deux dates.",
  },
  {
    question: "À qui s’adresse-t-il ?",
    answer:
      "Aux élèves de Terminale qui suivent la spécialité mathématiques et veulent aborder leur bac blanc avec une méthode. Il ne remplace pas ton cours en classe.",
  },
  {
    question: "Comment reçois-je le lien de la visio ?",
    answer:
      "Le lien et les consignes sont envoyés par e-mail à l’adresse utilisée pour l’inscription, au plus tard la veille de la première séance.",
  },
  {
    question: "De quoi ai-je besoin ?",
    answer: "D’un ordinateur ou d’une tablette avec une connexion internet, et de quoi écrire.",
  },
  {
    question: "Que contient le Pack Révision Express inclus ?",
    answer: `Le Pack Révision Express Bac Maths 2027, vendu ${PACK_REVISION_EXPRESS_PRICE} € seul, est inclus dans le prix du stage. Le détail est sur la page du pack.`,
  },
  {
    question: "Puis-je être remboursé ?",
    answer: `Oui : remboursement intégral sur simple demande à ${CONTACT_EMAIL} jusqu’au début de la première séance.`,
  },
  {
    question: "Mon enfant est mineur : qui inscrit ?",
    answer: "Un élève mineur est inscrit par un parent ou un représentant légal.",
  },
  {
    question: "Y a-t-il une promesse de note ?",
    answer:
      "Non. Le stage aide à travailler la méthode et la rédaction ; il ne garantit ni une note ni un résultat.",
  },
];

const sessions = [
  {
    title: "Samedi 2 janvier, 10 h – 12 h — Séance 1",
    items: [
      "Fonctions : dérivation, exponentielle, logarithme",
      "Lecture d’un sujet de bac blanc",
      "La rédaction attendue",
      "Un exercice type bac traité en direct",
    ],
  },
  {
    title: "Dimanche 3 janvier, 10 h – 12 h — Séance 2",
    items: [
      "Suites et probabilités",
      "Tes questions",
      "La méthode pour le jour du bac blanc",
    ],
  },
];

export default function StageBacBlancPage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          stageJsonLd(),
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
            { name: "Bac maths 2027", path: "/bac-maths-2027" },
            { name: STAGE_LABEL, path: pagePath },
          ]),
        ]}
      />

      <section className="bg-gradient-to-b from-indigo-50 via-white to-white px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl min-w-0">
          <p className="mb-4 inline-flex max-w-full rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-950">
            En visio · en direct · animé par un professeur de mathématiques
          </p>
          <h1 className="max-w-4xl text-3xl font-extrabold leading-tight text-slate-950 sm:text-5xl">
            {STAGE_LABEL}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-700">
            Deux séances de 2 heures pour aborder ton bac blanc avec une méthode : {STAGE_DATES_LABEL}.
            Petit groupe de {STAGE_MAX_STUDENTS} élèves au maximum.
          </p>

          <div id="offre" className="mt-6 max-w-3xl rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm sm:p-6">
            <OfferViewTracker
              sourcePage={pagePath}
              offer={STAGE_OFFER_ID}
              price={STAGE_PRICE}
              currency="EUR"
              ctaLocation="stage_offer_card"
            />
            <p className="text-2xl font-black text-indigo-950">{STAGE_PRICE} € TTC, paiement unique</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              Pack Révision Express Bac Maths 2027 inclus ({PACK_REVISION_EXPRESS_PRICE} € seul).
              Remboursement intégral sur simple demande à {CONTACT_EMAIL} jusqu’au début de la première séance.
            </p>
            <div className="mt-4">
              <TeacherOfferButton offer="stage" sourcePage={pagePath} ctaLocation="stage_offer_card" />
            </div>
            <div className="mt-4">
              <TeacherOfferShare offer="stage" sourcePage={pagePath} ctaLocation="stage_offer_share_parent" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="infos-stage" className="px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="infos-stage" className="text-2xl font-bold text-slate-950 sm:text-3xl">
            Les infos pratiques
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: CalendarDays, t: "Dates", x: "Samedi 2 et dimanche 3 janvier 2027." },
              { icon: Clock, t: "Horaires", x: "10 h – 12 h, soit 2 séances de 2 h." },
              { icon: Users, t: "Groupe", x: `${STAGE_MAX_STUDENTS} élèves au maximum.` },
              {
                icon: MonitorPlay,
                t: "En visio",
                x: "Ordinateur ou tablette et de quoi écrire. Séances non enregistrées.",
              },
            ].map((item) => (
              <li key={item.t} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <item.icon className="h-6 w-6 text-indigo-800" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-slate-950">{item.t}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">{item.x}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-700">
            Le lien de visio et les consignes sont envoyés par e-mail à l’adresse d’achat, au plus tard la veille.
          </p>
        </div>
      </section>

      <section aria-labelledby="programme-stage" className="bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="programme-stage" className="text-2xl font-bold text-slate-950 sm:text-3xl">
            Programme prévu
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {sessions.map((s) => (
              <article key={s.title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">{s.title}</h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
                  {s.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">
            Le programme est prévisionnel : le professeur peut l’adapter aux questions du groupe.
          </p>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            Pour t’entraîner avant :{" "}
            <TeacherTrackedLink
              href="/bac-maths-2027#offre"
              eventName="click_teacher_stage_pack"
              eventParams={{
                source_page: pagePath,
                destination_page: "/bac-maths-2027",
                cta_location: "stage_pack_terminale_link",
                offer: STAGE_OFFER_ID,
              }}
              className="font-semibold text-indigo-900 underline underline-offset-2"
            >
              le Pack Révision Express Bac Maths 2027
            </TeacherTrackedLink>{" "}
            (inclus dans le stage).
          </p>
        </div>
      </section>

      <section aria-labelledby="parents-stage" className="px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="parents-stage" className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <Info className="h-6 w-6 shrink-0 text-indigo-800" aria-hidden="true" />
            <span>Pour les parents</span>
          </h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
            <li>
              Vous inscrivez votre enfant s’il est mineur : l’inscription se fait par vous, avec votre adresse e-mail,
              et le lien de visio est envoyé à cette adresse.
            </li>
            <li>
              Le prix est de {STAGE_PRICE} € TTC en une fois, vendeur : {LEGAL_ENTITY_NAME}. Vous pouvez demander le
              remboursement intégral à {CONTACT_EMAIL} jusqu’au début de la première séance.
            </li>
            <li>Aucune promesse de note : le stage travaille la méthode et la rédaction.</li>
          </ul>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="mx-auto max-w-4xl min-w-0">
          <FaqAccordion items={faqItems} sourcePage={pagePath} />
        </div>
      </section>
    </SeoPageLayout>
  );
}
