import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Calculator,
  ChevronRight,
  Clock,
  FileCheck2,
  FileText,
  PenLine,
  TriangleAlert,
} from "lucide-react";
import { StageTeaser } from "@/components/StageTeaser";
import { ChapterHero, ChapterInternalLinks } from "@/components/marketing/ChapterSeoPage";
import { ResourceTable, ResourceToc } from "@/components/marketing/J41SeoBlocks";
import { OfficialSources, QuickAnswer, StaticFaq } from "@/components/marketing/J42SeoBlocks";
import { PrintButton } from "@/components/marketing/PrintButton";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { TeacherTrackedLink } from "@/components/marketing/TeacherTrackedLink";
import { TerminaleOffer } from "@/components/marketing/TerminaleOffer";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import {
  COPIE_DELAY_LABEL,
  COPIE_MAX_PAGES,
  COPIE_OFFER_ID,
  COPIE_PATH,
  COPIE_PRICE,
} from "@/lib/teacherOffers";
import { BacBlancCorrection } from "./BacBlancCorrection";
import { MathText } from "./MathText";
import {
  bacBlancExercises,
  bacBlancLanguagePoints,
  bacBlancTotalPoints,
} from "./subjectData";
import "./print.css";

const pagePath = "/bac-blanc-maths-terminale-sujet-corrige";
const title = "Bac blanc de maths Terminale spécialité : sujet complet corrigé (2027)";
const description =
  "Sujet original de bac blanc de maths Terminale spécialité (4 heures, 20 points, programme d’avant janvier) : probabilités, fonctions, suites et Python, géométrie dans l’espace. Corrigé détaillé repliable, barème indicatif et version imprimable A4.";

const program2019Url =
  "https://eduscol.education.gouv.fr/sites/default/files/document/spe246annexe1158907pdf-84159.pdf";
const examDef2026Url =
  "https://www.education.gouv.fr/sites/default/files/document/bulletin-officiel-special-ndeg-4-du-17-septembre-2026-521035.pdf";
const languageGridUrl =
  "https://www.education.gouv.fr/sites/default/files/document/annexe-attendus-et-observables-redactionnels-520645.pdf";
const calendar2027Url =
  "https://www.education.gouv.fr/sites/default/files/document/bulletin-officiel-special-ndeg-2-du-25-aout-2026-519862.pdf";
const calculatorCircularUrl =
  "https://www.education.gouv.fr/bo/15/Hebdo42/MENS1523092C.htm";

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
    question: "Quelle est la durée d’un bac blanc de maths en Terminale spécialité ?",
    answer:
      "Un bac blanc reprend en général la durée de l’épreuve écrite officielle de spécialité mathématiques : 4 heures, pour traiter quatre exercices indépendants notés sur 20 points. Certains lycées adaptent la durée en début d’année selon les chapitres déjà étudiés.",
  },
  {
    question: "Quand ont lieu les bacs blancs de Terminale ?",
    answer:
      "Ils ont lieu en général entre janvier et mars, selon les lycées. Il n’existe pas de date nationale officielle pour le bac blanc : chaque établissement fixe son propre calendrier et précise la liste exacte des chapitres au programme.",
  },
  {
    question: "La calculatrice est-elle autorisée au bac blanc ?",
    answer:
      "La calculatrice est autorisée selon les consignes de ton lycée ; le jour du bac, la page de garde du sujet fait foi (circulaire n° 2015-178 : si la calculatrice est autorisée, le mode examen est activé sur instruction du surveillant). Entraîne-toi à garder les valeurs exactes avant tout arrondi.",
  },
  {
    question: "Comment est construit le barème de ce sujet corrigé ?",
    answer:
      "Le barème question par question affiché sur cette page est un barème indicatif « maison » SprintMaths, pas un barème du ministère : 4 + 5 + 4 + 5 = 18 points pour les quatre exercices, plus 2 points de maîtrise de la langue évalués une seule fois sur l’ensemble de la copie, soit 20 points au total. Pour la session 2027, la note de service du 11 septembre 2026 (MENE2622642N) prévoit quatre exercices indépendants notés chacun sur 4 à 8 points et 2 points sur 20 dédiés à la maîtrise de la langue, sans rendre public un découpage par question.",
  },
  {
    question: "Comment bien t’autoévaluer après avoir fait ce sujet ?",
    answer:
      "Compose d’abord en conditions réelles (4 heures, sur feuille, sans ouvrir le corrigé). Déplie ensuite la correction question par question : vérifie tes calculs, compare tes justifications avec l’encadré « Ce que le correcteur attend », puis note tes 2 points de maîtrise de la langue une seule fois avec la grille des quatre critères. Si tu veux un avis extérieur sur ta rédaction, tu peux aussi faire annoter ta copie par un professeur de mathématiques.",
  },
  {
    question: "Pourquoi ce sujet ne comporte-t-il ni intégrales ni équations différentielles ?",
    answer:
      "Dans la plupart des progressions de Terminale spécialité, les primitives, les équations différentielles et le calcul intégral sont traités au second semestre, après le bac blanc de janvier ou février. Ce sujet cible donc les quatre grands blocs étudiés avant janvier : probabilités conditionnelles et loi binomiale, étude de fonctions (exponentielle, limites, dérivation, TVI, convexité), suites numériques et Python, et géométrie dans l’espace.",
  },
];

const structureRows = [
  {
    key: "ex1",
    cells: [
      "Exercice 1 — Probabilités",
      "4 points",
      "Conditionnement, arbre pondéré, probabilités totales, loi binomiale, seuil par logarithme",
    ],
  },
  {
    key: "ex2",
    cells: [
      "Exercice 2 — Fonctions",
      "5 points",
      "Exponentielle, limites et croissances comparées, dérivation, TVI, convexité, point d’inflexion et tangente",
    ],
  },
  {
    key: "ex3",
    cells: [
      "Exercice 3 — Suites & Python",
      "4 points",
      "Suite récurrente, récurrence, théorème de convergence monotone, suite géométrique auxiliaire, boucle while de seuil",
    ],
  },
  {
    key: "ex4",
    cells: [
      "Exercice 4 — Géométrie espace",
      "5 points",
      "Produit scalaire, équation cartésienne de plan, représentation paramétrique, projeté orthogonal, volume, non-coplanarité et angle",
    ],
  },
  {
    key: "langue",
    cells: [
      "Maîtrise de la langue",
      `${bacBlancLanguagePoints} points (compris dans les ${bacBlancTotalPoints})`,
      "Évaluée une seule fois sur l’ensemble de la copie (orthographe, syntaxe, lexique, organisation du raisonnement)",
    ],
  },
] as const;

export default function BacBlancMathsTerminaleSujetCorrigePage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Annales Bac Maths Terminale", path: "/annales-bac-maths-terminale" },
            { name: "Bac blanc Terminale corrigé", path: pagePath },
          ]),
          faqJsonLd(faqItems),
        ]}
      />

      {/* En-tête réservé à l'impression A4 */}
      <header className="hidden print:block print:border-b-2 print:border-slate-800 print:pb-2">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-black">
            Bac blanc — Spécialité mathématiques — 4 heures
          </p>
          <p className="text-[11px] font-semibold text-slate-700">sprintmaths.com</p>
        </div>
        <h1 className="mt-1 text-lg font-extrabold text-black">
          Terminale générale — Sujet complet d’entraînement (session 2027)
        </h1>
        <p className="mt-1 text-[11px] leading-snug text-slate-800">
          <strong>Consignes :</strong> 4 exercices indépendants (à traiter dans l’ordre de ton choix).
          Barème indicatif maison : Ex. 1 (4 pts), Ex. 2 (5 pts), Ex. 3 (4 pts), Ex. 4 (5 pts) + 2 pts de maîtrise de la langue = 20 points.
          Calculatrice autorisée selon les consignes de ton lycée ; le jour du bac, la page de garde du sujet fait foi.
          Justifie chaque réponse et garde les valeurs exactes sauf demande explicite d’arrondi.
        </p>
      </header>

      {/* Fil d'Ariane visible à l'écran */}
      <nav
        aria-label="Fil d’Ariane"
        className="border-b border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 print:hidden"
      >
        <ol className="mx-auto flex max-w-6xl flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-blue-900 hover:underline">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </li>
          <li>
            <Link href="/annales-bac-maths-terminale" className="hover:text-blue-900 hover:underline">
              Annales Bac Maths Terminale
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </li>
          <li aria-current="page" className="font-semibold text-slate-900">
            Bac blanc Terminale corrigé
          </li>
        </ol>
      </nav>

      <div className="print:hidden">
        <ChapterHero
          compactOnMobile
          eyebrow="Terminale spécialité mathématiques · Sujet original de 4 heures · Session 2027"
          title="Bac blanc de maths Terminale spécialité : sujet complet corrigé"
          description="Un sujet inédit de 4 heures, sur 20 points, conçu par un professeur de mathématiques sur les quatre blocs étudiés avant janvier (probabilités, fonctions, suites et Python, géométrie dans l’espace — sans intégrales ni équations différentielles)."
          secondaryDescription="Compose d’abord sur feuille (tu peux imprimer le sujet seul sur 4 pages A4), puis déplie le corrigé détaillé question par question avec le barème indicatif et les attentes de rédaction."
          ctas={[]}
        />

        <ResourceToc
          label="Sommaire du bac blanc de maths Terminale"
          items={[
            { href: "#consignes", label: "Consignes et barème" },
            { href: "#exercice-1", label: "Exercice 1 (4 pts)" },
            { href: "#exercice-2", label: "Exercice 2 (5 pts)" },
            { href: "#exercice-3", label: "Exercice 3 (4 pts)" },
            { href: "#exercice-4", label: "Exercice 4 (5 pts)" },
            { href: "#corrige", label: "Corrigé détaillé" },
            { href: "#langue", label: "Maîtrise de la langue (2 pts)" },
            { href: "#faq", label: "FAQ" },
          ]}
        />
      </div>

      <section className="px-4 py-12 print:px-0 print:py-2.5">
        <div className="mx-auto max-w-6xl space-y-14 print:space-y-3">
          {/* Consignes et barème (écran uniquement : la version impression a son bandeau compact en haut) */}
          <div id="consignes" className="scroll-mt-24 space-y-6 print:hidden">
            <QuickAnswer
              title="4 heures · 4 exercices indépendants · 18 + 2 = 20 points"
              tone="emerald"
            >
              <p>
                <strong>Périmètre d’avant janvier :</strong> probabilités conditionnelles et loi
                binomiale, fonctions (limites, exponentielle, dérivation, TVI, convexité), suites
                et algorithme Python, géométrie dans l’espace. Aucune intégrale ni équation
                différentielle.
              </p>
              <p className="text-base">
                <strong>Barème indicatif « maison » SprintMaths :</strong> 4 + 5 + 4 + 5 = 18
                points pour les quatre exercices, plus 2 points de maîtrise de la langue évalués
                une seule fois sur l’ensemble de la copie (non officiels ; à l’examen de juin 2027,
                la note de service{" "}
                <code className="rounded bg-white/80 px-1.5 py-0.5 text-sm">MENE2622642N</code>{" "}
                prévoit 4 exercices notés chacun sur 4 à 8 points et 2 points sur 20 pour la
                maîtrise de la langue).
              </p>
            </QuickAnswer>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-blue-800" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-bold text-slate-950">Durée : 4 heures</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Les quatre exercices sont indépendants : traite-les dans l’ordre où tu es le
                    plus à l’aise et garde 15 minutes de relecture.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <Calculator className="mt-0.5 h-5 w-5 shrink-0 text-blue-800" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-bold text-slate-950">Calculatrice</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Calculatrice autorisée selon les consignes de ton lycée ; le jour du bac, la
                    page de garde du sujet fait foi.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
                <PenLine className="mt-0.5 h-5 w-5 shrink-0 text-blue-800" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-bold text-blue-950">Maîtrise de la langue (2 pts)</p>
                  <p className="mt-1 text-sm leading-6 text-blue-900">
                    Compris dans les 20 points : orthographe, syntaxe, vocabulaire mathématique
                    exact et organisation de tes raisonnements.
                  </p>
                </div>
              </div>
            </div>

            <ResourceTable
              caption="Structure et barème indicatif maison du sujet de bac blanc (20 points : 18 + 2)"
              headers={["Exercice / Critère", "Barème indicatif maison", "Notions mobilisées"]}
              rows={[...structureRows]}
            />

            <div className="space-y-2">
              <PrintButton label="Imprimer le sujet" />
              <p className="text-sm leading-6 text-slate-600">
                L’impression génère uniquement l’énoncé du sujet sur 4 pages A4 propres (sans
                navigation, sans offres et sans corrigés, même si tu as déplié des réponses à
                l’écran).
              </p>
            </div>
          </div>

          {/* ÉNONCÉ COMPLET DES 4 EXERCICES (écran + impression) */}
          <div className="space-y-8 print:space-y-0">
            <div className="print:hidden">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-800">
                Énoncé complet · 4 heures · 18 points d’exercices + 2 points de maîtrise de la langue
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">
                Sujet de bac blanc — Terminale spécialité mathématiques
              </h2>
              <p className="mt-2 max-w-4xl leading-7 text-slate-700">
                Sauf mention contraire, les valeurs exactes sont attendues. Justifie chaque réponse
                en phrases complètes.
              </p>
            </div>

            {bacBlancExercises.map((exercise) => (
              <section
                key={exercise.id}
                id={`exercice-${exercise.number}`}
                className={`scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none ${
                  exercise.number > 1 ? "print:break-before-page" : "print:pt-1"
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3 print:border-slate-400 print:pb-1.5">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-800 print:text-[11px] print:text-black">
                      Exercice {exercise.number} · {exercise.points} (barème indicatif maison)
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-slate-950 sm:text-2xl print:mt-0.5 print:text-[15px]">
                      {exercise.title}
                    </h3>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 print:hidden">
                    {exercise.shortTheme}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5 rounded-2xl bg-slate-50 p-4 leading-7 text-slate-800 sm:p-5 print:mt-2 print:space-y-1.5 print:rounded-lg print:border print:border-slate-300 print:bg-white print:p-2.5 print:text-[11.5px] print:leading-snug">
                  {exercise.context.map((paragraph) => (
                    <p key={paragraph} className="break-words">
                      <MathText text={paragraph} />
                    </p>
                  ))}
                  {exercise.contextBullets ? (
                    <ul className="list-disc space-y-1 pl-5 font-semibold text-slate-950 print:space-y-0.5">
                      {exercise.contextBullets.map((item) => (
                        <li key={item} className="break-words">
                          <MathText text={item} />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {exercise.contextAfterBullets?.map((paragraph) => (
                    <p key={paragraph} className="break-words">
                      <MathText text={paragraph} />
                    </p>
                  ))}
                </div>

                <ol className="mt-5 space-y-4 print:mt-2.5 print:space-y-2">
                  {exercise.questions.map((question) => (
                    <li key={question.id} className="min-w-0 print:break-inside-avoid">
                      {question.partHeading ? (
                        <p className="mb-2 mt-4 text-sm font-bold uppercase tracking-[0.12em] text-blue-900 print:mb-1 print:mt-2 print:text-[11px] print:text-black">
                          {question.partHeading}
                        </p>
                      ) : null}
                      {question.partIntro ? (
                        <p className="mb-2.5 rounded-xl bg-slate-50 p-3.5 text-sm leading-6 text-slate-700 sm:text-base sm:leading-7 print:mb-1.5 print:rounded-none print:border-l-2 print:border-slate-400 print:bg-white print:py-1 print:pl-2.5 print:pr-0 print:text-[11.5px] print:leading-snug">
                          <MathText text={question.partIntro} />
                        </p>
                      ) : null}
                      <div className="rounded-2xl border border-slate-200 p-4 sm:p-5 print:rounded-lg print:border-slate-300 print:p-2.5">
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-600 print:text-[10px] print:text-slate-700">
                          {question.label} ({question.points})
                        </p>
                        <p className="mt-1.5 break-words leading-7 text-slate-900 print:mt-0.5 print:text-[11.5px] print:leading-snug">
                          <MathText text={question.statement} />
                        </p>
                        {question.formulaBlock ? (
                          <div className="mt-2.5 inline-flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 font-mono text-sm leading-6 text-slate-900 print:mt-1.5 print:border-slate-400 print:bg-white print:px-3 print:py-1 print:text-[11px] print:leading-snug">
                            <div className="border-l-2 border-slate-700 pl-3">
                              {question.formulaBlock.map((line) => (
                                <p key={line}>{line}</p>
                              ))}
                            </div>
                            {question.formulaSuffix ? (
                              <span className="font-sans text-slate-700">
                                {question.formulaSuffix}
                              </span>
                            ) : null}
                          </div>
                        ) : null}
                        {question.statementAfterFormula ? (
                          <p className="mt-2.5 break-words leading-7 text-slate-900 print:mt-1.5 print:text-[11.5px] print:leading-snug">
                            <MathText text={question.statementAfterFormula} />
                          </p>
                        ) : null}
                        {question.codeBlock ? (
                          <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-6 text-slate-100 sm:text-sm print:mt-1.5 print:overflow-visible print:whitespace-pre-wrap print:rounded-lg print:border print:border-slate-500 print:bg-white print:p-2 print:text-[11px] print:leading-snug print:text-black">
                            <code>{question.codeBlock}</code>
                          </pre>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}

            {/* Pied de sujet réservé à l'impression (fin de page 4) */}
            <p className="hidden print:mt-3 print:block print:border-t print:border-slate-400 print:pt-1.5 print:text-center print:text-[10.5px] print:text-slate-700">
              Fin du sujet — Sujet original SprintMaths (barème indicatif maison, non officiel) ·
              Corrigé détaillé sur sprintmaths.com/bac-blanc-maths-terminale-sujet-corrige
            </p>
          </div>

          {/* OFFRE 1 : COPIE CORRIGÉE PAR UN PROFESSEUR (après l'énoncé, une seule fois) */}
          <aside
            aria-labelledby="offre-copie-bac-blanc"
            className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:p-7 print:hidden"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-indigo-900">
                  <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Retour individuel sur ta rédaction</span>
                </p>
                <h2
                  id="offre-copie-bac-blanc"
                  className="mt-2 text-xl font-bold text-slate-950 sm:text-2xl"
                >
                  Fais corriger ta copie par un professeur de mathématiques
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
                  Tu viens de faire ce sujet en 4 heures ? Envoie une photo ou un PDF de ta copie (
                  {COPIE_MAX_PAGES} pages au plus) : un professeur de mathématiques te la renvoie
                  annotée par e-mail sous {COPIE_DELAY_LABEL}, avec une note indicative selon le
                  barème et trois priorités de travail.{" "}
                  <strong>{COPIE_PRICE} € par copie</strong>, paiement unique sans abonnement.
                </p>
              </div>
              <TeacherTrackedLink
                href={COPIE_PATH}
                eventName="click_teacher_copie_page"
                eventParams={{
                  source_page: pagePath,
                  destination_page: COPIE_PATH,
                  cta_location: "bac_blanc_apres_enonce",
                  level: "terminale",
                  offer: COPIE_OFFER_ID,
                  price: COPIE_PRICE,
                  currency: "EUR",
                }}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-indigo-900 px-5 py-2.5 text-center text-sm font-bold text-white transition-colors hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-900"
              >
                <span>Faire corriger ma copie · {COPIE_PRICE} €</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </TeacherTrackedLink>
            </div>
          </aside>

          {/* CORRIGÉ DÉTAILLÉ REPLIABLE QUESTION PAR QUESTION */}
          <section id="corrige" className="scroll-mt-24 print:hidden">
            <BookOpenCheck className="h-8 w-8 text-blue-800" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-bold text-slate-950 sm:text-3xl">
              Corrigé détaillé question par question
            </h2>
            <p className="mt-3 max-w-4xl leading-7 text-slate-700">
              Vérifie tes démarches, tes calculs et la rédaction attendue par un correcteur. Les
              points indiqués sur chaque question relèvent d’un barème indicatif « maison »
              SprintMaths (total des quatre exercices : 18 points) ; les 2 points de maîtrise de la
              langue s’évaluent une seule fois dans la section suivante.
            </p>
            <div className="mt-7">
              <BacBlancCorrection />
            </div>
          </section>

          {/* AUTO-ÉVALUATION MAÎTRISE DE LA LANGUE (2 POINTS) */}
          <section
            id="langue"
            className="scroll-mt-24 rounded-3xl border border-blue-200 bg-blue-50 p-5 sm:p-8 print:hidden"
          >
            <FileText className="h-8 w-8 text-blue-800" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-bold text-slate-950 sm:text-3xl">
              Auto-évaluer tes 2 points de maîtrise de la langue
            </h2>
            <p className="mt-3 max-w-4xl leading-7 text-slate-700">
              Pour la session 2027, la note de service du 11 septembre 2026 (
              <code className="rounded bg-white px-1.5 py-0.5 text-sm">MENE2622642N</code>)
              intègre 2 points sur 20 dédiés à la maîtrise de la langue, appréciés sur quatre
              critères officiels :
            </p>
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {[
                [
                  "1. Orthographe",
                  "Accords sujet-verbe, accords dans le groupe nominal, homophones courants et orthographe du vocabulaire mathématique.",
                ],
                [
                  "2. Syntaxe et construction des phrases",
                  "Phrases complètes et ponctuées, connecteurs logiques justes (« donc », « car », « or », « ainsi ») plutôt qu’une suite de symboles isolés.",
                ],
                [
                  "3. Lexique mathématique",
                  "Termes exacts : « partition de l’univers », « formule des probabilités totales », « croissances comparées », « corollaire du TVI », « vecteur normal », « projeté orthogonal ».",
                ],
                [
                  "4. Mise en forme et organisation de la réflexion",
                  "Hypothèses vérifiées avant d’appliquer un théorème, étapes de récurrence structurées, calculs lisibles et phrase de conclusion explicite.",
                ],
              ].map(([heading, text]) => (
                <li
                  key={heading}
                  className="rounded-xl border border-blue-100 bg-white p-4 leading-7 text-slate-800"
                >
                  <p className="font-bold text-slate-950">{heading}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">{text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl border border-blue-100 bg-white p-4 text-sm leading-6 text-slate-800 sm:text-base sm:leading-7">
              <strong>Comment calculer ta note indicative sur 20 :</strong> additionne tes points
              sur les quatre exercices (sur 18), puis ajoute de 0 à 2 points pour la maîtrise de la
              langue en relisant toute ta copie d’après les quatre critères ci-dessus. Ces 2 points
              ne sont comptés qu’une seule fois.
            </p>
          </section>

          {/* OFFRE 2 : STAGE BAC BLANC (après le corrigé, disparaît automatiquement après le stage) */}
          <StageTeaser
            topicLabel="Préparer ton bac blanc en direct au stage des 2 et 3 janvier"
            topicFocus="Fonctions (dérivation, exponentielle, logarithme), suites, probabilités, lecture de sujet et rédaction attendue, avec un exercice type bac traité en direct."
            sourcePage={pagePath}
            ctaLocation="bac_blanc_terminale"
          />

          {/* OFFRE 3 : PACK RÉVISION EXPRESS TERMINALE (juste après StageTeaser) */}
          <div className="-mx-4 print:hidden">
            <TerminaleOffer
              sourcePage={pagePath}
              ctaLocation="bac_blanc_terminale_pack"
              context="Pour consolider les chapitres qui t’ont posé problème sur ce sujet (probabilités, fonctions, suites, géométrie dans l’espace) :"
            />
          </div>

          {/* Maillage interne */}
          <div className="print:hidden">
            <ChapterInternalLinks
              title="Ressources utiles pour préparer ton bac blanc de Terminale"
              variant="cards"
              links={[
                {
                  href: "/annales-bac-maths-par-chapitre",
                  label: "Annales du Bac Maths classées par chapitre",
                },
                {
                  href: "/exercices-maths-terminale",
                  label: "Exercices corrigés de maths Terminale",
                },
                {
                  href: "/redaction-bac-maths-terminale",
                  label: "Rédaction attendue au Bac Maths Terminale",
                },
                {
                  href: "/python-bac-maths-terminale",
                  label: "Algorithmes Python au Bac Maths Terminale",
                },
                {
                  href: "/calculatrice-bac-maths-2027",
                  label: "Calculatrice et mode examen au Bac 2027",
                },
                {
                  href: "/planning-revision-bac-maths",
                  label: "Planning gratuit de révision Bac Maths 2027",
                },
              ]}
            />
          </div>

          <div id="faq" className="scroll-mt-24 print:hidden">
            <StaticFaq items={faqItems} />
          </div>

          <div className="print:hidden">
            <OfficialSources
              sources={[
                {
                  href: examDef2026Url,
                  label:
                    "BO spécial n° 4 du 17 septembre 2026 — épreuve terminale de spécialité mathématiques (MENE2622642N) et maîtrise de la langue (MENE2623195N)",
                  description:
                    "Durée 4 heures, 4 exercices indépendants notés de 4 à 8 points, note globale sur 20 dont 2 points pour la maîtrise de la langue à compter de la session 2027.",
                },
                {
                  href: languageGridUrl,
                  label: "Annexe officielle — attendus et observables rédactionnels",
                  description:
                    "Grille des quatre critères de maîtrise de la langue (orthographe, syntaxe, lexique, organisation de la réflexion).",
                },
                {
                  href: program2019Url,
                  label:
                    "BO spécial n° 8 du 25 juillet 2019 — programme de Terminale spécialité mathématiques (MENE1921246A)",
                  description:
                    "Programme en vigueur pour la cohorte 2026-2027 passant le baccalauréat en juin 2027.",
                },
                {
                  href: calendar2027Url,
                  label:
                    "BO spécial n° 2 du 25 août 2026 — calendrier 2027 du baccalauréat (MENE2622686N)",
                  description:
                    "Épreuve écrite de spécialité mathématiques fixée au mercredi 16 ou jeudi 17 juin 2027, de 8 h à 12 h.",
                },
                {
                  href: calculatorCircularUrl,
                  label: "Circulaire n° 2015-178 du 1er octobre 2015 — calculatrices aux examens (MENS1523092C)",
                  description:
                    "La page de garde de chaque sujet précise si la calculatrice (avec mode examen) est autorisée ou interdite.",
                },
              ]}
            />
          </div>

          <p className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950 print:hidden">
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              Ce sujet de bac blanc est une création originale SprintMaths conçue par un professeur
              de mathématiques pour l’entraînement (session 2027). Il ne s’agit pas d’un sujet
              officiel du ministère et son découpage de points (4 + 5 + 4 + 5 + 2 = 20) est un
              barème indicatif « maison » destiné à ton auto-évaluation.
            </span>
          </p>
        </div>
      </section>
    </SeoPageLayout>
  );
}
