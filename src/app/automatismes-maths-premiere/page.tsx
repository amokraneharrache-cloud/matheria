import { CahierPremiereLink } from "@/components/marketing/CahierPremiereLink";
import { PremiereWaitlist } from "@/components/marketing/PremiereWaitlist";
import { DiagnosticCta } from "@/components/marketing/DiagnosticCta";
import type { Metadata } from "next";
import { Calculator, CheckCircle2, Printer, TriangleAlert } from "lucide-react";
import { ChapterHero, ChapterInternalLinks } from "@/components/marketing/ChapterSeoPage";
import { FrequentMistakesBlock, ResourceToc } from "@/components/marketing/J41SeoBlocks";
import { OfficialSources, QuickAnswer, StaticFaq } from "@/components/marketing/J42SeoBlocks";
import { PrintButton } from "@/components/marketing/PrintButton";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { AutomatismesTrainer } from "./AutomatismesTrainer";
import styles from "./automatismes.module.css";

const pagePath = "/automatismes-maths-premiere";
const title = "Automatismes Maths Première : exercices corrigés (2027)";
const description =
  "50 questions à réponses courtes corrigées au format 2027 (sans QCM ni calculatrice), filtres par thème et simulation locale sur 6 points pour l’épreuve anticipée de Première.";

const examDefinition2026Url =
  "https://www.education.gouv.fr/bo/2026/Special4/MENE2622640N";
const calendar2027Url =
  "https://www.education.gouv.fr/bo/2026/Special2/MENE2622686N";
const specialtyProgramUrl =
  "https://www.education.gouv.fr/bo/2026/Hebdo14/MENE2602917A";
const secondProgramUrl =
  "https://www.education.gouv.fr/bo/2026/Hebdo14/MENE2602914A";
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

const memoItems = [
  "Calculer sans calculatrice avec fractions irréductibles, puissances, racines carrées, écriture scientifique et conversions d’unités.",
  "Développer, réduire et factoriser une expression simple (identités remarquables, facteur commun).",
  "Résoudre une équation du 1er degré, une équation produit nul, x² = a, une inéquation et isoler une variable dans une formule.",
  "Étudier le signe d’une expression du 1er degré ou d’une expression factorisée du second degré.",
  "Calculer une proportion, retrouver la partie ou le tout, et distinguer taux d’évolution et points de pourcentage.",
  "Passer d’un taux d’évolution au coefficient multiplicateur, enchaîner des évolutions successives et calculer un taux réciproque.",
  "Lire ou déterminer coefficient directeur, équation réduite d’une droite, image, antécédent, signe et variations d’une fonction.",
  "Entretenir les bases de géométrie (Pythagore, Thalès, aires, périmètres, volumes, cosinus/sinus/tangente dans le triangle rectangle).",
  "Calculer et interpréter moyenne, médiane, quartiles, écart interquartile et lire un graphique ou une boîte à moustaches.",
  "Calculer une probabilité simple, un évènement contraire, une intersection et une probabilité conditionnelle (tableau ou arbre).",
];

const faqItems: FaqItem[] = [
  {
    question: "Les automatismes de juin 2027 sont-ils encore un QCM ?",
    answer:
      "Non. Pour les élèves de Première de l’année 2026-2027 (épreuve du lundi 21 juin 2027, session 2028), la note de service du 11 septembre 2026 supprime le QCM et le remplace par une liste de questions à réponses courtes notée sur 6 points, sans propositions.",
  },
  {
    question: "Combien de questions comporte la partie automatismes ?",
    answer:
      "La note de service du 11 septembre 2026 fixe le barème de la première partie à 6 points sur 20, sans fixer un nombre unique de questions ni une durée réglementaire propre à cette partie (l’épreuve complète dure 2 heures, sans calculatrice).",
  },
  {
    question: "Quels thèmes figurent dans la liste officielle des automatismes 2026-2027 ?",
    answer:
      "Les programmes publiés au BO n° 14 du 2 avril 2026 regroupent 17 capacités en Première (évolutions et variations, calcul numérique et algébrique, fonctions et représentations, statistiques, probabilités) auxquelles s’ajoutent explicitement les 30 capacités de Seconde (incluant proportions et pourcentages ainsi que géométrie).",
  },
  {
    question: "Comment s’entraîner efficacement sans QCM ni calculatrice ?",
    answer:
      "Écris systématiquement ta réponse seule avant de regarder la correction, privilégie les valeurs exactes simplifiées (fractions irréductibles, signes, unités) et vérifie l’ordre de grandeur de chaque calcul.",
  },
];

export default function AutomatismesMathsPremierePage() {
  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Épreuve anticipée de maths", path: "/epreuve-anticipee-maths-premiere" },
            { name: "Automatismes maths Première", path: pagePath },
          ]),
          faqJsonLd(faqItems),
        ]}
      />

      <div className={styles.screenContent}>
        <ChapterHero
          compactOnMobile
          eyebrow="Format 2027 · 50 questions à réponses courtes · sans calculatrice"
          title="Automatismes de Maths en Première : entraîne-toi au format 2027"
          description="Calcul numérique et algébrique, proportions, évolutions, fonctions, géométrie, statistiques et probabilités : écris ta réponse sans propositions ni calculatrice, vérifie immédiatement la méthode, puis lance une simulation sur 6 points."
          secondaryDescription="Contenu aligné sur la note de service du 11 septembre 2026 (suppression du QCM au profit de questions à réponses courtes pour l’épreuve du 21 juin 2027) et sur les nouveaux programmes 2026 de Seconde et Première (BO n° 14 du 2 avril 2026), conçu par un professeur de mathématiques."
          ctas={[]}
        />

        <PremiereWaitlist sourcePage={pagePath} />

        <ResourceToc
          label="Sommaire des automatismes de Première"
          items={[
            { href: "#format-2027", label: "Format juin 2027" },
            { href: "#simulation", label: "Simulation 6 points" },
            { href: "#entrainement", label: "50 réponses courtes" },
            { href: "#techniques", label: "Techniques" },
            { href: "#erreurs", label: "Erreurs fréquentes" },
            { href: "#memo", label: "Mémo imprimable" },
            { href: "#faq", label: "FAQ" },
          ]}
        />
      </div>

      <section className="px-4 py-14">
        <div className="mx-auto max-w-6xl space-y-16">
          <div id="format-2027" className={`${styles.screenContent} scroll-mt-24`}>
            <QuickAnswer
              title="Juin 2027 : fin du QCM, place aux questions à réponses courtes (6 points)"
              tone="emerald"
            >
              <p>
                Pour les élèves de Première en 2026-2027, l’épreuve anticipée de mathématiques
                a lieu le{" "}
                <strong>lundi 21 juin 2027, de 8 h à 10 h</strong> (2 heures, coefficient 2,{" "}
                <strong>calculatrice interdite</strong>). La note de service du 11 septembre 2026
                (BO spécial n° 4 du 17 septembre 2026) remplace le QCM de juin 2026 par une{" "}
                <strong>liste de questions à réponses courtes</strong> notée sur 6 points.
              </p>
              <p className="text-base">
                La seconde partie (14 points) comporte deux ou trois exercices indépendants,
                et 2 points sur les 20 sont consacrés à la maîtrise de la langue. Le texte
                national ne fixe ni un nombre unique de questions ni une durée séparée pour
                la partie 1 : sans propositions à éliminer, il faut produire seul une réponse
                exacte et simplifiée.
              </p>
            </QuickAnswer>
            <p className="mt-5 max-w-4xl text-sm leading-6 text-slate-600">
              <strong>Référentiel officiel (BO n° 14 du 2 avril 2026) :</strong> le programme
              2026 de Première spécialité comporte 17 capacités d’automatismes (évolutions et
              variations, calcul numérique et algébrique, fonctions et représentations,
              statistiques, probabilités) et demande explicitement d’entretenir les 30 capacités
              du programme 2026 de Seconde (qui incluent proportions et pourcentages ainsi que
              géométrie). Les 50 questions ci-dessous couvrent ces 7 blocs sans calculatrice.
            </p>
            <div className="mt-6">
              <CahierPremiereLink sourcePage={pagePath} />
            </div>
          </div>

          <div className={styles.screenContent}>
            <AutomatismesTrainer />
          </div>

          <DiagnosticCta
            sourcePage={pagePath}
            placement="after_exercise"
            context="Avant la Terminale, vérifie tes bases en 10 questions."
          />

          <section id="techniques" className={`${styles.screenContent} scroll-mt-24`}>
            <Calculator className="h-8 w-8 text-blue-800" aria-hidden="true" />
            <h2 className="mt-4 text-3xl font-bold text-slate-950">
              Techniques fiables sans QCM ni calculatrice
            </h2>
            <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                [
                  "Simplifier avant de calculer",
                  "Réduis une fraction ou un produit avant de multiplier de grands nombres.",
                ],
                [
                  "Passer au coefficient multiplicateur",
                  "Une hausse de t % se traduit par 1 + t/100 ; une baisse par 1 − t/100.",
                ],
                [
                  "Repérer la bonne forme",
                  "Vérifie facteur commun, identité remarquable ou produit nul avant de développer.",
                ],
                [
                  "Écrire une valeur exacte simplifiée",
                  "En réponse courte, une fraction irréductible est souvent plus rapide et plus sûre qu’une division posée.",
                ],
                [
                  "Contrôler signe et sens d’inégalité",
                  "Anticipation du signe, parenthèses précédées d’un moins et division par un négatif : trois contrôles réflexes.",
                ],
                [
                  "Vérifier l’unité et la cohérence",
                  "Sans propositions de QCM pour te rattraper, relis toujours l’unité attendue et l’ordre de grandeur.",
                ],
              ].map(([heading, text]) => (
                <article
                  key={heading}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="text-lg font-bold text-slate-950">{heading}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-700">{text}</p>
                </article>
              ))}
            </div>
          </section>

          <div id="erreurs" className={`${styles.screenContent} scroll-mt-24`}>
            <FrequentMistakesBlock
              title="Erreurs fréquentes dans les questions à réponses courtes"
              items={[
                "Donner une fraction non simplifiée ou un arrondi alors qu’une valeur exacte est attendue.",
                "Oublier qu’un signe moins devant une parenthèse change le signe de chaque terme.",
                "Confondre pourcentage d’évolution relatif et points de pourcentage.",
                "Additionner des taux successifs au lieu de multiplier les coefficients multiplicateurs.",
                "Oublier la solution négative dans une équation du type x² = a (avec a > 0).",
                "Confondre l’intersection P(A ∩ B) et une probabilité conditionnelle.",
              ]}
            />
          </div>

          <section
            id="memo"
            className={`${styles.printMemo} scroll-mt-24 rounded-3xl border-2 border-blue-300 bg-blue-50 p-5 shadow-sm sm:p-9`}
          >
            <div className="flex items-start gap-4">
              <Printer
                className="mt-1 h-8 w-8 shrink-0 text-blue-800 print:hidden"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-800">
                  Fiche de travail SprintMaths · Format 2027
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">
                  Mémo des automatismes à maîtriser
                </h2>
                <p className="mt-3 max-w-3xl leading-7 text-slate-700">
                  Synthèse fondée sur les 47 capacités officielles (30 de Seconde + 17 de
                  Première, BO n° 14 du 2 avril 2026) pour l’épreuve du 21 juin 2027 en
                  questions à réponses courtes sans calculatrice.
                </p>
              </div>
            </div>
            <ul className="mt-7 grid gap-3 md:grid-cols-2">
              {memoItems.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 rounded-xl border border-blue-100 bg-white p-4 leading-7 text-slate-800"
                >
                  <CheckCircle2
                    className="mt-1 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 border-t border-blue-200 pt-6 print:hidden">
              <PrintButton label="Imprimer le mémo" />
            </div>
            <p className="mt-5 text-xs leading-5 text-slate-600">
              Références officielles vérifiées le 12 décembre 2026 : BO spécial n° 4 du
              17 septembre 2026 (MENE2622640N), BO spécial n° 2 du 25 août 2026
              (MENE2622686N) et BO n° 14 du 2 avril 2026 (MENE2602917A et MENE2602914A).
            </p>
          </section>

          <div className={styles.screenContent}>
            <ChapterInternalLinks
              title="Relier automatismes, format 2027 et exercices"
              variant="cards"
              links={[
                {
                  href: "/sujet-blanc-epreuve-anticipee-maths-premiere-2027",
                  label: "Sujet blanc complet 2027 corrigé (2 h, format réponses courtes)",
                },
                {
                  href: "/epreuve-anticipee-maths-premiere",
                  label: "Comprendre le format officiel 2027",
                },
                {
                  href: "/exercices-epreuve-anticipee-maths-premiere",
                  label: "10 exercices corrigés (partie 2)",
                },
                {
                  href: "/annales-epreuve-anticipee-maths-premiere",
                  label: "Annales 2026 corrigées (sujets réels de juin 2026)",
                },
                {
                  href: "/sujets-zero-maths-premiere",
                  label: "Analyser les sujets zéro",
                },
                {
                  href: "/programme-maths-premiere",
                  label: "Voir le programme Première",
                },
                {
                  href: "/automatismes-maths-premiere-technologique",
                  label: "Tu es en Première technologique ? 12 réponses courtes corrigées",
                },
              ]}
            />
          </div>

          <div id="faq" className={`${styles.screenContent} scroll-mt-24`}>
            <StaticFaq items={faqItems} />
          </div>

          <div className={styles.screenContent}>
            <OfficialSources
              sources={[
                {
                  href: examDefinition2026Url,
                  label:
                    "BO spécial n° 4 du 17 septembre 2026 — définition de l’épreuve anticipée (MENE2622640N)",
                  description:
                    "Note de service du 11 septembre 2026 (session 2028) : questions à réponses courtes sur 6 points, deux ou trois exercices sur 14 points, 2 points de maîtrise de la langue sur 20, calculatrice interdite.",
                },
                {
                  href: calendar2027Url,
                  label:
                    "BO spécial n° 2 du 25 août 2026 — calendrier des examens 2027 (MENE2622686N)",
                  description:
                    "Épreuve écrite anticipée de mathématiques fixée au lundi 21 juin 2027, de 8 h à 10 h (remplacement le vendredi 10 septembre 2027).",
                },
                {
                  href: specialtyProgramUrl,
                  label:
                    "BO n° 14 du 2 avril 2026 — programme de Première spécialité mathématiques (MENE2602917A)",
                  description:
                    "Programme applicable dès la rentrée 2026-2027, dont les 17 capacités d’automatismes de Première et le renvoi aux automatismes de Seconde.",
                },
                {
                  href: secondProgramUrl,
                  label:
                    "BO n° 14 du 2 avril 2026 — programme de mathématiques de Seconde (MENE2602914A)",
                  description:
                    "Les 30 capacités d’automatismes de Seconde à entretenir en Première (calcul, proportions, évolutions, fonctions, géométrie, statistiques, probabilités).",
                },
                {
                  href: languageGridUrl,
                  label: "Annexe officielle — attendus et observables rédactionnels",
                  description:
                    "Grille des 4 critères de maîtrise de la langue (orthographe, syntaxe, lexique, organisation de la réflexion).",
                },
              ]}
            />
          </div>

          <p
            className={`${styles.screenContent} flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950`}
          >
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            Ces 50 questions sont des exercices originaux SprintMaths, conçus par un
            professeur de mathématiques pour s’entraîner au format 2027 : ce ne sont ni
            des questions officielles ni une prédiction du sujet du 21 juin 2027.
          </p>
        </div>
      </section>
    </SeoPageLayout>
  );
}
