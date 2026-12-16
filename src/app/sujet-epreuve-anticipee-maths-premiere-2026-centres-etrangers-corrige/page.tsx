import type { Metadata } from "next";
import Link from "next/link";
import { Ban, CalendarDays, FileQuestion, GraduationCap, Repeat } from "lucide-react";
import { AnnaleSubject } from "@/components/marketing/AnnaleSubject";
import { ChapterHero, ChapterInternalLinks } from "@/components/marketing/ChapterSeoPage";
import { ResourceTable, ResourceToc } from "@/components/marketing/J41SeoBlocks";
import { OfficialSources, QuickAnswer, StaticFaq } from "@/components/marketing/J42SeoBlocks";
import { OfficialPdfLink } from "@/components/marketing/OfficialExamCorrection";
import { PremiereWaitlist } from "@/components/marketing/PremiereWaitlist";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { centresEtrangers2026Exercises, centresEtrangers2026Pdf } from "./corrections";

const pagePath = "/sujet-epreuve-anticipee-maths-premiere-2026-centres-etrangers-corrige";
const title = "Épreuve anticipée maths Première 2026 corrigé : centres étrangers du groupe 1";
const description =
  "Sujet de l’épreuve anticipée de maths Première 2026 des centres étrangers du groupe 1 (spécialité) avec énoncé question par question et corrigé détaillé : 8 QCM, mûriers platanes, produit scalaire, dérivation.";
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

const faqItems: FaqItem[] = [
  { question: "Quel sujet est corrigé sur cette page ?", answer: "Le sujet 26-MATSPEGEG11 de l’épreuve anticipée de mathématiques, session 2026, pour les candidats de voie générale avec enseignement de spécialité mathématiques. Le ministère le classe dans la rubrique « Centres étrangers du groupe 1 » de la liste des sujets 2026." },
  { question: "Quelle est la structure de ce sujet ?", answer: "La première partie comporte 8 questions à choix multiple (QCM) pour 6 points. La seconde partie comporte 3 exercices pour 14 points : les mûriers platanes (suites et algorithmique, 5 points), un exercice de produit scalaire (3 points) et un exercice de dérivation (6 points)." },
  { question: "La calculatrice était-elle autorisée ?", answer: "Non. La couverture du sujet officiel indique que l’usage de la calculatrice n’était pas autorisé pendant les 2 heures de l’épreuve." },
  { question: "Le format sera-t-il le même en juin 2027 ?", answer: "Pas tout à fait. La note de service du 11 septembre 2026 remplace le QCM de la première partie par une liste de questions à réponses courtes, toujours notée sur 6 points. La deuxième partie reste notée sur 14 points. Le texte ne fixe pas le nombre de questions de la première partie." },
  { question: "Ce corrigé est-il officiel ?", answer: "Non. Il s’agit d’une correction rédigée par SprintMaths à partir du sujet officiel. Le PDF du ministère est le sujet de référence ; cette page ne publie ni corrigé ministériel ni barème détaillé." },
];

const themeRows = [
  ["Probabilités : arbre pondéré, intersection", "Question 1", "Accessible"],
  ["Proportions et fractions", "Questions 2 et 3", "Accessible"],
  ["Droite d’équation réduite, lecture graphique", "Question 4", "Accessible"],
  ["Développement, isolement d’une variable", "Questions 5 et 8", "Accessible"],
  ["Évolutions successives en pourcentage", "Question 6", "Accessible"],
  ["Probabilité conditionnelle dans un tableau", "Question 7", "Accessible"],
  ["Suites arithmétique et géométrique, algorithme Python", "Exercice 1 (5 points)", "Accessible"],
  ["Produit scalaire, norme et angle", "Exercice 2 (3 points)", "Intermédiaire"],
  ["Dérivée d’un quotient, signe, variations, tangente", "Exercice 3 (6 points)", "Intermédiaire"],
] as const;

export default function SujetEpreuveAnticipeeMathsPremiere2026CentresEtrangersCorrigePage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd data={[
        faqJsonLd(faqItems),
        breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Épreuve anticipée de maths", path: "/epreuve-anticipee-maths-premiere" },
          { name: "Annales corrigées de l’épreuve anticipée", path: "/annales-epreuve-anticipee-maths-premiere" },
          { name: "Sujet Première 2026 corrigé (centres étrangers du groupe 1)", path: pagePath },
        ]),
      ]} />

      <ChapterHero
        eyebrow="Session 2026 · centres étrangers du groupe 1 · spécialité mathématiques"
        title="Sujet et corrigé de l’épreuve anticipée de Maths 2026 (centres étrangers du groupe 1)"
        description="Le sujet donné dans les centres étrangers du groupe 1 aux candidats de voie générale avec spécialité mathématiques : 8 QCM, puis 3 exercices (suites et Python, produit scalaire, dérivation), avec l’énoncé question par question et un corrigé détaillé pas à pas."
        secondaryDescription="Correction rédigée par SprintMaths à partir du sujet officiel, sans statut de corrigé ministériel. Le sujet de Métropole a sa propre page."
        ctas={[]}
      />

      <PremiereWaitlist sourcePage={pagePath} />

      <ResourceToc label="Sommaire du sujet des centres étrangers du groupe 1 2026" items={[
        { href: "#repere", label: "Repères officiels" },
        { href: "#format-2027", label: "2026 (QCM) et 2027" },
        { href: "#analyse", label: "Analyse du sujet" },
        { href: "#sujet", label: "Sujet et corrigé" },
        { href: "#lecons", label: "Leçons utiles" },
        { href: "#faq", label: "FAQ" },
      ]} />

      <section className="px-4 py-14">
        <div className="mx-auto max-w-6xl space-y-16">
          <div id="repere" className="scroll-mt-24">
            <QuickAnswer title="Session 2026 · 2 h · coefficient 2 · sans calculatrice" tone="emerald">
              <p>Profil : voie générale avec enseignement de spécialité mathématiques, centres étrangers du groupe 1. Sujet 26-MATSPEGEG11 de 8 pages, noté sur 20.</p>
              <p className="text-base"><strong>Partie 1 :</strong> 8 QCM d’automatismes pour 6 points, sans justification demandée et sans pénalité pour une réponse fausse ou absente. <strong>Partie 2 :</strong> 3 exercices pour 14 points (5 + 3 + 6), avec justification.</p>
            </QuickAnswer>
          </div>

          <section className="rounded-2xl border border-blue-200 bg-blue-50 p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-bold text-blue-900"><CalendarDays className="h-5 w-5 shrink-0" aria-hidden="true" /> Épreuve anticipée de la session 2026</p>
                <h2 className="mt-3 text-3xl font-bold text-slate-950">Sujet officiel — spécialité mathématiques, centres étrangers du groupe 1</h2>
                <p className="mt-3 max-w-3xl leading-7 text-slate-700">Le PDF du ministère contient le sujet tel qu’il a été remis aux candidats. Ci-dessous, chaque question est reformulée en gardant les données, les notations et la numérotation officielles ; les figures sont décrites. Ouvre le PDF pour les voir.</p>
              </div>
              <OfficialPdfLink href={centresEtrangers2026Pdf} label="Ouvrir le PDF officiel" />
            </div>
          </section>

          <section id="format-2027" className="scroll-mt-24 rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
            <Repeat className="h-8 w-8 text-amber-800" aria-hidden="true" />
            <h2 className="mt-4 text-3xl font-bold text-slate-950">2026 : un QCM. Juin 2027 : des questions à réponses courtes</h2>
            <p className="mt-4 max-w-4xl leading-7 text-amber-950">Dans ce sujet, la première partie est un QCM à quatre propositions. Pour l’épreuve du lundi 21 juin 2027, la note de service du 11 septembre 2026 remplace ce QCM par une liste de questions à réponses courtes, toujours notée sur 6 points ; le texte ne fixe pas le nombre de questions. La deuxième partie reste composée d’exercices indépendants à rédiger (deux ou trois, selon la note de service), notée sur 14 points.</p>
            <p className="mt-4 leading-7 text-amber-950">Pour t’entraîner au nouveau format, passe aux <Link href="/automatismes-maths-premiere" className="font-bold text-blue-900 underline">50 automatismes de Première en réponses courtes</Link>, puis au <Link href="/sujet-blanc-epreuve-anticipee-maths-premiere-2027" className="font-bold text-blue-900 underline">sujet blanc n° 1 au format 2027</Link>.</p>
          </section>

          <section id="analyse" className="scroll-mt-24">
            <FileQuestion className="h-8 w-8 text-blue-800" aria-hidden="true" />
            <h2 className="mt-4 text-3xl font-bold text-slate-950">Analyse des thèmes et de la difficulté</h2>
            <p className="mt-4 max-w-4xl leading-7 text-slate-700">Les numéros de questions et les points viennent du PDF. Les mentions « accessible » ou « intermédiaire » sont des estimations pédagogiques SprintMaths, pas une qualification officielle.</p>
            <div className="mt-7"><ResourceTable caption="Répartition observée dans le sujet des centres étrangers du groupe 1" headers={["Thème", "Où dans le sujet", "Difficulté estimée par SprintMaths"]} rows={themeRows.map(([theme, where, difficulty]) => ({ key: theme, cells: [theme, where, difficulty] }))} /></div>
            <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 leading-7 text-amber-950">Ce comptage décrit ce sujet précis. Il ne constitue ni un référentiel complet d’automatismes ni une projection statistique vers les sessions suivantes.</p>
          </section>

          <section id="sujet" className="scroll-mt-24">
            <Ban className="h-8 w-8 text-red-700" aria-hidden="true" />
            <h2 className="mt-4 text-3xl font-bold text-slate-950">Énoncé et corrigé, question par question</h2>
            <p className="mt-4 max-w-4xl leading-7 text-slate-700">Aucune calculatrice le jour de l’épreuve, et aucune justification demandée dans le QCM ; pour réviser, chaque réponse est néanmoins expliquée, avec son piège principal. Dans la deuxième partie, la rédaction compte : écris les phrases de conclusion comme dans les corrigés.</p>
            <div className="mt-8"><AnnaleSubject dayId="premiere-2026-centres-etrangers" exercises={centresEtrangers2026Exercises} /></div>
          </section>

          <section id="lecons" className="scroll-mt-24 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
            <GraduationCap className="h-8 w-8 text-emerald-800" aria-hidden="true" />
            <h2 className="mt-4 text-3xl font-bold text-slate-950">Leçons utiles pour les élèves de Première 2026-2027</h2>
            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {["Convertir les unités avant de calculer (40 cm = 0,4 m).", "Distinguer suite arithmétique (on ajoute) et suite géométrique (on multiplie).", "Pour une probabilité conditionnelle, diviser par l’effectif ou la probabilité de la condition.", "Pour dériver un quotient, écrire u, v, u′, v′ avant d’appliquer la formule.", "Étudier le signe de f′ sur l’intervalle d’étude et rejeter les valeurs hors de l’intervalle.", "Tester un résultat sur une valeur simple avant de cocher une réponse."].map((item) => <li key={item} className="rounded-xl bg-white p-4 leading-7 text-slate-700">• {item}</li>)}
            </ul>
            <p className="mt-5 text-sm leading-6 text-emerald-950">Ces conseils tirent des méthodes de travail d’un sujet passé. Ils ne prédisent pas le contenu d’une future épreuve.</p>
          </section>

          <ChapterInternalLinks title="Réviser l’épreuve anticipée" variant="cards" links={[
            { href: "/annales-epreuve-anticipee-maths-premiere", label: "Tous les sujets 2026 corrigés" },
            { href: "/sujet-epreuve-anticipee-maths-2026-corrige", label: "Sujet de Métropole 2026 corrigé" },
            { href: "/epreuve-anticipee-maths-premiere", label: "Format officiel de l’épreuve" },
            { href: "/automatismes-maths-premiere", label: "Automatismes de Première" },
            { href: "/sujet-blanc-epreuve-anticipee-maths-premiere-2027", label: "Sujet blanc au format 2027" },
            { href: "/formules-maths-premiere-specialite", label: "Formules de Première spécialité" },
            { href: "/exercices-epreuve-anticipee-maths-premiere", label: "Exercices d’épreuve anticipée" },
          ]} />

          <OfficialSources sources={[
            { href: officialSubjectsUrl, label: "Ministère — sujets des examens 2026", description: "Page qui distingue les profils et centres de l’épreuve anticipée de mathématiques." },
            { href: centresEtrangers2026Pdf, label: "PDF officiel — candidats avec spécialité mathématiques, centres étrangers du groupe 1", description: "Sujet 26-MATSPEGEG11, session 2026." },
            { href: formatNoticeUrl, label: "BO spécial n° 4 du 17 septembre 2026 — note de service du 11 septembre 2026", description: "Format de l’épreuve à partir de la session de juin 2027 (réponses courtes en partie 1)." },
          ]} />

          <div id="faq" className="scroll-mt-24"><StaticFaq items={faqItems} /></div>
        </div>
      </section>
    </SeoPageLayout>
  );
}
