import type { Metadata } from "next";
import { Ban, BookOpenCheck, Clock, FileText, PenLine, TriangleAlert } from "lucide-react";
import { ChapterHero, ChapterInternalLinks } from "@/components/marketing/ChapterSeoPage";
import { ResourceTable, ResourceToc } from "@/components/marketing/J41SeoBlocks";
import { OfficialSources, QuickAnswer, StaticFaq } from "@/components/marketing/J42SeoBlocks";
import { PremiereWaitlist } from "@/components/marketing/PremiereWaitlist";
import { PrintButton } from "@/components/marketing/PrintButton";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { MockExamCorrection } from "./MockExamCorrection";
import { mockPart1Questions, mockPart2Exercises } from "./subjectData";

const pagePath = "/sujet-blanc-epreuve-anticipee-maths-premiere-2027";
const title = "Sujet blanc Maths Première 2027 corrigé (épreuve anticipée)";
const description =
  "Sujet blanc complet et original au format 2027 (2 h, sans calculatrice) pour la spécialité maths Première : 12 questions à réponses courtes (6 pts), 3 exercices corrigés (12 pts) et 2 pts de maîtrise de la langue.";

const examDefinition2026Url =
  "https://www.education.gouv.fr/bo/2026/Special4/MENE2622640N";
const calendar2027Url =
  "https://www.education.gouv.fr/bo/2026/Special2/MENE2622686N";
const specialtyProgramUrl =
  "https://www.education.gouv.fr/bo/2026/Hebdo14/MENE2602917A";
const academicLanguageRepereUrl = "https://mathematiques.ac-normandie.fr/EAM2027";
const languageGridUrl =
  "https://www.education.gouv.fr/sites/default/files/document/annexe-attendus-et-observables-redactionnels-520645.pdf";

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
    question: "Ce sujet blanc est-il un sujet officiel du ministère ?",
    answer:
      "Non. Il s’agit d’un sujet blanc original SprintMaths, conçu par un professeur de mathématiques pour s’entraîner au format fixé par la note de service du 11 septembre 2026 (session juin 2027). Il ne prédit pas les thèmes du sujet officiel.",
  },
  {
    question: "Pourquoi la partie 1 ne comporte-t-elle plus de QCM ?",
    answer:
      "La note de service du 11 septembre 2026 (BO spécial n° 4 du 17 septembre 2026) a supprimé le QCM utilisé lors de la session de juin 2026 et l’a remplacé par une liste de questions à réponses courtes notée sur 6 points, sans propositions ni calculatrice.",
  },
  {
    question: "Comment sont pris en compte les 2 points de maîtrise de la langue ?",
    answer:
      "Selon la note de service du 11 septembre 2026, 2 points sur les 20 points de l’épreuve évaluent l’orthographe, la syntaxe, la précision du lexique mathématique et l’organisation du raisonnement (annexe officielle). Ils font partie de la note sur 20 et ne s’ajoutent pas en bonus. La note de service ne précise pas sur quelle partie ils portent ; un repère de l’inspection pédagogique régionale de Normandie (2 décembre 2026) indique qu’ils portent sur la seconde partie, notée sur 14 points dont 2 pour la langue. Ce sujet blanc applique ce repère : 6 points d’automatismes + 12 points de mathématiques + 2 points de langue, comptés une seule fois (barème indicatif SprintMaths).",
  },
  {
    question: "Quels chapitres du programme 2026 de Première spécialité sont mobilisés ici ?",
    answer:
      "La partie 1 balaie les automatismes officiels de Seconde et Première (calcul numérique et algébrique, conversions, proportions, évolutions, fonctions, géométrie, statistiques, probabilités). La partie 2 mobilise probabilités conditionnelles et variable aléatoire (Ex. 1), dérivation, exponentielle, second degré et tangente (Ex. 2), puis suites numériques et Python (Ex. 3).",
  },
];

const structureRows = [
  {
    key: "p1",
    cells: [
      "Partie 1 — Automatismes",
      "6 points (12 × 0,5 pt)",
      "Questions à réponses courtes sans QCM",
      "Calcul numérique et algébrique, conversions, proportions, évolutions, droite, Pythagore, médiane, probabilité conditionnelle",
    ],
  },
  {
    key: "ex1",
    cells: [
      "Partie 2 — Exercice 1",
      "4,25 points",
      "Rédaction complète",
      "Probabilités conditionnelles, probabilités totales, indépendance et variable aléatoire réelle",
    ],
  },
  {
    key: "ex2",
    cells: [
      "Partie 2 — Exercice 2",
      "4,25 points",
      "Rédaction complète",
      "Dérivation, fonction exponentielle, second degré, tableau de variations, tangente et approximation linéaire",
    ],
  },
  {
    key: "ex3",
    cells: [
      "Partie 2 — Exercice 3",
      "3,5 points",
      "Rédaction complète",
      "Suite arithmético-géométrique, suite auxiliaire géométrique, sens de variation et algorithme Python de seuil",
    ],
  },
  {
    key: "langue",
    cells: [
      "Partie 2 — Maîtrise de la langue",
      "2 points (compris dans les 20)",
      "Évaluée une seule fois sur l’ensemble de la copie de la partie 2",
      "Orthographe, syntaxe, lexique, organisation du raisonnement (aucun point de langue dans le barème des questions)",
    ],
  },
] as const;

export default function SujetBlancEpreuveAnticipeeMathsPremiere2027Page() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Épreuve anticipée de maths", path: "/epreuve-anticipee-maths-premiere" },
            { name: "Sujet blanc 2027 corrigé", path: pagePath },
          ]),
          faqJsonLd(faqItems),
        ]}
      />

      <header className="hidden px-4 pt-6 print:block print:border-b print:border-slate-300 print:px-0 print:pt-0 print:pb-2.5">
        <p className="text-sm font-bold uppercase tracking-wide text-black print:text-xs">
          Sujet blanc n° 1 · Première générale spécialité mathématiques · Format 2027
        </p>
        <h1 className="mt-1 text-2xl font-bold text-black print:mt-0.5 print:text-xl">
          Épreuve anticipée de mathématiques — sujet blanc SprintMaths
        </h1>
        <p className="mt-1 text-sm text-black print:mt-0.5 print:text-xs">
          Durée : 2 heures · Calculatrice interdite · 20 points · sprintmaths.com
        </p>
      </header>

      <div className="print:hidden">
      <ChapterHero
        compactOnMobile
        eyebrow="Sujet blanc n° 1 · Première générale spécialité mathématiques · Format 2027"
        title="Sujet blanc corrigé — Épreuve anticipée de Maths 2027"
        description="Un sujet complet et original de 2 heures, sans calculatrice, conforme au nouveau format de juin 2027 : 12 questions à réponses courtes sur les automatismes (6 points) puis 3 exercices indépendants (14 points pour la seconde partie : 12 points de mathématiques et 2 points de maîtrise de la langue), avec corrigé rédigé replié par défaut."
        secondaryDescription="Conçu par un professeur de mathématiques sur le programme 2026 de Première générale spécialité mathématiques (BO n° 14 du 2 avril 2026) et la note de service du 11 septembre 2026."
        ctas={[]}
      />

      <PremiereWaitlist sourcePage={pagePath} />
      </div>

      <div className="print:hidden">
      <ResourceToc
        label="Sommaire du sujet blanc 2027"
        items={[
          { href: "#consignes", label: "Consignes et barème" },
          { href: "#partie-1", label: "Partie 1 : Automatismes (6 pts)" },
          { href: "#exercice-1", label: "Exercice 1 (4,25 pts)" },
          { href: "#exercice-2", label: "Exercice 2 (4,25 pts)" },
          { href: "#exercice-3", label: "Exercice 3 (3,5 pts)" },
          { href: "#corrige", label: "Corrigé détaillé" },
          { href: "#langue", label: "Maîtrise de la langue (2 pts)" },
          { href: "#faq", label: "FAQ" },
        ]}
      />
      </div>

      <section className="px-4 py-14 print:px-0 print:py-3">
        <div className="mx-auto max-w-6xl space-y-16 print:space-y-3">
          <div id="consignes" className="scroll-mt-24 space-y-6 print:space-y-3">
            <div className="print:[&_section]:rounded-xl print:[&_section]:p-3 print:[&_section]:shadow-none print:[&_h2]:mt-1 print:[&_h2]:text-base print:[&_p]:text-xs print:[&_p]:leading-snug print:[&_.mt-4]:mt-1.5 print:[&_.space-y-3]:space-y-1">
              <QuickAnswer
                title="2 heures · Coefficient 2 · Calculatrice interdite · 6 + 12 + 2 = 20 points"
                tone="emerald"
              >
                <p>
                  <strong>Profil :</strong> Première générale — enseignement de spécialité
                  mathématiques (préparation à l’épreuve du{" "}
                  <strong>lundi 21 juin 2027, 8 h – 10 h</strong>).
                </p>
                <p className="text-base print:text-xs">
                  <strong>Consignes d’examen :</strong> traite d’abord la partie 1 (questions à
                  réponses courtes, sans justification demandée), puis rédige intégralement les
                  trois exercices de la partie 2 en phrases complètes. La maîtrise de la langue
                  est prise en compte à hauteur de 2 points sur les 20 points de l’épreuve.
                  Ici, la partie 2 vaut 14 points : 12 points de mathématiques répartis entre
                  les trois exercices, plus 2 points de langue notés une seule fois sur
                  l’ensemble de la copie (barème indicatif SprintMaths).
                </p>
              </QuickAnswer>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 print:grid-cols-3 print:gap-2">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:gap-2 print:rounded-xl print:p-2.5 print:shadow-none">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-blue-800 print:h-4 print:w-4" aria-hidden="true" />
                <div>
                  <p className="font-bold text-slate-950 print:text-xs">Durée : 2 heures</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600 print:mt-0.5 print:text-[11px] print:leading-snug">
                    Repère conseillé SprintMaths : environ 25 min sur la partie 1 et 1 h 35 sur
                    la partie 2 (la note de service ne fixe pas de découpage horaire).
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm print:gap-2 print:rounded-xl print:p-2.5 print:shadow-none">
                <Ban className="mt-0.5 h-5 w-5 shrink-0 text-red-700 print:h-4 print:w-4" aria-hidden="true" />
                <div>
                  <p className="font-bold text-red-950 print:text-xs">Calculatrice interdite</p>
                  <p className="mt-1 text-sm leading-6 text-red-900 print:mt-0.5 print:text-[11px] print:leading-snug">
                    Tous les calculs sont conçus pour être menés mentalement ou posés sur la
                    copie, en valeurs exactes simplifiées.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 shadow-sm print:gap-2 print:rounded-xl print:p-2.5 print:shadow-none">
                <PenLine className="mt-0.5 h-5 w-5 shrink-0 text-blue-800 print:h-4 print:w-4" aria-hidden="true" />
                <div>
                  <p className="font-bold text-blue-950 print:text-xs">2 points de maîtrise de la langue</p>
                  <p className="mt-1 text-sm leading-6 text-blue-900 print:mt-0.5 print:text-[11px] print:leading-snug">
                    Inclus dans les 20 points et notés une seule fois sur la partie 2 :
                    orthographe, syntaxe, vocabulaire mathématique exact et fil conducteur du
                    raisonnement.
                  </p>
                </div>
              </div>
            </div>

            <div className="print:break-inside-avoid print:[&_div]:rounded-xl print:[&_div]:shadow-none print:[&_table]:text-[11px] print:[&_caption]:px-2.5 print:[&_caption]:py-1.5 print:[&_caption]:text-[11px] print:[&_th]:px-2.5 print:[&_th]:py-1.5 print:[&_td]:px-2.5 print:[&_td]:py-1.5 print:[&_td]:leading-snug">
              <ResourceTable
                caption="Structure et barème indicatif du sujet blanc n° 1 (20 points : 6 + 12 + 2)"
                headers={["Partie", "Barème indicatif", "Format attendu", "Notions mobilisées"]}
                rows={[...structureRows]}
              />
            </div>

            <div className="space-y-2 print:hidden">
              <PrintButton label="Imprimer le sujet blanc" />
              <p className="text-sm leading-6 text-slate-600">
                L’impression reprend uniquement le sujet à faire (consignes, partie 1 et
                exercices), sans réponses, que le corrigé soit déplié ou replié à l’écran.
              </p>
            </div>
          </div>

          {/* ÉNONCÉ — PARTIE 1 */}
          <section
            id="partie-1"
            className="scroll-mt-24 rounded-3xl border-2 border-violet-200 bg-white p-5 shadow-sm sm:p-8 print:break-before-page print:rounded-xl print:border print:border-slate-300 print:p-3.5 print:shadow-none"
          >
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-violet-800 print:text-[11px]">
              Énoncé · Première partie · 6 points (12 questions × 0,5 pt)
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl print:mt-1 print:text-lg">
              Partie 1 — Automatismes (questions à réponses courtes)
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-slate-700 print:mt-1 print:max-w-none print:text-xs print:leading-snug">
              Pour chacune des 12 questions ci-dessous, écrire directement la réponse exacte et
              simplifiée sur ta feuille. Aucune justification n’est demandée pour cette première
              partie. Usage de la calculatrice interdit.
            </p>

            <ol className="mt-6 grid gap-4 md:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-2">
              {mockPart1Questions.map((question) => (
                <li
                  key={question.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 print:break-inside-avoid print:rounded-lg print:border-slate-300 print:bg-white print:p-2.5"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-800 print:text-[10px]">
                    Question {question.number} · {question.points}
                  </p>
                  <p className="mt-2 text-base leading-7 text-slate-900 break-words print:mt-1 print:text-xs print:leading-snug">
                    {question.statement}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* ÉNONCÉ — PARTIE 2 */}
          <div className="space-y-8 print:break-before-page print:space-y-3">
            <div className="print:break-after-avoid">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-800 print:text-[11px]">
                Énoncé · Seconde partie · 14 points (12 points d’exercices + 2 points de langue)
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl print:mt-0.5 print:text-lg">
                Partie 2 — Exercices avec rédaction complète
              </h2>
              <p className="mt-3 max-w-4xl leading-7 text-slate-700 print:mt-1 print:max-w-none print:text-xs print:leading-snug">
                Les trois exercices sont indépendants. Toute réponse doit être soigneusement
                justifiée, en phrases complètes, avec les notations et le vocabulaire
                mathématique attendus. Les trois exercices totalisent 12 points de
                mathématiques ; les 2 points de maîtrise de la langue, inclus dans la note
                globale sur 20, sont attribués une seule fois pour l’ensemble de la copie de
                cette partie.
              </p>
            </div>

            {mockPart2Exercises.map((exercise) => (
              <section
                key={exercise.id}
                id={`exercice-${exercise.number}`}
                className={`scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 print:rounded-xl print:border-slate-300 print:p-3.5 print:shadow-none ${
                  exercise.number > 1 ? "print:break-before-page" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-800 print:text-[11px]">
                    Exercice {exercise.number} · {exercise.points}
                  </p>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900 print:px-2 print:py-0.5 print:text-[10px]">
                    Sans calculatrice
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-bold text-slate-950 sm:text-2xl print:mt-1 print:text-base">
                  {exercise.title}
                </h3>

                <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-4 leading-7 text-slate-800 sm:p-5 print:mt-2 print:space-y-1.5 print:rounded-lg print:p-2.5 print:text-xs print:leading-snug">
                  {exercise.context.map((paragraph) => (
                    <p key={paragraph} className="break-words">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <ol className="mt-6 space-y-5 print:mt-2.5 print:space-y-2">
                  {exercise.questions.map((question) => (
                    <li
                      key={question.id}
                      className="rounded-2xl border border-slate-200 p-4 sm:p-5 print:break-inside-avoid print:rounded-lg print:border-slate-300 print:p-2.5"
                    >
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-600 print:text-[10px]">
                        {question.label} ({question.points})
                      </p>
                      <p className="mt-2 leading-7 text-slate-900 break-words print:mt-1 print:text-xs print:leading-snug">
                        {question.statement}
                      </p>
                      {question.codeBlock ? (
                        <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-6 text-slate-100 sm:text-sm print:mt-2 print:overflow-visible print:whitespace-pre-wrap print:rounded-lg print:border print:border-slate-500 print:bg-white print:p-2.5 print:text-[11px] print:leading-snug print:text-black print:break-inside-avoid">
                          <code>{question.codeBlock}</code>
                        </pre>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>

          {/* CORRIGÉ REPLIÉ PAR DÉFAUT */}
          <section id="corrige" className="scroll-mt-24 print:hidden">
            <BookOpenCheck className="h-8 w-8 text-blue-800" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-bold text-slate-950 sm:text-3xl">
              Corrigé détaillé et erreurs fréquentes
            </h2>
            <p className="mt-3 max-w-4xl leading-7 text-slate-700">
              Une fois tes 2 heures terminées (ou exercice par exercice), déplie les corrections
              ci-dessous pour comparer ta copie avec une rédaction complète de niveau examen.
              Les points indiqués pour chaque question sont des points de mathématiques : les
              2 points de langue s’ajoutent une seule fois, sans être retirés des questions.
            </p>
            <div className="mt-7">
              <MockExamCorrection />
            </div>
          </section>

          {/* GRILLE MAÎTRISE DE LA LANGUE */}
          <section
            id="langue"
            className="scroll-mt-24 rounded-3xl border border-blue-200 bg-blue-50 p-5 sm:p-8 print:hidden"
          >
            <FileText className="h-8 w-8 text-blue-800" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-bold text-slate-950 sm:text-3xl">
              Auto-évaluer ses 2 points de maîtrise de la langue
            </h2>
            <p className="mt-3 max-w-4xl leading-7 text-slate-700">
              L’annexe officielle de la note de service du 11 septembre 2026 évalue la qualité
              rédactionnelle selon quatre critères précis. Relis ta copie de la partie 2 en
              vérifiant chaque point :
            </p>
            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {[
                [
                  "1. Orthographe",
                  "Accords sujet-verbe, accords dans le groupe nominal, homophones (a/à, et/est, ou/où) et orthographe des termes mathématiques.",
                ],
                [
                  "2. Syntaxe et construction des phrases",
                  "Phrases complètes et ponctuées, connecteurs logiques justes (« donc », « car », « or », « ainsi ») au lieu d’une simple suite de flèches.",
                ],
                [
                  "3. Lexique mathématique",
                  "Vocabulaire exact : « partition de l’univers », « formule des probabilités totales », « dérivable sur », « coefficient directeur », « strictement croissante ».",
                ],
                [
                  "4. Organisation du raisonnement",
                  "Fil conducteur clair : hypothèses posées, théorème cité, calcul détaillé, puis phrase de conclusion répondant précisément à la question.",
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
            <div className="mt-6 space-y-3 rounded-xl border border-blue-100 bg-white p-4 text-sm leading-6 text-slate-800 sm:text-base sm:leading-7">
              <p>
                <strong>Cadre officiel :</strong> la note de service prévoit 2 points sur 20 pour
                la maîtrise de la langue, compris dans la note sur 20. Elle ne dit pas sur quelle
                partie ils portent ; le repère de l’inspection pédagogique régionale de Normandie
                (2 décembre 2026) indique la seconde partie, « notée sur 14 points dont 2 pour la
                maîtrise de la langue ».
              </p>
              <p>
                <strong>Barème indicatif SprintMaths :</strong> 6 points d’automatismes + 12
                points de mathématiques (4,25 + 4,25 + 3,5 pour les trois exercices) + 2 points
                de langue = 20 points. Les points affichés pour chaque question ne contiennent
                aucun point de langue ; les 2 points se jugent une seule fois, en relisant toute
                ta copie de la partie 2 avec les quatre critères ci-dessus. Une erreur de fond
                coûte des points de mathématiques ; une faute de forme coûte des points de
                langue, jamais les deux. Aucun point de langue en partie 1.
              </p>
              <p>
                Exemple : 5 sur 6 en partie 1, 9 sur 12 en mathématiques de la partie 2 et 1,25
                sur 2 en langue donnent 5 + 9 + 1,25 = 15,25 sur 20. Les répartitions par question
                et par niveau sont des choix d’entraînement, pas un barème ministériel.
              </p>
            </div>
          </section>

          <div className="print:hidden">
          <ChapterInternalLinks
            title="Poursuivre la préparation de l’épreuve anticipée 2027"
            variant="cards"
            links={[
              {
                href: "/automatismes-maths-premiere",
                label: "50 automatismes à réponses courtes (format 2027)",
              },
              {
                href: "/epreuve-anticipee-maths-premiere",
                label: "Tout comprendre sur le format 2027",
              },
              {
                href: "/maitrise-langue-epreuve-anticipee-maths-premiere",
                label: "Sécuriser les 2 points de maîtrise de la langue",
              },
              {
                href: "/exercices-epreuve-anticipee-maths-premiere",
                label: "10 exercices corrigés (partie 2)",
              },
              {
                href: "/formules-maths-premiere-specialite",
                label: "60 formules de Première spécialité",
              },
              {
                href: "/sujet-epreuve-anticipee-maths-2026-corrige",
                label: "Sujet officiel de juin 2026 corrigé (ancien format QCM)",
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
                href: examDefinition2026Url,
                label:
                  "BO spécial n° 4 du 17 septembre 2026 — définition de l’épreuve anticipée (MENE2622640N)",
                description:
                  "Note de service du 11 septembre 2026 : 2 h, coefficient 2, sans calculatrice, 6 points de questions à réponses courtes, 14 points pour la seconde partie, 2 points sur 20 pour la maîtrise de la langue (la note ne précise pas leur ventilation).",
              },
              {
                href: academicLanguageRepereUrl,
                label: "Académie de Normandie (IA-IPR) — repères sur l’épreuve anticipée 2027",
                description:
                  "Repère académique du 2 décembre 2026 : réponses courtes sans justification en première partie, maîtrise de la langue évaluée sur la seconde partie (14 points dont 2). Ce n’est pas un texte du BO.",
              },
              {
                href: languageGridUrl,
                label: "Annexe officielle — attendus et observables rédactionnels",
                description:
                  "Grille des 4 critères de maîtrise de la langue et des 4 niveaux d’appréciation.",
              },
              {
                href: calendar2027Url,
                label:
                  "BO spécial n° 2 du 25 août 2026 — calendrier 2027 des examens (MENE2622686N)",
                description:
                  "Épreuve anticipée de mathématiques fixée au lundi 21 juin 2027, de 8 h à 10 h.",
              },
              {
                href: specialtyProgramUrl,
                label:
                  "BO n° 14 du 2 avril 2026 — programme de Première spécialité mathématiques (MENE2602917A)",
                description:
                  "Programme applicable à la rentrée 2026-2027 (automatismes, algèbre, analyse, géométrie, probabilités et variables aléatoires).",
              },
            ]}
          />
          </div>

          <p className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950 print:break-inside-avoid print:gap-2 print:rounded-lg print:border print:border-slate-300 print:bg-white print:p-2.5 print:text-[11px] print:leading-snug print:text-slate-800">
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 print:h-4 print:w-4" aria-hidden="true" />
            Ce sujet blanc est une création originale SprintMaths conçue par un professeur de
            mathématiques pour l’entraînement au format 2027. Le découpage des points par
            question (6 + 12 + 2 = 20, dont 2 points de langue comptés une seule fois sur la
            partie 2) est un barème indicatif d’auto-évaluation et ne constitue pas un barème
            ministériel ; seul le cadre de la note de service (6 points, 14 points, 2 points de
            langue sur 20) est officiel.
          </p>
        </div>
      </section>
    </SeoPageLayout>
  );
}
