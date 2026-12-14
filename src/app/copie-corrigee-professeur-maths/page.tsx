import type { Metadata } from "next";
import { FileCheck2, Info, Mail, Target } from "lucide-react";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { TeacherOfferButton } from "@/components/marketing/TeacherOfferButton";
import { TeacherOfferShare } from "@/components/marketing/TeacherOfferShare";
import { JsonLd } from "@/components/seo/JsonLd";
import { OfferViewTracker } from "@/components/tracking/OfferViewTracker";
import { TeacherTrackedLink } from "@/components/marketing/TeacherTrackedLink";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, CONTACT_EMAIL, LEGAL_ENTITY_NAME, SITE_NAME } from "@/lib/site";
import {
  COPIE_DELAY_LABEL,
  COPIE_LABEL,
  COPIE_MAX_PAGES,
  COPIE_OFFER_ID,
  COPIE_PATH,
  COPIE_PRICE,
  copieJsonLd,
} from "@/lib/teacherOffers";

const pagePath = COPIE_PATH;
const sujetBlancPremierePath = "/sujet-blanc-epreuve-anticipee-maths-premiere-2027";
const title = "Ta copie corrigée par un professeur de mathématiques";
const description = `Envoie ta copie de maths (Première ou Terminale) : un professeur de mathématiques te la renvoie annotée sous ${COPIE_DELAY_LABEL}, avec une note indicative et trois priorités de travail. ${COPIE_PRICE} € TTC par copie.`;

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
    question: "Quelles copies puis-je envoyer ?",
    answer: `Un devoir, un bac blanc ou un sujet blanc du site, de ${COPIE_MAX_PAGES} pages au plus, en photo ou en PDF, avec l’énoncé. Première ou Terminale.`,
  },
  {
    question: "Comment envoyer ma copie ?",
    answer: `En réponse à l’e-mail de confirmation, ou par e-mail à ${CONTACT_EMAIL}.`,
  },
  {
    question: "Que vais-je recevoir ?",
    answer: `Par e-mail, sous ${COPIE_DELAY_LABEL} : ta copie annotée par un professeur de mathématiques, une note indicative selon le barème, et trois priorités de travail.`,
  },
  {
    question: "La note est-elle officielle ?",
    answer:
      "Non, elle est indicative : elle t’aide à te situer d’après le barème, sans préjuger de la note d’un correcteur officiel ni de ton professeur.",
  },
  {
    question: "Puis-je être remboursé ?",
    answer: `Oui : remboursement intégral sur simple demande à ${CONTACT_EMAIL} tant que la copie corrigée ne t’a pas été envoyée.`,
  },
  {
    question: "Y a-t-il un abonnement ?",
    answer: `Non : ${COPIE_PRICE} € TTC par copie, en paiement unique.`,
  },
];

export default function CopieCorrigeePage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          copieJsonLd(),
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
            { name: COPIE_LABEL, path: pagePath },
          ]),
        ]}
      />

      <section className="bg-gradient-to-b from-indigo-50 via-white to-white px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl min-w-0">
          <p className="mb-4 inline-flex max-w-full rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-950">
            Première ou Terminale · corrigée par un professeur de mathématiques
          </p>
          <h1 className="max-w-4xl text-3xl font-extrabold leading-tight text-slate-950 sm:text-5xl">
            Ta copie corrigée par un professeur de mathématiques
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-700">
            Tu envoies une photo ou un PDF de ta copie. Tu reçois par e-mail, sous {COPIE_DELAY_LABEL}, ta copie
            annotée, une note indicative et trois priorités de travail.
          </p>

          <div id="offre" className="mt-6 max-w-3xl rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm sm:p-6">
            <OfferViewTracker
              sourcePage={pagePath}
              offer={COPIE_OFFER_ID}
              price={COPIE_PRICE}
              currency="EUR"
              ctaLocation="copie_offer_card"
            />
            <p className="text-2xl font-black text-indigo-950">{COPIE_PRICE} € TTC par copie</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              Paiement unique, sans abonnement. Remboursement intégral sur simple demande à {CONTACT_EMAIL} tant que
              la copie corrigée n’a pas été envoyée.
            </p>
            <div className="mt-4">
              <TeacherOfferButton offer="copie" sourcePage={pagePath} ctaLocation="copie_offer_card" />
            </div>
            <div className="mt-4">
              <TeacherOfferShare offer="copie" sourcePage={pagePath} ctaLocation="copie_offer_share_parent" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="deroule-copie" className="px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="deroule-copie" className="text-2xl font-bold text-slate-950 sm:text-3xl">
            Comment ça se passe
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Mail,
                t: "1. Tu envoies ta copie",
                x: `Photo ou PDF de ta copie (devoir, bac blanc ou sujet blanc du site, ${COPIE_MAX_PAGES} pages au plus) avec l’énoncé, en réponse à l’e-mail de confirmation ou à ${CONTACT_EMAIL}.`,
              },
              {
                icon: FileCheck2,
                t: `2. Correction sous ${COPIE_DELAY_LABEL}`,
                x: "Un professeur de mathématiques annote ta copie et te la renvoie par e-mail, avec une note indicative selon le barème.",
              },
              {
                icon: Target,
                t: "3. Trois priorités de travail",
                x: "Tu sais quoi retravailler en premier, pour ne pas t’éparpiller.",
              },
            ].map((item) => (
              <li key={item.t} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <item.icon className="h-6 w-6 text-indigo-800" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-slate-950">{item.t}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">{item.x}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="sujets-gratuits-copie" className="bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="sujets-gratuits-copie" className="text-2xl font-bold text-slate-950">
            Pas encore de copie à faire corriger ?
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
            Fais d’abord un sujet blanc gratuit du site, sans calculatrice et en temps limité, puis envoie ta copie.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {[
              {
                href: sujetBlancPremierePath,
                label: "Sujet blanc n° 1 — épreuve anticipée de Première (gratuit)",
                loc: "copie_free_sujet_blanc_premiere",
              },
              {
                href: "/annales-bac-maths-terminale",
                label: "Annales du bac de maths Terminale corrigées (gratuit)",
                loc: "copie_free_annales_terminale",
              },
            ].map((l) => (
              <TeacherTrackedLink
                key={l.href}
                href={l.href}
                eventName="click_teacher_copie_free"
                eventParams={{
                  source_page: pagePath,
                  destination_page: l.href,
                  cta_location: l.loc,
                  offer: COPIE_OFFER_ID,
                  link_type: "free_trial",
                }}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-indigo-300 bg-white px-4 py-2 text-center text-sm font-bold text-indigo-950 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800"
              >
                {l.label}
              </TeacherTrackedLink>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="parents-copie" className="px-4 py-10">
        <div className="mx-auto max-w-6xl min-w-0">
          <h2 id="parents-copie" className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <Info className="h-6 w-6 shrink-0 text-indigo-800" aria-hidden="true" />
            <span>Pour les parents</span>
          </h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
            <li>
              Une correction vaut {COPIE_PRICE} € TTC, sans abonnement. Le vendeur est {LEGAL_ENTITY_NAME}.
            </li>
            <li>
              Vous pouvez demander le remboursement intégral à {CONTACT_EMAIL} tant que la copie corrigée n’a pas été
              envoyée.
            </li>
            <li>
              La note est indicative et aucune progression n’est garantie : l’intérêt est de savoir précisément quoi
              retravailler.
            </li>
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
