import type { Metadata } from "next";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { ChapterHero, ChapterInternalLinks } from "@/components/marketing/ChapterSeoPage";
import { ResourceToc } from "@/components/marketing/J41SeoBlocks";
import { OfficialSources, QuickAnswer, StaticFaq } from "@/components/marketing/J42SeoBlocks";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { TechnoTrainer } from "./TechnoTrainer";

const pagePath = "/automatismes-maths-premiere-technologique";
const title = "Maths Première technologique : automatismes 2027 corrigés";
const description =
  "Épreuve anticipée de maths 2027 en Première technologique (STMG, STI2D, ST2S, STL…) : format réponses courtes sans calculatrice et 12 questions corrigées gratuites sur 6 points.";

const examDefinitionUrl = "https://www.education.gouv.fr/bo/2026/Special4/MENE2622640N";
const calendarUrl = "https://www.education.gouv.fr/bo/2026/Special2/MENE2622686N";
const technoProgramUrl = "https://www.education.gouv.fr/bo/2026/Hebdo14/MENE2602918A";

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
    question: "Y a-t-il encore un QCM à l’épreuve anticipée de maths en Première technologique ?",
    answer:
      "Non. La note de service du 11 septembre 2026 (NOR : MENE2622640N) remplace le QCM par une liste de questions à réponses courtes, notée sur 6 points. Elle prévoit un sujet distinct pour les mathématiques du tronc commun de la voie technologique.",
  },
  {
    question: "Quand a lieu l’épreuve, combien de temps dure-t-elle et la calculatrice est-elle autorisée ?",
    answer:
      "L’épreuve écrite a lieu le lundi 21 juin 2027, de 8 h à 10 h (2 heures, coefficient 2). L’usage de la calculatrice n’est pas autorisé pour l’ensemble de l’épreuve (sauf aménagement).",
  },
  {
    question: "Comment l’épreuve est-elle notée sur 20 en voie technologique ?",
    answer:
      "6 points pour la première partie (questions à réponses courtes sur les automatismes) et 14 points pour la seconde (deux ou trois exercices indépendants). Deux points sur les 20 sont consacrés à la maîtrise de la langue ; ils sont inclus dans le total.",
  },
  {
    question: "Le Pack Première à 19 € convient-il à ma série technologique ?",
    answer:
      "Pas pour l’instant. Le Pack Première en vente est conçu pour la Première générale, spécialité mathématiques : ses exercices guidés et ses sujets blancs ne couvrent pas les exercices de la voie technologique. Pour t’entraîner, utilise gratuitement les 12 questions de cette page, les 50 automatismes (dont le socle est commun aux trois voies) et le guide sur la maîtrise de la langue.",
  },
  {
    question: "Les automatismes sont-ils les mêmes pour toutes les voies ?",
    answer:
      "Le socle d’automatismes (proportions, évolutions, calcul, fonctions, statistiques, probabilités) est largement commun, mais compare toujours avec le programme de ta série (NOR : MENE2602918A). Les 12 questions ci-dessus sont des exercices originaux de ce socle, pas des sujets officiels.",
  },
];

export default function AutomatismesMathsPremiereTechnologiquePage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: title,
            description,
            url: absoluteUrl(pagePath),
            inLanguage: "fr-FR",
            isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
            dateModified: "2026-12-13",
          },
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Épreuve anticipée de maths", path: "/epreuve-anticipee-maths-premiere" },
            { name: "Automatismes Première technologique", path: pagePath },
          ]),
          faqJsonLd(faqItems),
        ]}
      />

      <ChapterHero
        compactOnMobile
        eyebrow="Première technologique · format 2027 · sans calculatrice"
        title="Maths en Première technologique : automatismes de l’épreuve anticipée 2027"
        description="STMG, STI2D, ST2S, STL, STD2A, STHR : 12 questions à réponses courtes corrigées, sans calculatrice, sur 6 points. Gratuit, sans inscription."
        secondaryDescription="Contenu aligné sur la note de service du 11 septembre 2026 et sur le programme de mathématiques de Première technologique du BO n° 14 du 2 avril 2026."
        ctas={[]}
      />

      <section className="px-4 py-10">
        <div className="mx-auto max-w-6xl space-y-14">
          <ResourceToc
            label="Sommaire Première technologique"
            items={[
              { href: "#format-2027", label: "Format juin 2027" },
              { href: "#entrainement", label: "12 réponses courtes" },
              { href: "#pack", label: "Pack Première : à qui s’adresse-t-il ?" },
              { href: "#faq", label: "FAQ" },
            ]}
          />

          <div id="format-2027" className="scroll-mt-24">
            <QuickAnswer
              title="Juin 2027 : réponses courtes sans QCM ni calculatrice, aussi en voie technologique"
              tone="emerald"
            >
              <p>
                L’épreuve anticipée de mathématiques a lieu le{" "}
                <strong>lundi 21 juin 2027, de 8 h à 10 h</strong> (2 heures, coefficient 2,{" "}
                <strong>calculatrice interdite</strong>). Pour les élèves de la voie
                technologique, le sujet porte sur les mathématiques du tronc commun.
              </p>
              <p className="text-base">
                Barème : <strong>6 points</strong> de questions à réponses courtes
                (automatismes, plus de QCM) + <strong>14 points</strong> de deux ou trois
                exercices indépendants, dont 2 points de maîtrise de la langue inclus dans
                les 20. Sources : note de service du 11 septembre 2026 (NOR : MENE2622640N) ;
                programme de Première technologique (NOR : MENE2602918A, BO n° 14 du 2 avril 2026).
              </p>
            </QuickAnswer>
          </div>

          <TechnoTrainer />

          <section id="pack" className="scroll-mt-24 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-950 sm:p-7">
            <h2 className="text-2xl font-bold">Et le Pack Première à 19 € ? Lis ceci avant d’acheter</h2>
            <p className="mt-3 leading-7">
              Le <strong>Pack Première</strong> actuellement en vente est conçu pour la{" "}
              <strong>Première générale, spécialité mathématiques</strong>. Il{" "}
              <strong>ne couvre pas encore les exercices longs de la voie technologique</strong>{" "}
              : n’achète pas pour cette raison. Ce qui est utile dès maintenant et gratuit :
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-7">
              <li>
                les 12 questions ci-dessus ;
              </li>
              <li>
                les{" "}
                <Link className="font-bold underline" href="/automatismes-maths-premiere">
                  50 automatismes corrigés
                </Link>{" "}
                (le socle d’automatismes est commun, vérifie chaque thème avec ton programme) ;
              </li>
              <li>
                le guide des{" "}
                <Link className="font-bold underline" href="/maitrise-langue-epreuve-anticipee-maths-premiere">
                  2 points de maîtrise de la langue
                </Link>
                .
              </li>
            </ul>
          </section>

          <ChapterInternalLinks
            title="Aller plus loin"
            variant="cards"
            links={[
              { href: "/epreuve-anticipee-maths-premiere", label: "Comprendre le format officiel 2027" },
              { href: "/automatismes-maths-premiere", label: "50 automatismes corrigés" },
              {
                href: "/maitrise-langue-epreuve-anticipee-maths-premiere",
                label: "Maîtrise de la langue : critères et exemples",
              },
              { href: "/programme-maths-premiere", label: "Programme de maths Première" },
            ]}
          />

          <div id="faq" className="scroll-mt-24">
            <StaticFaq items={faqItems} />
          </div>

          <OfficialSources
            sources={[
              {
                href: examDefinitionUrl,
                label: "BO spécial n° 4 du 17 septembre 2026 — définition de l’épreuve anticipée (MENE2622640N)",
                description:
                  "Durée de 2 heures, coefficient 2, calculatrice non autorisée, 6 points de réponses courtes et 14 points d’exercices ; un sujet distinct pour la voie technologique.",
              },
              {
                href: calendarUrl,
                label: "BO spécial n° 2 du 25 août 2026 — calendrier des examens 2027 (MENE2622686N)",
                description: "Épreuve écrite fixée au lundi 21 juin 2027, de 8 h à 10 h.",
              },
              {
                href: technoProgramUrl,
                label: "BO n° 14 du 2 avril 2026 — programme de mathématiques de Première technologique (MENE2602918A)",
                description: "Programme applicable dès la rentrée 2026-2027.",
              },
            ]}
          />

          <p className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            Ces 12 questions sont des exercices originaux SprintMaths, conçus par un
            professeur de mathématiques : ce ne sont ni des questions officielles ni une
            prédiction du sujet du 21 juin 2027.
          </p>
        </div>
      </section>
    </SeoPageLayout>
  );
}
