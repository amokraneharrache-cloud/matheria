import { CahierPremiereLink } from "@/components/marketing/CahierPremiereLink";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileCheck2 } from "lucide-react";
import { ChapterHero, ChapterInternalLinks } from "@/components/marketing/ChapterSeoPage";
import { ResourceToc } from "@/components/marketing/J41SeoBlocks";
import { OfficialSources, QuickAnswer, StaticFaq } from "@/components/marketing/J42SeoBlocks";
import { PremiereWaitlist } from "@/components/marketing/PremiereWaitlist";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

const pagePath = "/annales-epreuve-anticipee-maths-premiere";
const title = "Annales épreuve anticipée maths Première 2026 corrigées";
const description =
  "Les sujets de l’épreuve anticipée de maths Première de juin 2026 (spécialité) avec énoncé question par question et corrigé détaillé, plus le sujet blanc au format 2027.";
const officialSubjectsUrl = "https://www.education.gouv.fr/brevet-bac-et-cap-les-sujets-des-examens-2026-504911";
const formatNoticeUrl = "https://www.education.gouv.fr/bo/2026/Special4/MENE2622640N";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl(pagePath) },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title,
    description,
    url: absoluteUrl(pagePath),
    siteName: SITE_NAME,
    locale: "fr_FR",
    type: "website",
  },
  robots: { index: true, follow: true },
};

const subjects = [
  {
    href: "/sujet-epreuve-anticipee-maths-2026-corrige",
    zone: "Métropole, La Réunion, Mayotte",
    code: "26-MATSPEGEME1",
    date: "Vendredi 12 juin 2026",
    structure: "8 QCM (6 points) · probabilités et arbre (5) · trois vrai/faux : second degré, suite, tangente (5) · produit scalaire (4)",
  },
  {
    href: "/sujet-epreuve-anticipee-maths-premiere-2026-centres-etrangers-corrige",
    zone: "Centres étrangers du groupe 1",
    code: "26-MATSPEGEG11",
    date: "Session 2026 (date non indiquée sur le PDF)",
    structure: "8 QCM (6 points) · suites arithmétique et géométrique, Python (5) · produit scalaire et angle (3) · dérivation et tangente (6)",
  },
] as const;

const faqItems: FaqItem[] = [
  { question: "Quels sujets de l’épreuve anticipée de maths 2026 sont corrigés sur SprintMaths ?", answer: "Deux sujets de voie générale avec enseignement de spécialité mathématiques : celui de Métropole, La Réunion et Mayotte (vendredi 12 juin 2026) et le sujet 26-MATSPEGEG11 des centres étrangers du groupe 1. Chacun est repris question par question avec un corrigé détaillé rédigé par SprintMaths. Les autres sujets 2026 publiés par le ministère (autres zones, voie sans spécialité, voie technologique) ne sont pas corrigés ici à ce jour." },
  { question: "Ces corrigés sont-ils officiels ?", answer: "Non. Ce sont des corrections rédigées par SprintMaths à partir des sujets officiels du ministère de l’Éducation nationale. Le PDF du ministère reste le sujet de référence." },
  { question: "Le format de l’épreuve change-t-il en 2027 ?", answer: "Oui sur la première partie : la note de service du 11 septembre 2026 remplace le QCM de 2026 par une liste de questions à réponses courtes, toujours notée sur 6 points ; la deuxième partie reste notée sur 14 points. Le nombre de questions de la première partie n’est pas fixé par le texte." },
  { question: "La calculatrice est-elle autorisée ?", answer: "Non : les sujets 2026 indiquaient que l’usage de la calculatrice n’était pas autorisé, et la note de service du 11 septembre 2026 le précise aussi pour l’épreuve écrite à partir de 2027." },
  { question: "Comment utiliser ces annales pour réviser ?", answer: "Fais le sujet en temps limité (2 heures, sans calculatrice) avant d’ouvrir le corrigé, puis compare avec la rédaction proposée et note les erreurs fréquentes. Pour la première partie, entraîne-toi ensuite au nouveau format avec les automatismes en réponses courtes." },
];

export default function AnnalesEpreuveAnticipeeMathsPremierePage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd data={[
        faqJsonLd(faqItems),
        breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Épreuve anticipée de maths", path: "/epreuve-anticipee-maths-premiere" },
          { name: "Annales corrigées", path: pagePath },
        ]),
      ]} />

      <ChapterHero
        eyebrow="Épreuve anticipée de maths · Première · session 2026"
        title="Annales corrigées de l’épreuve anticipée de maths Première 2026"
        description="Les sujets de juin 2026 pour la voie générale avec spécialité mathématiques, repris question par question avec un corrigé détaillé, et le chemin pour s’entraîner au nouveau format de juin 2027."
        secondaryDescription="Corrections rédigées par SprintMaths à partir des sujets officiels, sans statut de corrigé ministériel. Calculatrice interdite, 2 heures."
        ctas={[]}
      />

      <PremiereWaitlist sourcePage={pagePath} />

      <ResourceToc label="Sommaire des annales" items={[
        { href: "#sujets", label: "Sujets 2026 corrigés" },
        { href: "#format-2027", label: "2026 (QCM) puis 2027" },
        { href: "#sources", label: "Sources officielles" },
        { href: "#faq", label: "FAQ" },
      ]} />

      <section className="px-4 py-14">
        <div className="mx-auto max-w-6xl space-y-16">
          <QuickAnswer title="Session 2026 · 2 h · coefficient 2 · sans calculatrice · 6 + 14 points" tone="emerald">
            <p>Chaque sujet comporte une première partie d’automatismes (QCM en 2026, 6 points) et une seconde partie de 14 points avec des exercices rédigés. Les deux sujets corrigés ci-dessous concernent les candidats avec enseignement de spécialité mathématiques.</p>
          </QuickAnswer>

          <section id="sujets" className="scroll-mt-24">
            <h2 className="text-3xl font-bold text-slate-950">Les sujets 2026 corrigés</h2>
            <p className="mt-4 max-w-4xl leading-7 text-slate-700">Chaque page reprend l’énoncé question par question (les figures sont décrites, le PDF officiel est lié) et propose un corrigé replié par défaut, avec la phrase de conclusion et l’erreur fréquente.</p>
            <ul className="mt-8 grid gap-5 lg:grid-cols-2">
              {subjects.map((subject) => (
                <li key={subject.href} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-blue-800"><FileCheck2 className="h-5 w-5 shrink-0" aria-hidden="true" /> {subject.date}</p>
                  <h3 className="mt-3 break-words text-2xl font-bold text-slate-950">{subject.zone}</h3>
                  <p className="mt-1 text-sm text-slate-600">Sujet {subject.code} · spécialité mathématiques</p>
                  <p className="mt-4 flex-1 break-words leading-7 text-slate-700">{subject.structure}</p>
                  <Link href={subject.href} className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-blue-900 underline underline-offset-4">
                    Voir le sujet et le corrigé <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-4xl rounded-xl border border-slate-200 bg-slate-50 p-4 leading-7 text-slate-700">D’autres sujets 2026 existent (autres zones, candidats sans spécialité, voie technologique) : ils ne sont pas corrigés sur SprintMaths à ce jour. Le sujet officiel est consultable sur la page du ministère citée en bas de page.</p>
          </section>

          <section id="format-2027" className="scroll-mt-24 rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
            <h2 className="text-3xl font-bold text-slate-950">2026 : un QCM. Juin 2027 : des questions à réponses courtes</h2>
            <p className="mt-4 max-w-4xl leading-7 text-amber-950">Les sujets de 2026 débutent par un QCM à quatre propositions. L’épreuve du lundi 21 juin 2027 reprend la même répartition (6 points pour la première partie, 14 pour la seconde, calculatrice interdite) mais remplace ce QCM par une liste de questions à réponses courtes. Les annales 2026 restent utiles pour la seconde partie et pour le niveau des automatismes ; pour le format de la première partie, entraîne-toi avec les ressources ci-dessous.</p>
            <ul className="mt-5 grid gap-3 md:grid-cols-3">
              <li className="rounded-xl bg-white p-4 leading-7"><Link href="/automatismes-maths-premiere" className="font-bold text-blue-900 underline">50 automatismes en réponses courtes</Link></li>
              <li className="rounded-xl bg-white p-4 leading-7"><Link href="/sujet-blanc-epreuve-anticipee-maths-premiere-2027" className="font-bold text-blue-900 underline">Sujet blanc n° 1 au format 2027, corrigé</Link></li>
              <li className="rounded-xl bg-white p-4 leading-7"><Link href="/epreuve-anticipee-maths-premiere" className="font-bold text-blue-900 underline">Le format officiel expliqué</Link></li>
            </ul>
          </section>

          <CahierPremiereLink sourcePage={pagePath} />

          <ChapterInternalLinks title="Réviser l’épreuve anticipée" variant="cards" links={[
            { href: "/sujet-epreuve-anticipee-maths-2026-corrige", label: "Sujet de Métropole 2026 corrigé" },
            { href: "/sujet-epreuve-anticipee-maths-premiere-2026-centres-etrangers-corrige", label: "Sujet 2026 des centres étrangers du groupe 1 corrigé" },
            { href: "/sujets-zero-maths-premiere", label: "Sujets zéro de Première" },
            { href: "/exercices-epreuve-anticipee-maths-premiere", label: "Exercices d’épreuve anticipée" },
            { href: "/maitrise-langue-epreuve-anticipee-maths-premiere", label: "Les 2 points de maîtrise de la langue" },
            { href: "/programme-maths-premiere", label: "Programme de maths Première" },
          ]} />

          <div id="sources" className="scroll-mt-24">
            <OfficialSources sources={[
              { href: officialSubjectsUrl, label: "Ministère — sujets des examens 2026", description: "Page officielle des sujets de la session 2026." },
              { href: formatNoticeUrl, label: "BO spécial n° 4 du 17 septembre 2026 — note de service du 11 septembre 2026", description: "Format de l’épreuve à partir de la session de juin 2027." },
            ]} />
          </div>

          <div id="faq" className="scroll-mt-24"><StaticFaq items={faqItems} /></div>
        </div>
      </section>
    </SeoPageLayout>
  );
}
