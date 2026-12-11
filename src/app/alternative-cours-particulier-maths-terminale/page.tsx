import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrackedLink } from "@/components/tracking/TrackedLink";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_OFFER_ID,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

const pagePath = "/alternative-cours-particulier-maths-terminale";
const publishedIso = "2026-11-30T00:00:00.000Z";
const verifiedDateLabel = "3 décembre 2026";
const title =
  "Alternative au cours particulier de maths en Terminale : coût, cadre et autonomie";
const description =
  "Prix d'un cours particulier de maths en Terminale, crédit d'impôt 50 % et alternative structurée ou complément conçu par un professeur de mathématiques.";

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
    type: "article",
    publishedTime: publishedIso,
    modifiedTime: publishedIso,
  },
  robots: { index: true, follow: true },
};

const pricingBenchmarks = [
  {
    label: "Mise en relation directe",
    range: "Tarif fixé par le professeur",
    details:
      "Comparez le tarif horaire affiché, le format du cours et les éventuels frais de plateforme. Un cours en ligne n'ouvre pas droit au crédit d'impôt pour le soutien scolaire à domicile.",
  },
  {
    label: "Organisme de soutien à domicile",
    range: "Devis selon le niveau et le lieu",
    details:
      "Demandez le coût facturé avant avantage fiscal, les frais annexes et les conditions du crédit d'impôt. Le coût après crédit dépend de votre éligibilité et des plafonds disponibles.",
  },
  {
    label: "SprintMaths (alternative ou complément)",
    range: `${PACK_REVISION_EXPRESS_PRICE} € en paiement unique`,
    details:
      `Sans abonnement, essai gratuit sans carte bancaire avant tout achat, remboursement intégral sans condition sous ${REFUND_WINDOW_DAYS} jours.`,
  },
] as const;

const comparisonRows = [
  {
    criterion: "Rôle principal",
    tutor: "Expliquer en face-à-face, relancer la motivation, débloquer une notion précise à l'oral.",
    sprintmaths:
      "Installer un entraînement autonome régulier (15 min/jour) avec exercices guidés étape par étape et corrigés.",
  },
  {
    criterion: "Travail entre deux contrôles",
    tutor: "Dépend de ce que l'élève refait seul entre les séances hebdomadaires.",
    sprintmaths:
      "Plan structuré au quotidien, dont le Mode « Prochain contrôle (7j) » dans l'espace plan de révision.",
  },
  {
    criterion: "Budget sur un trimestre (1 h / semaine ≈ 12 h)",
    tutor: "Pour douze séances d'une heure, multipliez le tarif facturé par douze, ajoutez les frais éventuels, puis calculez séparément l'avantage fiscal auquel vous êtes effectivement éligible.",
    sprintmaths: `${PACK_REVISION_EXPRESS_PRICE} € TTC en paiement unique, sans abonnement mensuel.`,
  },
  {
    criterion: "Quand privilégier cette option",
    tutor: "Gros décrochage, lacunes accumulées depuis la Première, besoin d'un adulte présent à côté de l'élève.",
    sprintmaths:
      "Élève qui a besoin de méthode, de régularité et d'exercices progressifs avant chaque DS et le Bac 2027.",
  },
] as const;

const sevenDayPlan = [
  {
    day: "J-7",
    title: "Repérer ce qui bloque vraiment",
    detail:
      "Commencer par le diagnostic gratuit de 10 questions (résultat immédiat, sans email) pour cibler le chapitre prioritaire plutôt que de relire tout le cahier.",
  },
  {
    day: "J-6 à J-3",
    title: "15 minutes d'exercices guidés par jour",
    detail:
      "Avancer étape par étape avec indices progressifs sur le chapitre du contrôle, pour mémoriser les réflexes attendus en Terminale spécialité.",
  },
  {
    day: "J-2",
    title: "Refaire un exercice seul, sans aide",
    detail:
      "Tester sa capacité à démarrer et rédiger sans modèle sous les yeux (auto-test), puis vérifier ligne par ligne avec le corrigé.",
  },
  {
    day: "J-1",
    title: "Relire les méthodes clés, puis dormir",
    detail:
      "Revoir les formules et pièges classiques pendant 15 minutes et éviter le bachotage tardif de la veille.",
  },
] as const;

const faqItems: FaqItem[] = [
  {
    question: "SprintMaths remplace-t-il un professeur particulier ?",
    answer:
      "Non. SprintMaths est conçu par un professeur de mathématiques comme une alternative structurée ou un complément au cours particulier : il aide votre enfant à travailler 15 minutes par jour sur des exercices guidés, sans remplacer l'enseignement scolaire ni un accompagnement individuel complet lorsqu'un élève est en grand décrochage.",
  },
  {
    question: "Comment vérifier si SprintMaths convient avant de payer ?",
    answer:
      "Vous pouvez commencer par l'essai gratuit sans carte bancaire : le mini-test diagnostic de 10 questions donne un résultat immédiat sans email obligatoire, et des exercices guidés gratuits permettent de tester concrètement la méthode avec votre enfant.",
  },
  {
    question: "Le crédit d'impôt de 50 % s'applique-t-il aux cours particuliers en ligne ?",
    answer:
      "Non. Selon Service-Public, impots.gouv.fr et la Direction générale des entreprises (consultés le 3 décembre 2026), le soutien scolaire éligible doit être réalisé au domicile par un intervenant physiquement présent. Le crédit d'impôt porte sur 50 % des dépenses éligibles effectivement supportées, après déduction des aides. Dans le cas général, le plafond annuel de dépenses de 12 000 €, commun aux services à la personne, peut être majoré, notamment de 1 500 € par enfant à charge (750 € en garde alternée), jusqu'à 15 000 €. Des cas particuliers existent : vérifiez votre situation auprès des sources officielles. Les cours exclusivement en ligne, dont l'accès à SprintMaths, sont exclus de cet avantage.",
  },
  {
    question: "Y a-t-il un abonnement mensuel ou une reconduction automatique ?",
    answer: `Non. Le ${PACK_REVISION_EXPRESS_LABEL} coûte ${PACK_REVISION_EXPRESS_PRICE} € TTC en paiement unique, sans abonnement et sans prélèvement récurrent.`,
  },
  {
    question: "Comment demander un remboursement ?",
    answer: `Vous pouvez obtenir le remboursement intégral, sans condition, sur simple demande à ${CONTACT_EMAIL} dans les ${REFUND_WINDOW_DAYS} jours suivant l'achat. SprintMaths ne promet aucune note garantie au bac.`,
  },
];

const internalLinks = [
  {
    href: "/diagnostic",
    label: "Essai gratuit : diagnostic 10 questions (sans CB)",
  },
  {
    href: "/exercices-type-bac-maths-terminale",
    label: "Exercices type bac guidés en Terminale",
  },
  {
    href: "/bac-maths-2027",
    label: "Découvrir le Pack Révision Express Bac Maths 2027",
  },
  {
    href: "/programme-maths-terminale",
    label: "Programme officiel de maths Terminale (BO)",
  },
  {
    href: "/sujets-type-bac-maths-terminale",
    label: "Sujets type bac corrigés pas à pas",
  },
  {
    href: "/annales-bac-maths-par-chapitre",
    label: "Annales du bac classées par chapitre",
  },
  {
    href: "/remboursement",
    label: `Remboursement intégral sans condition sous ${REFUND_WINDOW_DAYS} jours`,
  },
];

export default function AlternativeCoursParticulierPage() {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    inLanguage: "fr-FR",
    datePublished: publishedIso,
    dateModified: publishedIso,
    image: absoluteUrl("/opengraph-image.png"),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(pagePath),
    },
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
  };

  const jsonLdData: Record<string, unknown>[] = [
    breadcrumbJsonLd([
      { name: "Accueil", path: "/" },
      { name: "Bac Maths 2027", path: "/bac-maths-2027" },
      { name: "Alternative au cours particulier", path: pagePath },
    ]),
    articleJsonLd,
    faqJsonLd(faqItems),
  ];

  return (
    <SeoPageLayout urgencySourcePage={pagePath}>
      <JsonLd data={jsonLdData} />

      <article className="overflow-x-clip">
        <header className="border-b border-slate-200 bg-gradient-to-b from-blue-50 via-white to-white px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-4xl">
            <nav
              aria-label="Fil d'Ariane"
              className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 sm:text-sm"
            >
              <Link href="/" className="hover:text-blue-900 hover:underline">
                Accueil
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href="/bac-maths-2027"
                className="hover:text-blue-900 hover:underline"
              >
                Bac Maths 2027
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-slate-900">
                Alternative au cours particulier
              </span>
            </nav>

            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-bold text-blue-900 shadow-sm sm:text-sm">
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>
                Parents · Terminale spécialité maths · Conçu par un professeur de
                mathématiques
              </span>
            </div>

            <h1 className="mt-5 break-words text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              {title}
            </h1>

            <p className="mt-5 text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">
              Le coût d&apos;un cours particulier de mathématiques en Terminale
              dépend du professeur, du format, du lieu et des frais éventuels.
              Pour comparer, demandez un devis détaillé et distinguez le montant
              facturé du coût restant après un éventuel crédit d&apos;impôt pour
              des cours à domicile.{" "}
              Un professeur particulier apporte un cadre humain précieux, mais
              il ne fait pas le travail quotidien entre deux séances. Voici
              comment évaluer le vrai coût d&apos;un accompagnement, quand un
              professeur individuel reste indispensable, et comment{" "}
              <strong className="text-slate-950">
                SprintMaths agit comme une alternative structurée ou un
                complément
              </strong>{" "}
              à 15 minutes par jour.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <TrackedLink
                href="/diagnostic"
                eventName="click_diagnostic"
                eventParams={{
                  source_page: pagePath,
                  destination_page: "/diagnostic",
                  level: "terminale",
                  cta_location: "parent_pillar_hero_diagnostic",
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-blue-900 px-6 py-3.5 text-center text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-800 sm:w-auto sm:text-base"
              >
                Faire l&apos;essai gratuit sans CB (10 questions)
                <ArrowRight className="h-4 w-4 shrink-0" />
              </TrackedLink>
              <TrackedLink
                href="/bac-maths-2027"
                eventName="click_offer"
                eventParams={{
                  source_page: pagePath,
                  destination_page: "/bac-maths-2027",
                  offer: PACK_REVISION_EXPRESS_OFFER_ID,
                  price: PACK_REVISION_EXPRESS_PRICE,
                  currency: "EUR",
                  level: "terminale",
                  cta_location: "parent_pillar_offer",
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-blue-900 bg-white px-6 py-3.5 text-center text-sm font-bold text-blue-900 transition-colors hover:bg-blue-50 sm:w-auto sm:text-base"
              >
                Voir le Pack Bac Maths 2027 ({PACK_REVISION_EXPRESS_PRICE} €)
              </TrackedLink>
            </div>

            <p className="mt-4 text-xs font-medium text-slate-600 sm:text-sm">
              Pack à {PACK_REVISION_EXPRESS_PRICE} € TTC · Paiement unique ·
              Aucun abonnement · Remboursement intégral sans condition sous {REFUND_WINDOW_DAYS} jours · Sources vérifiées le{" "}
              {verifiedDateLabel}
            </p>
          </div>
        </header>

        <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:space-y-14 sm:py-16">
          <section aria-labelledby="cout-cours-particulier" className="space-y-5">
            <div className="flex items-center gap-2.5 text-blue-900">
              <Scale className="h-5 w-5 shrink-0" />
              <h2
                id="cout-cours-particulier"
                className="text-2xl font-bold text-slate-950 sm:text-3xl"
              >
                Combien coûte réellement un cours particulier de maths en
                Terminale ?
              </h2>
            </div>

            <p className="leading-7 text-slate-700">
              Pour un élève de Terminale spécialité maths, le budget dépend du
              mode choisi : mise en relation directe avec un étudiant ou un
              professeur indépendant, ou passage par un organisme de soutien
              scolaire déclaré aux services à la personne. Sur une année
              scolaire (environ 25 à 30 semaines de cours hors vacances), une
              seule heure hebdomadaire représente rapidement plusieurs centaines
              d&apos;euros.
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {pricingBenchmarks.map((item) => (
                <div
                  key={item.label}
                  className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-blue-900">
                    {item.label}
                  </p>
                  <p className="mt-2 text-xl font-extrabold text-slate-950">
                    {item.range}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {item.details}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 sm:p-6">
              <h3 className="text-lg font-bold text-slate-950">
                Crédit d&apos;impôt de 50 % pour les cours à domicile : ce que
                disent les textes officiels
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm leading-6 text-slate-700 sm:text-base">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-blue-900" />
                  <span>
                    <strong className="text-slate-950">Taux et plafond :</strong>{" "}
                    sous conditions, le soutien scolaire à domicile ouvre droit
                    à un crédit d&apos;impôt égal à{" "}
                    <strong className="text-slate-950">50 % des dépenses éligibles</strong>{" "}
                    effectivement supportées, après déduction des aides. Dans le
                    cas général, le plafond annuel de dépenses est de{" "}
                    <strong className="text-slate-950">12 000 €</strong> par
                    foyer, commun aux services à la personne. Il peut être
                    majoré, notamment de 1 500 € par enfant à charge (750 € en
                    garde alternée), jusqu&apos;à 15 000 € dans ce cas général.
                    Des cas particuliers existent : consultez les sources
                    officielles pour vérifier votre situation.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-blue-900" />
                  <span>
                    <strong className="text-slate-950">
                      Condition de lieu stricte :
                    </strong>{" "}
                    les cours doivent impérativement avoir lieu{" "}
                    <strong className="text-slate-950">
                      au domicile de l&apos;élève
                    </strong>{" "}
                    par un intervenant physiquement présent (en emploi direct
                    déclaré ou via un organisme déclaré). Les cours suivis
                    uniquement en ligne, en agence ou chez le professeur ne sont
                    pas éligibles. L&apos;accès en ligne à SprintMaths ne relève
                    pas de cet avantage.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-blue-900" />
                  <span>
                    <strong className="text-slate-950">
                      Avance immédiate (Urssaf) :
                    </strong>{" "}
                    sous conditions et après activation du dispositif,
                    l&apos;avance immédiate peut permettre de déduire
                    l&apos;avantage fiscal lors du paiement. Vérifiez votre
                    situation et les modalités avec l&apos;organisme ou le Cesu.
                  </span>
                </li>
              </ul>
              <p className="mt-4 text-xs text-slate-600">
                Sources officielles consultées le {verifiedDateLabel} :{" "}
                <a
                  href="https://www.service-public.gouv.fr/particuliers/vosdroits/F12"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-900 underline hover:text-blue-700"
                >
                  Service-Public (fiche F12)
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>{" "}
                et{" "}
                <a
                  href="https://www.impots.gouv.fr/particulier/emploi-domicile"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-900 underline hover:text-blue-700"
                >
                  impots.gouv.fr (Emploi à domicile)
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>{" "}
                et la{" "}
                <a
                  href="https://www.servicesalapersonne.gouv.fr/tout-savoir-sur-les-services-la-personne/les-26-activites-de-services-la-personne"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-900 underline hover:text-blue-700"
                >
                  DGE (soutien scolaire à domicile)
                </a>.
              </p>
            </div>
          </section>

          <section aria-labelledby="comparaison-honnete" className="space-y-5">
            <div className="flex items-center gap-2.5 text-blue-900">
              <Users className="h-5 w-5 shrink-0" />
              <h2
                id="comparaison-honnete"
                className="text-2xl font-bold text-slate-950 sm:text-3xl"
              >
                Cours particulier vs entraînement structuré : quand choisir
                l&apos;un, l&apos;autre, ou les deux ?
              </h2>
            </div>

            <p className="leading-7 text-slate-700">
              Un cours particulier et un outil d&apos;entraînement ne répondent
              pas exactement au même besoin. En pratique, de nombreux élèves de
              Terminale comprennent pendant le cours mais bloquent seuls devant
              leur copie le jour du DS, faute d&apos;avoir refait suffisamment
              d&apos;exercices entre deux semaines.
            </p>

            <div className="space-y-4">
              {comparisonRows.map((row) => (
                <div
                  key={row.criterion}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="text-base font-bold text-slate-950 sm:text-lg">
                    {row.criterion}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="min-w-0 rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Cours particulier 1-to-1
                      </p>
                      <p className="mt-1.5 text-sm leading-6 text-slate-700">
                        {row.tutor}
                      </p>
                    </div>
                    <div className="min-w-0 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-blue-900">
                        SprintMaths
                      </p>
                      <p className="mt-1.5 text-sm leading-6 text-slate-800">
                        {row.sprintmaths}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
              <h3 className="text-lg font-bold text-amber-950">
                Quand un professeur particulier reste indispensable
              </h3>
              <p className="mt-2 text-sm leading-6 text-amber-950/90 sm:text-base">
                Si votre enfant est en{" "}
                <strong>décrochage important</strong>, accumule des lacunes
                anciennes depuis la Première ou a besoin d&apos;un adulte
                physiquement présent pour reprendre confiance à l&apos;oral, un
                professeur particulier 1-to-1 reste le choix le plus adapté.
                SprintMaths est conçu comme une{" "}
                <strong>
                  alternative structurée ou un complément au cours particulier
                </strong>{" "}
                : il ne remplace ni l&apos;enseignement scolaire au lycée ni un
                accompagnement individualisé complet.
              </p>
            </div>
          </section>

          <section aria-labelledby="methode-sprintmaths" className="space-y-5">
            <div className="flex items-center gap-2.5 text-blue-900">
              <ClipboardCheck className="h-5 w-5 shrink-0" />
              <h2
                id="methode-sprintmaths"
                className="text-2xl font-bold text-slate-950 sm:text-3xl"
              >
                Ce que propose SprintMaths (conçu par un professeur de
                mathématiques)
              </h2>
            </div>

            <p className="leading-7 text-slate-700">
              SprintMaths s&apos;appuie sur deux principes bien établis en
              psychologie de l&apos;apprentissage : la{" "}
              <strong className="text-slate-950">pratique espacée</strong>{" "}
              (travailler un peu chaque jour plutôt que bachoter la veille) et
              l&apos;<strong className="text-slate-950">auto-test</strong>{" "}
              (essayer de résoudre sans regarder le corrigé avant de vérifier).
              La synthèse de Dunlosky et al. (2013) les classe parmi les techniques
              à forte utilité. Cette recherche ne constitue pas une évaluation
              de SprintMaths ni une validation d&apos;un programme précis de
              quinze minutes par jour pendant sept jours.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">
                  1. Essai gratuit sans carte bancaire
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Un mini-test diagnostic de 10 questions avec résultat immédiat
                  (sans email obligatoire) et des exercices guidés gratuits pour
                  vérifier que la méthode convient à votre enfant avant toute
                  dépense.
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">
                  2. Routine de 15 minutes par jour
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Des séances courtes d&apos;exercices guidés étape par étape,
                  alignés sur le programme officiel de Terminale spécialité
                  maths, pour garder le rythme sans s&apos;épuiser.
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">
                  3. Mode « Prochain contrôle (7j) »
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Dans l&apos;espace plan de révision, votre enfant indique le
                  chapitre et la date de son prochain DS pour obtenir un
                  programme ciblé sur 7 jours.
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">
                  4. Paiement unique et garantie {REFUND_WINDOW_DAYS} jours
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Le {PACK_REVISION_EXPRESS_LABEL} est proposé à{" "}
                  <strong>{PACK_REVISION_EXPRESS_PRICE} € TTC</strong> en
                  paiement unique, sans abonnement, avec un remboursement intégral
                  sans condition sur simple demande dans les {REFUND_WINDOW_DAYS}{" "}
                  jours suivant l’achat (contact :{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="break-all font-semibold text-blue-900 underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  ). L’accès est valable jusqu’à la fin des épreuves du
                  baccalauréat 2027.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <TrackedLink
                href="/exercices-type-bac-maths-terminale"
                eventName="click_exercises"
                eventParams={{
                  source_page: pagePath,
                  destination_page: "/exercices-type-bac-maths-terminale",
                  level: "terminale",
                  cta_location: "parent_pillar_exercises",
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-center text-sm font-bold text-slate-900 transition-colors hover:border-blue-900 hover:text-blue-900 sm:w-auto"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                Voir un exemple d&apos;exercice type bac guidé
              </TrackedLink>
              <TrackedLink
                href="/bac-maths-2027"
                eventName="click_offer"
                eventParams={{
                  source_page: pagePath,
                  destination_page: "/bac-maths-2027",
                  offer: PACK_REVISION_EXPRESS_OFFER_ID,
                  price: PACK_REVISION_EXPRESS_PRICE,
                  currency: "EUR",
                  level: "terminale",
                  cta_location: "parent_pillar_offer",
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-blue-50 px-5 py-3 text-center text-sm font-bold text-blue-900 transition-colors hover:bg-blue-100 sm:w-auto"
              >
                Consulter le détail complet du Pack ({PACK_REVISION_EXPRESS_PRICE} €)
                <ArrowRight className="h-4 w-4 shrink-0" />
              </TrackedLink>
            </div>
          </section>

          <section aria-labelledby="plan-7-jours-ds" className="space-y-5">
            <div className="flex items-center gap-2.5 text-blue-900">
              <CalendarClock className="h-5 w-5 shrink-0" />
              <h2
                id="plan-7-jours-ds"
                className="text-2xl font-bold text-slate-950 sm:text-3xl"
              >
                Comment préparer le prochain DS sur 7 jours (15 min/jour)
              </h2>
            </div>

            <p className="leading-7 text-slate-700">
              Relire son cahier la veille d&apos;un devoir surveillé donne
              l&apos;impression de connaître son cours, mais ne prépare pas à
              démarrer seul une question le jour J. Voici le cadre sur 7 jours
              que vous pouvez appliquer à la maison ou directement dans le Mode
              « Prochain contrôle (7j) » de SprintMaths :
            </p>

            <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {sevenDayPlan.map((step) => (
                <li
                  key={step.day}
                  className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <span className="inline-block rounded-full bg-blue-900 px-3 py-1 text-xs font-bold text-white">
                    {step.day}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-slate-950">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-700">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="transparence-sources" className="space-y-4">
            <div className="flex items-center gap-2.5 text-blue-900">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <h2
                id="transparence-sources"
                className="text-2xl font-bold text-slate-950 sm:text-3xl"
              >
                Sources vérifiées et cadre transparent
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-6 text-slate-700">
              <ul className="space-y-2">
                <li>
                  • <strong>Crédit d&apos;impôt services à la personne :</strong>{" "}
                  <a
                    href="https://www.service-public.gouv.fr/particuliers/vosdroits/F12"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-900 underline"
                  >
                    service-public.gouv.fr/particuliers/vosdroits/F12
                  </a>{" "}
                  et{" "}
                  <a
                    href="https://www.impots.gouv.fr/particulier/emploi-domicile"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-900 underline"
                  >
                    impots.gouv.fr/particulier/emploi-domicile
                  </a>{" "}
                  (consultés le {verifiedDateLabel}).
                </li>
                <li>
                  • <strong>Comparaison des coûts :</strong> les devis varient
                  selon le niveau, le lieu et le format. Comparez le montant
                  facturé, les frais annexes et les conditions de
                  l&apos;éventuel avantage fiscal. La{" "}
                  <a
                    href="https://www.servicesalapersonne.gouv.fr/tout-savoir-sur-les-services-la-personne/les-26-activites-de-services-la-personne"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-900 underline"
                  >
                    DGE précise le périmètre du soutien scolaire à domicile
                  </a>{" "}
                  (consultée le {verifiedDateLabel}).
                </li>
                <li>
                  • <strong>Méthode d&apos;apprentissage :</strong> Dunlosky,
                  Rawson, Marsh, Nathan &amp; Willingham (2013),{" "}
                  <a
                    href="https://www.psychologicalscience.org/publications/journals/pspi/learning-techniques.html/comment-page-1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-900 underline"
                  ><em>
                    Improving Students&apos; Learning With Effective Learning
                    Techniques: Promising Directions From Cognitive and Educational Psychology
                  </em></a>
                  , Psychological Science in the Public Interest, 14(1), 4–58
                  (DOI : 10.1177/1529100612453266 ; présentation APS consultée le {verifiedDateLabel}).
                </li>
                <li>
                  • <strong>Transparence SprintMaths :</strong> conçu par un
                  professeur de mathématiques, aligné sur le programme officiel
                  BO de Terminale spécialité. Aucune promesse de note, aucun
                  abonnement caché, remboursement intégral sans condition sous{" "}
                  {REFUND_WINDOW_DAYS} jours.
                </li>
              </ul>
            </div>
          </section>

          <FaqAccordion items={faqItems} sourcePage={pagePath} />

          <section
            aria-labelledby="ressources-utiles"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-2 text-blue-900">
              <HelpCircle className="h-5 w-5 shrink-0" />
              <h2
                id="ressources-utiles"
                className="text-xl font-bold text-slate-950"
              >
                Pour aller plus loin sur SprintMaths
              </h2>
            </div>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {internalLinks.map((link) => (
                <li key={link.href} className="min-w-0">
                  <Link
                    href={link.href}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-900 hover:bg-blue-50/40 hover:text-blue-900"
                  >
                    <span className="min-w-0 break-words">{link.label}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-blue-900" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl bg-blue-950 p-6 text-white sm:p-10">
            <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">
              Testez gratuitement la méthode avant le prochain contrôle
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
              Commencez par le diagnostic gratuit de 10 questions (sans carte
              bancaire, résultat immédiat) pour repérer les points à travailler
              en priorité avec votre enfant.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <TrackedLink
                href="/diagnostic"
                eventName="click_diagnostic"
                eventParams={{
                  source_page: pagePath,
                  destination_page: "/diagnostic",
                  level: "terminale",
                  cta_location: "parent_pillar_bottom_diagnostic",
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-center text-sm font-bold text-blue-950 transition-colors hover:bg-blue-50 sm:w-auto sm:text-base"
              >
                Faire l&apos;essai gratuit (sans CB)
                <ArrowRight className="h-4 w-4 shrink-0" />
              </TrackedLink>
              <TrackedLink
                href="/bac-maths-2027"
                eventName="click_offer"
                eventParams={{
                  source_page: pagePath,
                  destination_page: "/bac-maths-2027",
                  offer: PACK_REVISION_EXPRESS_OFFER_ID,
                  price: PACK_REVISION_EXPRESS_PRICE,
                  currency: "EUR",
                  level: "terminale",
                  cta_location: "parent_pillar_offer",
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-blue-400 px-6 py-3.5 text-center text-sm font-bold text-white transition-colors hover:bg-blue-900 sm:w-auto sm:text-base"
              >
                Découvrir le Pack ({PACK_REVISION_EXPRESS_PRICE} € · sans abonnement)
              </TrackedLink>
            </div>
          </section>
        </div>
      </article>
    </SeoPageLayout>
  );
}
