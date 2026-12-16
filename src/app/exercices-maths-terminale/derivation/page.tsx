import { TerminaleOffer } from "@/components/marketing/TerminaleOffer";
import { StageTeaser } from "@/components/StageTeaser";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  LockKeyhole,
  PlayCircle,
  Target,
} from "lucide-react";
import {
  ChapterHero,
  ChapterInternalLinks,
} from "@/components/marketing/ChapterSeoPage";
import { ChapterExerciseReveal } from "@/components/marketing/ChapterExerciseReveal";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrackedLink } from "@/components/tracking/TrackedLink";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";

const pagePath = "/exercices-maths-terminale/derivation";

const title = "Exercices Dérivation Terminale corrigés et guidés";
const description =
  "Travaille la dérivation en Terminale avec des exercices corrigés et guidés : calcul de dérivée, signe de la dérivée, tableau de variation, convexité et dérivée seconde.";

export const metadata: Metadata = {
  title: {
    absolute: title,
  },
  description,
  alternates: {
    canonical: absoluteUrl(pagePath),
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title,
    description,
    url: absoluteUrl(pagePath),
    siteName: SITE_NAME,
    locale: "fr_FR",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const chapterEventParams = {
  chapter: "derivation-convexite",
  level: "terminale",
  source_page: pagePath,
};

const faqItems: FaqItem[] = [
  {
    question: "Quels exercices de dérivation faut-il savoir faire ?",
    answer:
      "En Terminale, il faut savoir calculer une dérivée, résoudre f'(x)=0, étudier le signe de f'(x), construire un tableau de variation, puis utiliser la dérivée seconde pour la convexité.",
  },
  {
    question: "Comment étudier le signe d’une dérivée ?",
    answer:
      "On factorise la dérivée quand c'est possible, on repère les valeurs qui l'annulent, puis on construit un tableau de signes avant de conclure sur les variations de la fonction.",
  },
  {
    question: "Comment construire un tableau de variation ?",
    answer:
      "On place les valeurs importantes de x, on ajoute le signe de la dérivée sur chaque intervalle, puis on traduit ce signe par des flèches de croissance ou de décroissance pour la fonction.",
  },
  {
    question: "À quoi sert la dérivée seconde ?",
    answer:
      "La dérivée seconde sert à étudier la convexité : si f'' est positive, la fonction est convexe ; si f'' est négative, elle est concave sur l'intervalle étudié.",
  },
  {
    question: "Comment étudier la convexité ?",
    answer:
      "On calcule f''(x), on étudie son signe, puis on repère les changements de signe. Un point d'inflexion apparaît lorsque la convexité change réellement.",
  },
  {
    question: "Ces exercices sont-ils des annales officielles ?",
    answer:
      "SprintMaths propose des exercices d’entraînement et des exercices type bac guidés, sans revendiquer qu’il s’agit d’annales officielles.",
  },
];

type Exercise = {
  id: string;
  heading: string;
  label: string;
  statement: ReactNode;
  tasks: string[];
  guidedStep: string;
  method: string;
  correction: string[];
  pitfall: string;
  revealDetail: string;
  table?: ReactNode;
};

const visibleExercises: Exercise[] = [
  {
    id: "exercice-1",
    heading: "Exercice 1 : calculer une dérivée simple",
    label: "Calcul de dérivée",
    statement: (
      <>
        On considère la fonction f définie sur R par f(x) = x² - 4x + 1.
      </>
    ),
    tasks: ["Calculer f'(x).", "Résoudre f'(x)=0."],
    guidedStep:
      "On dérive terme par terme : la dérivée de x² est 2x, celle de -4x est -4 et celle de 1 est 0.",
    method:
      "Pour un polynôme simple, applique les règles usuelles puis résous l'équation linéaire obtenue.",
    correction: ["f'(x)=2x-4.", "f'(x)=0 pour x=2."],
    pitfall:
      "Ne garde pas la constante dans la dérivée : la dérivée de 1 vaut 0, pas 1.",
    revealDetail:
      "Le réflexe SprintMaths : avant de chercher les variations, vérifie que le calcul de f'(x) est parfaitement simplifié. Toute la suite dépend de cette ligne.",
  },
  {
    id: "exercice-2",
    heading: "Exercice 2 : étudier le signe d’une dérivée",
    label: "Signe de f'(x)",
    statement: (
      <>
        On reprend la fonction f définie par f(x) = x² - 4x + 1.
      </>
    ),
    tasks: [
      "Étudier le signe de f'(x).",
      "En déduire les variations de f.",
    ],
    guidedStep:
      "On part de f'(x)=2x-4. Pour connaître son signe, on résout d'abord 2x-4=0, puis on regarde le signe de 2x-4 de chaque côté de 2.",
    method:
      "Une dérivée négative donne une fonction décroissante ; une dérivée positive donne une fonction croissante.",
    correction: [
      "f'(x)=2x-4.",
      "f'(x) est négative si x<2, positive si x>2.",
      "Donc f décroît sur ]-∞,2] et croît sur [2,+∞[.",
    ],
    pitfall:
      "Ne confonds pas le signe de f'(x) avec le signe de f(x) : ce sont les variations qui se lisent sur f'.",
    revealDetail:
      "Le bon automatisme : écris toujours la phrase de conclusion. Au bac, le tableau ou le signe seul ne suffit pas si la question demande les variations.",
  },
  {
    id: "exercice-3",
    heading: "Exercice 3 : construire un tableau de variation",
    label: "Tableau de variation",
    statement: (
      <>
        On considère la fonction f définie sur R par f(x)=x³-3x.
      </>
    ),
    tasks: [
      "Calculer f'(x).",
      "Étudier son signe.",
      "Construire le tableau de variation.",
    ],
    guidedStep:
      "Après le calcul de la dérivée, factorise 3x²-3 sous la forme 3(x-1)(x+1). Les deux valeurs critiques sont donc -1 et 1.",
    method:
      "On place -1 et 1 sur la ligne des x, on renseigne le signe de f'(x), puis on ajoute les valeurs f(-1) et f(1) dans la ligne de f.",
    correction: [
      "f'(x)=3x²-3=3(x-1)(x+1).",
      "Le signe est positif sur ]-∞,-1], négatif sur [-1,1], puis positif sur [1,+∞[.",
      "Donc f croît, décroît, puis croît.",
      "Attention aux valeurs : f(-1)=2 et f(1)=-2.",
    ],
    pitfall:
      "Ne place pas seulement -1 et 1 : il faut aussi calculer f(-1) et f(1) pour compléter le tableau.",
    revealDetail:
      "Pour sécuriser le tableau, lis-le comme une histoire : f monte jusqu'à 2, descend jusqu'à -2, puis remonte. Si les valeurs ne suivent pas les flèches, il y a une erreur.",
    table: (
      <div className="mt-4 w-full max-w-full overflow-x-auto">
        <table className="min-w-[520px] border-collapse text-sm">
          <tbody>
            <tr>
              <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left text-slate-950">
                x
              </th>
              <td className="border border-slate-200 px-3 py-2">]-∞,-1[</td>
              <td className="border border-slate-200 px-3 py-2">-1</td>
              <td className="border border-slate-200 px-3 py-2">]-1,1[</td>
              <td className="border border-slate-200 px-3 py-2">1</td>
              <td className="border border-slate-200 px-3 py-2">]1,+∞[</td>
            </tr>
            <tr>
              <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left text-slate-950">
                signe de f&apos;(x)
              </th>
              <td className="border border-slate-200 px-3 py-2 text-emerald-700">+</td>
              <td className="border border-slate-200 px-3 py-2 text-slate-700">0</td>
              <td className="border border-slate-200 px-3 py-2 text-red-700">-</td>
              <td className="border border-slate-200 px-3 py-2 text-slate-700">0</td>
              <td className="border border-slate-200 px-3 py-2 text-emerald-700">+</td>
            </tr>
            <tr>
              <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left text-slate-950">
                variations de f
              </th>
              <td className="border border-slate-200 px-3 py-2">↗</td>
              <td className="border border-slate-200 px-3 py-2 font-semibold">2</td>
              <td className="border border-slate-200 px-3 py-2">↘</td>
              <td className="border border-slate-200 px-3 py-2 font-semibold">-2</td>
              <td className="border border-slate-200 px-3 py-2">↗</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-sm text-slate-600">
          Entre -1 et 1, la ligne de f est décroissante : f passe de 2 à -2.
        </p>
      </div>
    ),
  },
  {
    id: "exercice-quotient",
    heading: "Exercice 4 : dériver un quotient",
    label: "Dérivée d’un quotient",
    statement: (
      <>
        On considère la fonction f définie par f(x) = (2x-1)/(x+3).
      </>
    ),
    tasks: [
      "Déterminer l'ensemble de définition de f.",
      "Calculer f'(x) à l'aide de la formule du quotient.",
      "En déduire les variations de f.",
    ],
    guidedStep:
      "On pose u(x)=2x-1 et v(x)=x+3, avec u'(x)=2 et v'(x)=1. La formule du quotient donne (u/v)'=(u'v-uv')/v².",
    method:
      "f est définie tant que le dénominateur n'est pas nul : il faut exclure la valeur qui annule v(x) avant de calculer la dérivée.",
    correction: [
      "Domaine : x+3≠0, donc f est définie sur ]-∞;-3[ ∪ ]-3;+∞[.",
      "u'v-uv' = 2(x+3) - (2x-1)×1 = 2x+6-2x+1 = 7.",
      "f'(x) = 7/(x+3)², qui est strictement positive pour tout x du domaine.",
      "f est donc strictement croissante sur ]-∞;-3[ et strictement croissante sur ]-3;+∞[.",
    ],
    pitfall:
      "Attention au signe devant uv' : c'est -uv' et non +uv'. Ici -uv' = -(2x-1)×1 = -2x+1 ; c'est ce signe négatif qui fait disparaître le terme en x. Ne conclus jamais « croissante sur R » : x=-3 est exclu du domaine, donc les deux intervalles restent distincts.",
    revealDetail:
      "Le réflexe SprintMaths : pour un quotient, identifie toujours u et v avant de dériver, exclus la valeur qui annule v, puis vérifie que le signe de f' ne dépend que du numérateur une fois v² au dénominateur.",
  },
];

const lockedExercises = [
  {
    id: "exercice-4",
    heading: "Exercice 5 : utiliser la dérivée seconde",
    label: "Aperçu verrouillé",
    text: "Calculer f''(x), étudier son signe et relier le résultat à la convexité de la courbe.",
  },
  {
    id: "exercice-5",
    heading: "Exercice 6 : convexité et point d’inflexion",
    label: "Aperçu verrouillé",
    text: "Repérer un changement de signe de f''(x), puis justifier proprement l'existence d'un point d'inflexion.",
  },
];

const internalLinks = [
  {
    href: "/programme-maths-terminale/derivation-convexite",
    label: "Chapitre dérivation et convexité Terminale",
  },
  {
    href: "/methodes-maths-terminale/tableau-variation",
    label: "Méthode tableau de variation",
  },
  {
    href: "/exercices-type-bac-maths-terminale",
    label: "Exercices type bac Terminale",
  },
  { href: "/programme-maths-terminale/limites", label: "Chapitre limites Terminale" },
  { href: "/programme-maths-terminale/suites", label: "Chapitre suites Terminale" },
  { href: "/bac-maths-2027", label: "Bac Maths 2027" },
  { href: "/planning-revision-bac-maths", label: "Planning révision Bac Maths" },
  { href: "/diagnostic", label: "Diagnostic gratuit" },
];

function ExerciseSection({ exercise }: { exercise: Exercise }) {
  return (
    <section id={exercise.id} className="scroll-mt-24">
      <h2 className="text-3xl font-bold text-slate-950">{exercise.heading}</h2>
      <article className="mt-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase text-blue-800">
              <ClipboardList className="h-4 w-4" />
              {exercise.label}
            </p>
            <h3 className="mt-4 text-xl font-bold text-slate-950">Énoncé</h3>
            <p className="mt-2 leading-7 text-slate-700">{exercise.statement}</p>
          </div>
          <TrackedLink
            href="/exercices-type-bac-maths-terminale"
            eventName="click_exercise_chapter_typebac"
            eventParams={{
              ...chapterEventParams,
              cta_location: `${exercise.id}_top_cta`,
            }}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-blue-900 px-4 py-2 text-center text-sm font-bold text-blue-900 hover:bg-blue-50 sm:w-auto"
          >
            Essayer les exercices type bac guidés
            <ArrowRight className="h-4 w-4" />
          </TrackedLink>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-5">
          <h3 className="font-bold text-slate-950">Questions</h3>
          <ul className="mt-3 space-y-2 text-slate-700">
            {exercise.tasks.map((task) => (
              <li key={task} className="flex gap-2">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 grid min-w-0 gap-5 border-t border-slate-200 pt-5 lg:grid-cols-2">
          <div>
            <h3 className="font-bold text-slate-950">Étape guidée</h3>
            <p className="mt-2 leading-7 text-slate-700">{exercise.guidedStep}</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-950">Méthode</h3>
            <p className="mt-2 leading-7 text-slate-700">{exercise.method}</p>
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-950">Correction courte</h3>
            <ul className="mt-2 space-y-2 leading-7 text-slate-700">
              {exercise.correction.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
            {exercise.table}
          </div>
          <div>
            <h3 className="font-bold text-slate-950">Piège fréquent</h3>
            <p className="mt-2 leading-7 text-slate-700">{exercise.pitfall}</p>
          </div>
        </div>

        <ChapterExerciseReveal
          chapter="derivation-convexite"
          exerciseId={exercise.id}
          detail={exercise.revealDetail}
          sourcePage={pagePath}
        />
      </article>
    </section>
  );
}

const typeBacExerciseId = "exercice-type-bac-exponentielle";
const typeBacInterval = "[0\u00a0;\u00a04]";

function ExpPower({ exponent }: { exponent: string }) {
  return (
    <span className="whitespace-nowrap">
      e<sup>{exponent}</sup>
    </span>
  );
}

type TypeBacLine = { key: string; content: ReactNode };

const typeBacQuestions: TypeBacLine[] = [
  {
    key: "question-derivee",
    content: (
      <>
        Montrer que, pour tout x de {typeBacInterval}, f′(x) = (2 − x²)<ExpPower exponent="−x" />.
      </>
    ),
  },
  {
    key: "question-signe",
    content: <>Étudier le signe de f′(x) sur {typeBacInterval}.</>,
  },
  {
    key: "question-variations",
    content: (
      <>
        Dresser le tableau de variations de f sur {typeBacInterval}, avec les valeurs exactes de f(0), de f(4) et du maximum de f.
      </>
    ),
  },
  {
    key: "question-tangente",
    content: <>Déterminer une équation de la tangente T à la courbe C au point d’abscisse 0.</>,
  },
];

const typeBacCorrection: {
  key: string;
  title: string;
  lines: TypeBacLine[];
  showTable?: boolean;
}[] = [
  {
    key: "correction-derivee",
    title: "Question 1 — dériver un produit",
    lines: [
      {
        key: "produit",
        content: (
          <>
            f est de la forme u × v avec u(x) = x² + 2x et v(x) = <ExpPower exponent="−x" />.
          </>
        ),
      },
      {
        key: "derivees",
        content: (
          <>
            u′(x) = 2x + 2. Pour v, on utilise (<ExpPower exponent="ax + b" />)′ = a × <ExpPower exponent="ax + b" /> avec a = −1 : v′(x) = −<ExpPower exponent="−x" />.
          </>
        ),
      },
      {
        key: "formule",
        content: (
          <>
            f′(x) = u′(x)v(x) + u(x)v′(x) = (2x + 2)<ExpPower exponent="−x" /> − (x² + 2x)<ExpPower exponent="−x" />.
          </>
        ),
      },
      {
        key: "factorisation",
        content: (
          <>
            On factorise par <ExpPower exponent="−x" /> : f′(x) = <ExpPower exponent="−x" />[(2x + 2) − (x² + 2x)] = <ExpPower exponent="−x" />(2x + 2 − x² − 2x), donc f′(x) = (2 − x²)<ExpPower exponent="−x" />.
          </>
        ),
      },
    ],
  },
  {
    key: "correction-signe",
    title: "Question 2 — signe de la dérivée",
    lines: [
      {
        key: "exponentielle-positive",
        content: (
          <>
            Pour tout réel x, <ExpPower exponent="−x" />
            {" > 0 : f′(x) a donc le même signe que 2 − x²."}
          </>
        ),
      },
      {
        key: "factorisation-signe",
        content: (
          <>
            {"2 − x² = (√2 − x)(√2 + x). Sur [0\u00a0;\u00a04], √2 + x > 0 : f′(x) a donc le signe de √2 − x."}
          </>
        ),
      },
      {
        key: "conclusion-signe",
        content: (
          <>{"f′(x) > 0 sur [0\u00a0;\u00a0√2[, f′(√2) = 0 et f′(x) < 0 sur ]√2\u00a0;\u00a04]."}</>
        ),
      },
      {
        key: "racine-exclue",
        content: (
          <>
            La valeur −√2 annule aussi 2 − x², mais elle n’appartient pas à {typeBacInterval} : on ne la place pas dans le tableau.
          </>
        ),
      },
    ],
  },
  {
    key: "correction-variations",
    title: "Question 3 — tableau de variations",
    showTable: true,
    lines: [
      {
        key: "sens-variation",
        content: (
          <>
            {"f est strictement croissante sur [0\u00a0;\u00a0√2] et strictement décroissante sur [√2\u00a0;\u00a04]."}
          </>
        ),
      },
      {
        key: "valeurs-bornes",
        content: (
          <>
            f(0) = 0 et f(4) = (16 + 8)<ExpPower exponent="−4" /> = 24<ExpPower exponent="−4" /> ≈ 0,44.
          </>
        ),
      },
      {
        key: "valeur-maximum",
        content: (
          <>
            f(√2) = ((√2)² + 2√2)<ExpPower exponent="−√2" /> = (2 + 2√2)<ExpPower exponent="−√2" /> ≈ 1,17.
          </>
        ),
      },
      {
        key: "maximum",
        content: (
          <>
            Sur {typeBacInterval}, f admet donc un maximum égal à (2 + 2√2)<ExpPower exponent="−√2" />, atteint en x = √2.
          </>
        ),
      },
    ],
  },
  {
    key: "correction-tangente",
    title: "Question 4 — équation de la tangente",
    lines: [
      {
        key: "formule-tangente",
        content: (
          <>
            La tangente au point d’abscisse a a pour équation y = f′(a)(x − a) + f(a).
          </>
        ),
      },
      {
        key: "valeurs-en-zero",
        content: (
          <>
            Ici f(0) = (0² + 2 × 0)<ExpPower exponent="0" /> = 0 et f′(0) = (2 − 0²)<ExpPower exponent="0" /> = 2.
          </>
        ),
      },
      {
        key: "equation-tangente",
        content: <>Donc T : y = 2(x − 0) + 0, c’est-à-dire y = 2x.</>,
      },
    ],
  },
];

function TypeBacVariationTable() {
  const headerCell = "border border-slate-200 bg-slate-50 px-1 py-2 font-bold text-slate-950 sm:px-3";
  const cell = "border border-slate-200 px-1 py-2 sm:px-3";

  return (
    <div
      role="region"
      aria-label={`Tableau de variations de f sur ${typeBacInterval}`}
      tabIndex={0}
      className="relative mt-4 w-full max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-800"
    >
      <table className="w-full border-collapse text-center text-[13px] sm:text-base">
        <caption className="caption-top px-3 py-2 text-left text-sm leading-6 text-slate-700">
          Tableau de variations de f sur {typeBacInterval}.
        </caption>
        <thead>
          <tr>
            <th scope="col" className={headerCell}>
              x
            </th>
            <th scope="col" className={headerCell}>
              0
            </th>
            <th scope="col" className={headerCell}>
              <span className="sr-only">entre 0 et √2</span>
            </th>
            <th scope="col" className={headerCell}>
              √2
            </th>
            <th scope="col" className={headerCell}>
              <span className="sr-only">entre √2 et 4</span>
            </th>
            <th scope="col" className={headerCell}>
              4
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className={headerCell}>
              Signe de <span className="whitespace-nowrap">f′(x)</span>
            </th>
            <td className={cell} />
            <td className={`${cell} font-semibold text-emerald-700`}>
              <span aria-hidden="true">+</span>
              <span className="sr-only">positif</span>
            </td>
            <td className={`${cell} text-slate-700`}>0</td>
            <td className={`${cell} font-semibold text-red-700`}>
              <span aria-hidden="true">−</span>
              <span className="sr-only">négatif</span>
            </td>
            <td className={cell} />
          </tr>
          <tr>
            <th scope="row" className={headerCell}>
              Variations de f
            </th>
            <td className={`${cell} font-semibold text-slate-950`}>0</td>
            <td className={cell}>
              <ArrowUpRight aria-hidden="true" className="mx-auto h-5 w-5 text-slate-950" />
              <span className="sr-only">strictement croissante</span>
            </td>
            <td className={`${cell} whitespace-nowrap font-semibold text-slate-950`}>
              (2 + 2√2)<ExpPower exponent="−√2" />
            </td>
            <td className={cell}>
              <ArrowDownRight aria-hidden="true" className="mx-auto h-5 w-5 text-slate-950" />
              <span className="sr-only">strictement décroissante</span>
            </td>
            <td className={`${cell} whitespace-nowrap font-semibold text-slate-950`}>
              24<ExpPower exponent="−4" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function TypeBacExponentialProblem() {
  return (
    <section id={typeBacExerciseId} className="scroll-mt-24">
      <h2 className="text-3xl font-bold text-slate-950">
        Exercice type bac de dérivation : exponentielle, variations et tangente
      </h2>
      <p className="mt-4 max-w-3xl leading-7 text-slate-700">
        Ce problème original réunit dans un seul énoncé de type bac les réflexes des exercices précédents : dériver un produit avec l’exponentielle, étudier un signe, dresser un tableau de variations puis écrire une tangente. Ce n’est pas une annale officielle. Cherche chaque question avant de lire la correction détaillée.
      </p>

      <article className="mt-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase text-blue-800">
          <ClipboardList className="h-4 w-4" />
          Problème complet
        </p>
        <h3 className="mt-4 text-xl font-bold text-slate-950">Énoncé</h3>
        <p className="mt-2 leading-7 text-slate-700">
          On considère la fonction f définie sur l’intervalle {typeBacInterval} par{" "}
          <span className="whitespace-nowrap font-semibold text-slate-950">
            f(x) = (x² + 2x)<ExpPower exponent="−x" />
          </span>
          . On note C sa courbe représentative dans un repère.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 leading-7 text-slate-700">
          {typeBacQuestions.map((question) => (
            <li key={question.key}>{question.content}</li>
          ))}
        </ol>
      </article>

      <h3 className="mt-8 text-2xl font-bold text-slate-950">Correction détaillée</h3>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {typeBacCorrection.map((part) => (
          <article
            key={part.key}
            className="min-w-0 rounded-lg border border-emerald-200 bg-emerald-50 p-5 shadow-sm"
          >
            <h4 className="text-lg font-bold text-slate-950">{part.title}</h4>
            <div className="mt-3 space-y-3 break-words leading-7 text-slate-800">
              {part.lines.map((line) => (
                <p key={line.key}>{line.content}</p>
              ))}
            </div>
            {part.showTable ? <TypeBacVariationTable /> : null}
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="border-l-4 border-amber-500 pl-4">
          <p className="font-bold text-slate-950">Piège du moins</p>
          <p className="mt-1 leading-7 text-slate-700">
            Le signe − de v′(x) porte sur toute la parenthèse : −(x² + 2x) = −x² − 2x. Écrire −x² + 2x donne (−x² + 4x + 2)<ExpPower exponent="−x" />, et dériver <ExpPower exponent="−x" /> en <ExpPower exponent="−x" /> donne (x² + 4x + 2)<ExpPower exponent="−x" />. Ces deux expressions restent positives sur {typeBacInterval} : on conclurait à tort que f est croissante, alors que f(4) ≈ 0,44 est inférieur à f(√2) ≈ 1,17.
          </p>
        </div>
        <div className="border-l-4 border-blue-800 pl-4">
          <p className="font-bold text-slate-950">Réflexe de vérification</p>
          <p className="mt-1 leading-7 text-slate-700">
            Relis le tableau comme une histoire : f part de 0, monte jusqu’à environ 1,17 en x = √2 ≈ 1,41, puis redescend vers environ 0,44 en x = 4. Les arrondis servent à contrôler les flèches ; dans la copie, garde les valeurs exactes.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function ExercicesDerivationTerminalePage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          faqJsonLd(faqItems),
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Exercices maths Terminale", path: "/exercices-maths-terminale" },
            { name: "Dérivation", path: pagePath },
          ]),
        ]}
      />

      <ChapterHero
        compactOnMobile
        eyebrow="Dérivation Terminale — exercices corrigés et guidés"
        title="Exercices sur la dérivation en Terminale"
        description={
          <>
            Travaille le calcul de dérivée, le signe de la dérivée, le tableau de
            variation, la dérivée seconde et la convexité avec des exercices
            corrigés avant de passer à un exercice type bac dérivation Terminale.
          </>
        }
        secondaryDescription={
          <>
            Les corrections sont courtes pour t&apos;aider à comprendre la méthode sans
            transformer l&apos;entraînement en lecture passive.
          </>
        }
        ctas={[
          {
            href: "/exercices-type-bac-maths-terminale",
            label: "Essayer les exercices type bac guidés",
            eventName: "click_exercise_chapter_typebac",
            eventParams: {
              ...chapterEventParams,
              cta_location: "derivation_exercises_hero_typebac",
            },
            icon: <PlayCircle className="h-5 w-5" />,
          },
          {
            href: "/methodes-maths-terminale/tableau-variation",
            label: "Voir la méthode tableau de variation",
            eventName: "click_exercise_chapter_method",
            eventParams: {
              ...chapterEventParams,
              cta_location: "derivation_exercises_hero_method",
            },
            icon: <BookOpenCheck className="h-5 w-5" />,
            variant: "secondary",
          },
        ]}
      />

      <TerminaleOffer
        sourcePage={pagePath}
        ctaLocation="derivation_offre_haut"
        context="Après les dérivées, entraîne-toi à exploiter un tableau de variations en situation de bac."
      />

      <section className="border-y border-slate-200 bg-slate-950 px-4 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm font-semibold sm:flex-row sm:items-center sm:justify-between">
          <span>Besoin du cours avant les exercices ?</span>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/programme-maths-terminale/derivation-convexite"
              className="inline-flex items-center gap-2 text-blue-100 hover:text-white"
            >
              Revoir dérivation et convexité
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/programme-maths-terminale/limites"
              className="inline-flex items-center gap-2 text-emerald-100 hover:text-white"
            >
              Relier avec les limites
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="px-4 py-14">
        <div className="mx-auto max-w-6xl space-y-14">
          <section>
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1fr] lg:items-start">
              <div>
                <BookOpenCheck className="h-7 w-7 text-blue-800" />
                <h2 className="mt-4 text-3xl font-bold text-slate-950">
                  Exercices guidés sur la dérivation
                </h2>
              </div>
              <div className="space-y-4 text-lg leading-8 text-slate-700">
                <p>
                  Un exercice de dérivation Terminale devient plus clair quand tu
                  sépares les réflexes : calculer f&apos;, résoudre f&apos;(x)=0,
                  étudier le signe de la dérivée, puis traduire le résultat en
                  variations ou en convexité.
                </p>
                <p>
                  Cette page réunit des exercices dérivation Terminale corrigés :
                  calcul de dérivée simple, signe de la dérivée, tableau de
                  variation, puis aperçu sur dérivée seconde et convexité.
                </p>
                <p>
                  Les exemples ci-dessous ne sont pas des annales officielles. Ils
                  servent d&apos;entraînement corrigé avant de passer aux exercices type
                  bac guidés dans SprintMaths.
                </p>
              </div>
            </div>
          </section>

          {visibleExercises.map((exercise) => (
            <ExerciseSection key={exercise.id} exercise={exercise} />
          ))}

          <TypeBacExponentialProblem />

          <StageTeaser
            topicLabel="Travailler la dérivation et les variations en direct au stage"
            topicFocus="Fonctions (dérivation, exponentielle, logarithme), rédaction attendue et exercice type bac traité en direct sont au programme de la première séance."
            sourcePage={pagePath}
            ctaLocation="derivation"
          />

          {lockedExercises.map((exercise) => (
            <section key={exercise.heading} id={exercise.id} className="scroll-mt-24">
              <h2 className="text-3xl font-bold text-slate-950">
                {exercise.heading}
              </h2>
              <article className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 sm:p-6">
                <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-slate-700">
                  <LockKeyhole className="h-4 w-4" />
                  {exercise.label}
                </p>
                <p className="mt-4 max-w-3xl leading-7 text-slate-700">
                  {exercise.text}
                </p>
                <TrackedLink
                  href="/bac-maths-2027#offre"
                  eventName="click_exercise_chapter_offer"
                  eventParams={{
                    ...chapterEventParams,
                    offer: "pack_revision_express_bac_2027",
                    cta_location: `${exercise.id}_locked_preview`,
                  }}
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-900 px-5 py-3 text-center font-bold text-white hover:bg-blue-800 sm:w-auto"
                >
                  Voir le Pack Révision Express
                  <ArrowRight className="h-4 w-4" />
                </TrackedLink>
              </article>
            </section>
          ))}

          <section className="grid gap-8 lg:grid-cols-[0.8fr_1fr] lg:items-start">
            <div>
              <ClipboardList className="h-7 w-7 text-blue-800" />
              <h2 className="mt-4 text-3xl font-bold text-slate-950">
                Comment corriger efficacement un exercice de dérivation
              </h2>
            </div>
            <div className="space-y-5 leading-7 text-slate-700">
              <p>
                Ne lis pas uniquement la dernière ligne. Reprends la correction en
                cherchant l&apos;étape qui débloque l&apos;exercice : formule de dérivée,
                factorisation, signe, tableau de variation ou dérivée seconde.
              </p>
              <ul className="space-y-3">
                {[
                  "Comparer ton calcul de f' avec la correction avant d'étudier le signe.",
                  "Réécrire le tableau de signes sans regarder le modèle.",
                  "Ajouter une phrase de conclusion sur les variations ou la convexité.",
                  "Refaire un exercice proche en changeant seulement la fonction.",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p>
                Pour revoir la démarche complète, consulte aussi la{" "}
                <Link
                  href="/methodes-maths-terminale/tableau-variation"
                  className="font-bold text-blue-900 hover:underline"
                >
                  méthode tableau de variation
                </Link>
                .
              </p>
            </div>
          </section>

          <section className="rounded-lg bg-blue-950 p-6 text-white sm:p-8">
            <h2 className="text-3xl font-bold">
              Continuer avec les exercices type bac
            </h2>
            <p className="mt-4 max-w-3xl leading-7 text-blue-100">
              Après ces exercices corrigés sur la dérivation, tu peux passer à un
              entraînement type bac, revoir la méthode, construire ton planning ou
              débloquer le Pack Révision Express.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <TrackedLink
                href="/exercices-type-bac-maths-terminale"
                eventName="click_exercise_chapter_typebac"
                eventParams={{
                  ...chapterEventParams,
                  cta_location: "continue_typebac",
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-center font-bold text-blue-950 hover:bg-blue-50"
              >
                <PlayCircle className="h-4 w-4" />
                Essayer les exercices type bac guidés
              </TrackedLink>
              <TrackedLink
                href="/methodes-maths-terminale/tableau-variation"
                eventName="click_exercise_chapter_method"
                eventParams={{
                  ...chapterEventParams,
                  cta_location: "continue_method",
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-blue-200 px-5 py-3 text-center font-bold text-white hover:bg-blue-900"
              >
                <BookOpenCheck className="h-4 w-4" />
                Voir la méthode tableau de variation
              </TrackedLink>
              <TrackedLink
                href="/sujets-type-bac-maths-terminale"
                eventName="click_exercise_chapter_subjects"
                eventParams={{
                  ...chapterEventParams,
                  destination_page: "/sujets-type-bac-maths-terminale",
                  intent: "sujets_type_bac",
                  cta_location: "continue_subjects",
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-blue-200 px-5 py-3 text-center font-bold text-white hover:bg-blue-900"
              >
                <ClipboardList className="h-4 w-4" />
                Voir les sujets type bac guidés
              </TrackedLink>
              <TrackedLink
                href="/planning-revision-bac-maths"
                eventName="click_exercise_chapter_planning"
                eventParams={{
                  ...chapterEventParams,
                  lead_magnet: "planning_bac_maths_2027",
                  cta_location: "continue_planning",
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-blue-200 px-5 py-3 text-center font-bold text-white hover:bg-blue-900"
              >
                <CalendarDays className="h-4 w-4" />
                Recevoir le planning Bac Maths 2027
              </TrackedLink>
              <TrackedLink
                href="/diagnostic"
                eventName="click_exercise_chapter_diagnostic"
                eventParams={{
                  ...chapterEventParams,
                  cta_location: "continue_diagnostic",
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-blue-200 px-5 py-3 text-center font-bold text-white hover:bg-blue-900"
              >
                <Target className="h-4 w-4" />
                Faire le diagnostic gratuit
              </TrackedLink>
              <TrackedLink
                href="/bac-maths-2027#offre"
                eventName="click_exercise_chapter_offer"
                eventParams={{
                  ...chapterEventParams,
                  offer: "pack_revision_express_bac_2027",
                  cta_location: "continue_offer",
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-center font-bold text-white hover:bg-emerald-400 sm:col-span-2 lg:col-span-1"
              >
                Voir le Pack Révision Express
                <ArrowRight className="h-4 w-4" />
              </TrackedLink>
            </div>
          </section>

          <ChapterInternalLinks
            title="Liens utiles"
            links={internalLinks}
            variant="cards"
          />

          <FaqAccordion items={faqItems} sourcePage={pagePath} />
        </div>
      </div>
    </SeoPageLayout>
  );
}
