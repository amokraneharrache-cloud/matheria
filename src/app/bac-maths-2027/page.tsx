import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  LineChart,
  ListChecks,
  ShieldCheck,
  Smartphone,
  Target,
} from "lucide-react";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { GuaranteeNote } from "@/components/marketing/GuaranteeNote";
import { TeacherOffersBlock } from "@/components/marketing/TeacherOffersBlock";
import { StageTeaser } from "@/components/StageTeaser";
import { InternalLinks } from "@/components/marketing/InternalLinks";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { ShareWithParent } from "@/components/marketing/ShareWithParent";
import { JsonLd } from "@/components/seo/JsonLd";
import { OfferViewTracker } from "@/components/tracking/OfferViewTracker";
import { TrackedLink } from "@/components/tracking/TrackedLink";
import { Button } from "@/components/ui/button";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_PAYMENT_LINK,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import { absoluteUrl, CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import { breadcrumbJsonLd, faqJsonLd, productJsonLd, type FaqItem } from "@/lib/seo";

const pagePath = "/bac-maths-2027";
const subjectsTypeBacPath = "/sujets-type-bac-maths-terminale";

const description =
  "Conçu par un professeur de mathématiques : l'alternative structurée au cours particulier en Terminale spécialité maths. 15 minutes d'exercices guidés par jour, essai gratuit sans carte bancaire et Pack Bac Maths 2027 sans abonnement.";

export const metadata: Metadata = {
  title: {
    absolute:
      "Bac Maths 2027 : révisions Terminale, exercices guidés et planning",
  },
  description,
  alternates: {
    canonical: absoluteUrl(pagePath),
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title:
      "Bac Maths 2027 : révisions Terminale, exercices guidés et planning",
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

const faqItems: FaqItem[] = [
  {
    question: "SprintMaths remplace-t-il un professeur ?",
    answer:
      "Non. SprintMaths est conçu par un professeur de mathématiques comme un outil d'entraînement autonome : il aide votre enfant à organiser ses révisions, reprendre les méthodes et s'entraîner étape par étape, sans remplacer les cours au lycée ni un suivi individualisé complet.",
  },
  {
    question: "Est-ce adapté à la Terminale spécialité maths ?",
    answer:
      "Oui. La page et le Pack Révision Express visent les élèves de Terminale spécialité maths qui préparent le Bac Maths 2027, avec des chapitres, méthodes et exercices adaptés au programme de Terminale.",
  },
  {
    question: "Pourquoi réviser régulièrement pendant l'année ?",
    answer:
      "Des séances courtes et régulières permettent d'identifier les lacunes, de reprendre les méthodes essentielles et de suivre le programme de Terminale au fil des chapitres. Il ne s'agit pas de préparer tout le bac en quelques semaines, mais d'éviter que le retard s'accumule.",
  },
  {
    question: "Que contient exactement le pack ?",
    answer:
      "Le pack donne accès à une web app avec 176 questions d'entraînement Terminale, 12 exercices guidés découpés étape par étape, 3 sujets type bac dans le Mode Bac, des plans de révision sur 7 ou 14 jours et le suivi de progression (scores et chapitres travaillés). Les 13 fiches méthodes restent gratuites et accessibles sans le pack : ce que le pack ajoute, c'est l'entraînement guidé et le suivi de la progression.",
  },
  {
    question: "Est-ce que ce sont des annales officielles ?",
    answer:
      "Non. SprintMaths propose des exercices et sujets type bac guidés pour s'entraîner, sans prétendre remplacer les sujets officiels ni se présenter comme une banque d'annales officielles.",
  },
  {
    question: "Combien coûte l'accès ?",
    answer:
      `Le Pack Révision Express coûte ${PACK_REVISION_EXPRESS_PRICE} € en paiement unique, sans abonnement.`,
  },
  {
    question: "Comment reçoit-on l'accès après paiement ?",
    answer:
      "Après paiement, un code d'accès est envoyé automatiquement par email. Ce code permet d'ouvrir l'espace élève et de retrouver l'accès ensuite.",
  },
  {
    question: "Peut-on utiliser SprintMaths sur téléphone ?",
    answer:
      "Oui. La web app est accessible depuis un navigateur sur téléphone, tablette et ordinateur. L'interface est pensée mobile-first pour des sessions courtes.",
  },
  {
    question: "Combien de temps l'accès est-il disponible ?",
    answer:
      "L'accès au parcours Bac Maths 2027 est valable jusqu'à la fin des épreuves du baccalauréat 2027. Il s'agit d'un paiement unique, sans abonnement.",
  },
  {
    question: "Y a-t-il une garantie ?",
    answer:
      `Oui. Vous pouvez obtenir le remboursement intégral, sans condition, sur simple demande à ${CONTACT_EMAIL} dans les ${REFUND_WINDOW_DAYS} jours suivant l'achat. Cela ne constitue pas une garantie de note au bac.`,
  },
];

const methodSteps = [
  {
    icon: ClipboardList,
    title: "Diagnostic rapide",
    text: "Commencer par repérer les chapitres solides, les automatismes fragiles et les priorités de révision.",
  },
  {
    icon: Target,
    title: "Chapitres prioritaires",
    text: "Travailler d'abord les notions qui reviennent souvent dans les exercices type bac.",
  },
  {
    icon: BookOpenCheck,
    title: "Exercices guidés",
    text: "Découper le raisonnement en étapes pour savoir comment démarrer, calculer et conclure.",
  },
  {
    icon: CalendarDays,
    title: "Planning de révision",
    text: "Construire des sessions courtes et régulières au lieu d'attendre la dernière semaine.",
  },
  {
    icon: LineChart,
    title: "Progression",
    text: "Suivre les scores, les chapitres travaillés et une note indicative /20 pour se situer.",
  },
];

const chapters = [
  "Suites",
  "Limites",
  "Dérivation et convexité",
  "Fonction logarithme",
  "Primitives et équations différentielles",
  "Intégrales",
  "Probabilités",
  "Loi binomiale",
  "Géométrie dans l'espace",
  "Dénombrement",
];

const chapterProgramClusterLinks: Partial<
  Record<
    string,
    {
      href: string;
      eventName:
        | "click_internal_suites_cluster"
        | "click_internal_limites_cluster"
        | "click_internal_derivation_cluster"
        | "click_internal_logarithme_cluster"
        | "click_internal_integrales_cluster"
        | "click_internal_probabilites_cluster"
        | "click_internal_geometrie_cluster";
      cluster:
        | "suites"
        | "limites"
        | "derivation-convexite"
        | "logarithme"
        | "integrales"
        | "probabilites"
        | "geometrie-espace";
    }
  >
> = {
  Suites: {
    href: "/programme-maths-terminale/suites",
    eventName: "click_internal_suites_cluster",
    cluster: "suites",
  },
  Limites: {
    href: "/programme-maths-terminale/limites",
    eventName: "click_internal_limites_cluster",
    cluster: "limites",
  },
  "Dérivation et convexité": {
    href: "/programme-maths-terminale/derivation-convexite",
    eventName: "click_internal_derivation_cluster",
    cluster: "derivation-convexite",
  },
  "Fonction logarithme": {
    href: "/programme-maths-terminale/fonction-logarithme",
    eventName: "click_internal_logarithme_cluster",
    cluster: "logarithme",
  },
  Intégrales: {
    href: "/programme-maths-terminale/integrales",
    eventName: "click_internal_integrales_cluster",
    cluster: "integrales",
  },
  Probabilités: {
    href: "/programme-maths-terminale/probabilites",
    eventName: "click_internal_probabilites_cluster",
    cluster: "probabilites",
  },
  "Géométrie dans l'espace": {
    href: "/programme-maths-terminale/geometrie-espace",
    eventName: "click_internal_geometrie_cluster",
    cluster: "geometrie-espace",
  },
};

const packItems = [
  "176 questions d'entraînement Terminale",
  "12 exercices guidés, découpés étape par étape",
  "3 sujets type bac dans le Mode Bac",
  "Les mêmes 13 fiches méthodes gratuites, accessibles dans l'espace d'entraînement",
  "Plans de révision sur 7 ou 14 jours",
  "Suivi des sessions, scores et chapitres travaillés",
];

const screenshots = [
  {
    src: "/images/screenshots/sprintmaths-dashboard.png",
    title: "Tableau de bord",
    alt: "Capture mobile SprintMaths pour préparer le Bac Maths 2027 avec progression et Mode Bac Terminale.",
  },
  {
    src: "/images/screenshots/sprintmaths-guided-exercise.png",
    title: "Exercice guidé",
    alt: "Capture mobile SprintMaths d'un exercice type bac guidé étape par étape pour le Bac Maths 2027.",
  },
  {
    src: "/images/screenshots/sprintmaths-score.png",
    title: "Note indicative",
    alt: "Capture mobile SprintMaths montrant une note indicative sur 20 pour suivre la préparation Bac Maths 2027.",
  },
  {
    src: "/images/screenshots/sprintmaths-methods.png",
    title: "Méthodes",
    alt: "Capture mobile SprintMaths d'une fiche méthode de Terminale pour réviser le Bac Maths 2027.",
  },
];

export default function BacMaths2027Page() {
  const stripePaymentLink = PACK_REVISION_EXPRESS_PAYMENT_LINK;
  const stripeHref = stripePaymentLink || `${pagePath}#offre`;
  const stripeTarget = stripePaymentLink ? "_blank" : undefined;
  const stripeRel = stripePaymentLink ? "noopener noreferrer" : undefined;
  const offerEventName = stripePaymentLink
    ? "click_bac2027_stripe"
    : "click_bac2027_offer";

  const baseEventParams = {
    source_page: pagePath,
    offer: "pack_revision_express_bac_2027",
    price: PACK_REVISION_EXPRESS_PRICE,
    currency: "EUR",
  };
  const offerCardCheckout = {
    href: stripeHref,
    target: stripeTarget,
    rel: stripeRel,
    eventName: offerEventName,
    className: "flex min-h-14 w-full items-center justify-center rounded-full bg-blue-900 px-4 py-2 text-center text-base font-semibold text-white shadow-md transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 sm:text-lg",
  } as const;
  const offerCardEventParams = {
    ...baseEventParams,
    destination_page: stripeHref,
    payment_provider: stripePaymentLink ? "stripe" : undefined,
  };
  const offerCardCheckoutLabel = stripePaymentLink
    ? `Acheter le pack — ${PACK_REVISION_EXPRESS_PRICE} € TTC`
    : `Voir le pack — ${PACK_REVISION_EXPRESS_PRICE} € TTC`;
  const planningEventParams = {
    ...baseEventParams,
    lead_magnet: "planning_bac_maths_2027",
    level: "terminale",
  };

  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          productJsonLd(pagePath, {
            price: String(PACK_REVISION_EXPRESS_PRICE),
          }),
          faqJsonLd(faqItems),
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Bac Maths 2027", path: pagePath },
          ]),
        ]}
      />

      <section className="bg-gradient-to-b from-blue-50 via-white to-white px-4 py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-center">
          <div className="min-w-0">
            <p className="mb-4 inline-flex rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-900">
              Conçu par un professeur de mathématiques · Terminale 2026-2027
            </p>
            <h1 className="max-w-4xl text-4xl font-extrabold leading-tight text-slate-950 sm:text-5xl">
              L&apos;alternative structurée au cours particulier en Terminale spécialité maths
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-700">
              15 minutes d&apos;exercices guidés par jour pour préparer le prochain
              contrôle et le Bac Maths 2027 — sans abonnement. Testez
              immédiatement un exercice corrigé étape par étape et le diagnostic
              en 10 questions, gratuitement et sans carte bancaire.
            </p>
            <p className="mt-4 text-sm font-semibold text-slate-600">
              {PACK_REVISION_EXPRESS_PRICE}{" "}€ TTC · Paiement unique · Aucun abonnement ·
              Remboursement intégral sans condition sous {REFUND_WINDOW_DAYS} jours · Accès jusqu&apos;à la fin des épreuves du baccalauréat 2027
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <TrackedLink
                href={stripeHref}
                target={stripeTarget}
                rel={stripeRel}
                eventName={offerEventName}
                eventParams={{
                  ...baseEventParams,
                  destination_page: stripeHref,
                  payment_provider: stripePaymentLink ? "stripe" : undefined,
                  cta_location: "bac2027_hero_primary",
                }}
                className="w-full sm:w-auto"
              >
                <Button size="lg" className="w-full whitespace-normal px-4 text-base sm:w-auto sm:px-8 sm:text-lg">
                  {stripePaymentLink
                    ? `Acheter le pack — ${PACK_REVISION_EXPRESS_PRICE} €`
                    : `Voir le pack — ${PACK_REVISION_EXPRESS_PRICE} €`}
                </Button>
              </TrackedLink>
              <TrackedLink
                href={`${subjectsTypeBacPath}#sujet-corrige-guide`}
                eventName="click_bac2027_exercises"
                eventParams={{
                  ...baseEventParams,
                  destination_page: `${subjectsTypeBacPath}#sujet-corrige-guide`,
                  cta_location: "bac2027_hero_secondary",
                }}
                className="w-full sm:w-auto"
              >
                <Button variant="outline" size="lg" className="w-full whitespace-normal px-4 text-base sm:w-auto sm:px-8 sm:text-lg">
                  Essayer un exercice guidé gratuit (sans CB)
                </Button>
              </TrackedLink>
            </div>
            <TrackedLink
              href="/diagnostic"
              eventName="click_bac2027_diagnostic"
              eventParams={{
                ...baseEventParams,
                destination_page: "/diagnostic",
                cta_location: "bac2027_hero_diagnostic_link",
              }}
              className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-blue-900 hover:underline"
            >
              Commencer par le diagnostic gratuit en 10 questions (sans carte bancaire)
              <ArrowRight className="h-4 w-4" />
            </TrackedLink>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-2 gap-3">
              {screenshots.slice(0, 2).map((screenshot) => (
                <div key={screenshot.src} className="rounded-xl bg-slate-950 p-2">
                  <div className="overflow-hidden rounded-lg bg-white">
                    <Image
                      src={screenshot.src}
                      alt={screenshot.alt}
                      width={390}
                      height={844}
                      className="aspect-[390/844] w-full object-cover object-top"
                      priority={screenshot.title === "Tableau de bord"}
                    />
                  </div>
                  <p className="mt-2 px-1 text-xs font-bold text-white">
                    {screenshot.title}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-blue-50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-blue-950">
                <Smartphone className="h-4 w-4" />
                Entraînement pensé pour téléphone
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                Des sessions courtes pour reprendre une méthode, avancer dans un
                exercice type bac et suivre la progression.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white px-4 py-6">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-3">
          {[
            { value: `${PACK_REVISION_EXPRESS_PRICE} €`, label: "paiement unique, sans abonnement" },
            { value: "176", label: "questions Terminale" },
            { value: "12", label: "exercices guidés pas à pas" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-slate-50 p-4 text-center">
              <p className="text-3xl font-black text-blue-950">{stat.value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-600">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl space-y-16">
          <section className="grid gap-8 lg:grid-cols-[0.85fr_1fr] lg:items-start">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-900">
                Rythme de travail
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                Pourquoi réviser régulièrement pendant l&apos;année ?
              </h2>
              <p className="mt-4 leading-7 text-slate-700">
                Des séances courtes et régulières évitent que les lacunes
                s&apos;accumulent d&apos;un chapitre à l&apos;autre. L&apos;objectif n&apos;est pas de
                tout revoir en une fois, mais de garder un cadre de travail clair
                du premier trimestre jusqu&apos;aux épreuves.
              </p>
              <Link
                href="/preparer-entree-terminale-specialite-maths"
                className="mt-5 inline-flex items-center gap-2 font-bold text-blue-900 hover:underline"
              >
                Voir les prérequis de Première et le programme léger sur 14 jours
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "Repérer les lacunes tôt, avant qu'elles s'accumulent.",
                "Reprendre les méthodes et automatismes essentiels.",
                "Organiser l'année de spécialité maths avec un plan réaliste.",
                "Avancer sur les exercices guidés sans attendre la dernière ligne droite.",
              ].map((item) => (
                <article key={item} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <p className="mt-3 font-semibold leading-6 text-slate-800">
                    {item}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-start">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-900">
                Blocage courant
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                Pourquoi beaucoup d&apos;élèves bloquent devant les exercices type bac
              </h2>
              <div className="mt-4 space-y-4 leading-7 text-slate-700">
                <p>
                  Beaucoup d&apos;élèves connaissent une partie du cours, mais perdent
                  des points parce qu&apos;ils ne savent pas comment démarrer un
                  exercice. Lire une correction ne suffit pas : il faut apprendre
                  les étapes.
                </p>
                <p>
                  En spécialité maths, une question peut demander plusieurs
                  réflexes à la fois : reconnaître la méthode, poser les calculs,
                  justifier proprement et conclure. SprintMaths aide à isoler ces
                  étapes pour rendre l&apos;entraînement plus concret.
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-blue-950 p-6 text-white">
              <GraduationCap className="h-7 w-7 text-blue-200" />
              <h3 className="mt-4 text-2xl font-bold">
                L&apos;objectif : savoir quoi faire au premier brouillon
              </h3>
              <p className="mt-4 leading-7 text-blue-100">
                Avant de chercher la bonne réponse, l&apos;élève apprend à repérer le
                chapitre, choisir l&apos;outil mathématique et avancer sans attendre
                un corrigé guidé final.
              </p>
            </div>
          </section>

          <section>
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-900">
                Méthode
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                La méthode SprintMaths : être guidé étape par étape
              </h2>
              <p className="mt-4 leading-7 text-slate-700">
                SprintMaths organise la préparation autour d&apos;un diagnostic, de
                chapitres prioritaires, d&apos;exercices guidés, de méthodes courtes,
                d&apos;une progression visible et d&apos;une note indicative /20.
              </p>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-5">
              {methodSteps.map((step) => (
                <article key={step.title} className="rounded-xl bg-slate-50 p-5">
                  <step.icon className="h-6 w-6 text-blue-800" />
                  <h3 className="mt-3 text-lg font-bold text-slate-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {step.text}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-900">
                  Programme Terminale
                </p>
                <h2 className="mt-3 text-3xl font-bold text-slate-950">
                  Les chapitres à maîtriser en Terminale
                </h2>
                <p className="mt-4 max-w-3xl leading-7 text-slate-700">
                  Les révisions Bac Maths 2027 doivent couvrir les notions
                  importantes de spécialité maths, sans oublier les chapitres qui
                  mélangent raisonnement, calcul et rédaction.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/programme-maths-terminale"
                  className="inline-flex items-center gap-2 font-bold text-blue-900 hover:underline"
                >
                  Voir le programme Terminale
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <TrackedLink
                  href={subjectsTypeBacPath}
                  eventName="click_internal_subjects_typebac"
                  eventParams={{
                    source_page: pagePath,
                    destination_page: subjectsTypeBacPath,
                    level: "terminale",
                    intent: "sujets_type_bac",
                    cta_location: "bac2027_chapters_subjects",
                  }}
                  className="inline-flex items-center gap-2 font-bold text-blue-900 hover:underline"
                >
                  Voir les sujets type bac guidés
                  <ArrowRight className="h-4 w-4" />
                </TrackedLink>
                <TrackedLink
                  href="/planning-revision-bac-maths"
                  eventName="click_lead_magnet_planning"
                  eventParams={{
                    ...planningEventParams,
                    cta_location: "bac2027_chapters_planning",
                  }}
                  className="inline-flex items-center gap-2 font-bold text-emerald-700 hover:underline"
                >
                  Recevoir le planning 30 jours
                  <ArrowRight className="h-4 w-4" />
                </TrackedLink>
              </div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {chapters.map((chapter) => {
                const clusterLink = chapterProgramClusterLinks[chapter];

                return clusterLink ? (
                  <TrackedLink
                    key={chapter}
                    href={clusterLink.href}
                    eventName={clusterLink.eventName}
                    eventParams={{
                      source_page: pagePath,
                      destination_page: clusterLink.href,
                      cluster: clusterLink.cluster,
                      level: "terminale",
                    }}
                    className="rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-800 shadow-sm hover:border-blue-200 hover:bg-blue-50 hover:text-blue-950"
                  >
                    {chapter}
                  </TrackedLink>
                ) : (
                  <Link
                    key={chapter}
                    href="/programme-maths-terminale"
                    className="rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-800 shadow-sm hover:border-blue-200 hover:bg-blue-50 hover:text-blue-950"
                  >
                    {chapter}
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-8 rounded-2xl bg-slate-50 p-6 sm:p-8 lg:grid-cols-[0.9fr_1fr] lg:items-center">
            <div className="min-w-0">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-900">
                Essai gratuit sans carte bancaire
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                Commencez gratuitement avec 10 questions
              </h2>
              <p className="mt-4 leading-7 text-slate-700">
                Le mini-test vérifie cinq domaines de prérequis, affiche le
                résultat immédiatement et suggère deux priorités maximum pour
                réviser sans se disperser — sans carte bancaire ni création de
                compte.
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <ListChecks className="h-7 w-7 text-blue-800" />
              <h3 className="mt-4 text-2xl font-bold text-slate-950">
                Une première étape gratuite, sans engagement
              </h3>
              <p className="mt-3 leading-7 text-slate-700">
                Utile pour situer le niveau de votre enfant avant le prochain
                contrôle, avec les corrections et des ressources gratuites
                adaptées.
              </p>
              <TrackedLink
                href="/diagnostic"
                eventName="click_bac2027_diagnostic"
                eventParams={{
                  ...baseEventParams,
                  cta_location: "bac2027_diagnostic_section",
                }}
                className="mt-5 block w-full"
              >
                <Button size="lg" className="w-full whitespace-normal px-4 text-base sm:px-8 sm:text-lg">
                  Faire le mini-test gratuit (sans CB)
                </Button>
              </TrackedLink>
            </div>
          </section>

          <section
            id="offre"
            className="relative scroll-mt-20 space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:space-y-8 sm:p-8"
          >
            <OfferViewTracker
              sourcePage={pagePath}
              offer="pack_revision_express_bac_2027"
              price={PACK_REVISION_EXPRESS_PRICE}
              currency="EUR"
              ctaLocation="bac2027_offer_section"
            />
            <div className="mx-auto max-w-lg space-y-2 rounded-2xl border-2 border-blue-900 bg-blue-50 p-3 sm:space-y-3 sm:p-6">
              <h2 className="text-2xl font-bold leading-tight text-slate-950">
                {PACK_REVISION_EXPRESS_LABEL}
              </h2>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-slate-950 sm:text-5xl">
                  {PACK_REVISION_EXPRESS_PRICE} €
                </span>{" "}
                <span className="text-sm font-semibold text-slate-600">TTC</span>
              </div>
              <p className="text-sm text-slate-700">Paiement unique, sans abonnement.</p>
              <p className="text-sm font-bold text-emerald-900">
                Remboursement intégral sans condition sous {REFUND_WINDOW_DAYS} jours.
              </p>
              <p className="flex gap-2 text-sm text-slate-700">
                <CalendarDays className="h-5 w-5 shrink-0 text-blue-800" />
                Accès jusqu&apos;à la fin des épreuves du baccalauréat 2027.
              </p>
              <TrackedLink
                {...offerCardCheckout}
                eventParams={{ ...offerCardEventParams, cta_location: "bac2027_offer_card" }}
              >
                {offerCardCheckoutLabel}
              </TrackedLink>
              <p className="text-center text-xs font-medium text-slate-500">
                Paiement sécurisé par Stripe. Aucun prélèvement récurrent.
              </p>
              <GuaranteeNote sourcePage={pagePath} variant="compact" />
              <div className="border-t border-blue-200/80 pt-3">
                <ShareWithParent
                  sourcePage={pagePath}
                  ctaLocation="bac2027_offer_card_share_parent"
                  align="center"
                />
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_0.65fr] lg:items-start">
              <div className="min-w-0">
                <h3 className="text-2xl font-bold text-slate-950">
                  Ce que contient le Pack Révision Express
                </h3>
                <p className="mt-4 leading-7 text-slate-700">
                  Pour les élèves de Terminale spécialité maths qui veulent
                  reprendre leurs bases, identifier leurs lacunes et réviser
                  avec une méthode de travail structurée.
                </p>
                <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-5">
                  <h4 className="font-bold text-slate-950">À qui s&apos;adresse le pack ?</h4>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
                    <li>Élèves de Terminale spécialité maths.</li>
                    <li>Élèves qui ont des bases fragiles ou manquent de méthode.</li>
                    <li>Élèves autonomes qui veulent réviser régulièrement sans réviser au hasard.</li>
                  </ul>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {packItems.map((item) => (
                    <div key={item} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      <span className="font-semibold text-slate-800">{item}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-sm leading-6 text-slate-600">
                  Ressources d&apos;entraînement créées par SprintMaths, non
                  officielles. Les sujets type bac ne sont pas des annales
                  officielles.
                </p>
              </div>
              <div className="space-y-4">
                <p className="flex gap-2 text-sm text-slate-700">
                  <Smartphone className="h-5 w-5 shrink-0 text-blue-800" />
                  Web app sur téléphone, tablette et ordinateur.
                </p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                  <h3 className="font-bold text-slate-950">Après votre paiement</h3>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
                    <li>Confirmation immédiate par Stripe.</li>
                    <li>Code d&apos;accès envoyé automatiquement par email.</li>
                    <li>Création de l&apos;espace élève depuis la page indiquée.</li>
                    <li>Assistance à {CONTACT_EMAIL} en cas de problème.</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="mx-auto max-w-lg">
              <p className="mb-3 text-center text-xs leading-5 text-slate-500">
                Une question ? <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-blue-900 underline">{CONTACT_EMAIL}</a>
                {" · "}
                <Link href="/cgv" className="font-semibold text-blue-900 underline">CGV</Link>
                {" · "}
                <Link href="/remboursement" className="font-semibold text-blue-900 underline">Remboursement</Link>
              </p>
              <TrackedLink
                {...offerCardCheckout}
                eventParams={{ ...offerCardEventParams, cta_location: "bac2027_offer_card_bas" }}
              >
                {offerCardCheckoutLabel}
              </TrackedLink>
            </div>
          </section>

          <section>
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-900">
                Preuves réelles
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                Découvrez un extrait avant d&apos;acheter
              </h2>
              <p className="mt-4 leading-7 text-slate-700">
                Ces captures montrent le produit réellement livré : tableau de
                bord, exercice guidé, note indicative et fiche méthode. Vous
                pouvez aussi consulter un sujet corrigé gratuit avant de décider.
              </p>
              <TrackedLink
                href={`${subjectsTypeBacPath}#sujet-corrige-guide`}
                eventName="click_bac2027_exercises"
                eventParams={{
                  ...baseEventParams,
                  destination_page: `${subjectsTypeBacPath}#sujet-corrige-guide`,
                  cta_location: "bac2027_proof_excerpt",
                }}
                className="mt-5 inline-flex"
              >
                <Button variant="outline">Voir un sujet corrigé gratuit</Button>
              </TrackedLink>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {screenshots.map((screenshot) => (
                <article key={screenshot.src} className="rounded-2xl bg-slate-950 p-3 shadow-xl">
                  <div className="overflow-hidden rounded-xl bg-white">
                    <Image
                      src={screenshot.src}
                      alt={screenshot.alt}
                      width={390}
                      height={844}
                      className="aspect-[390/844] w-full object-cover object-top"
                    />
                  </div>
                  <p className="mt-3 flex items-center gap-2 px-1 text-sm font-bold text-white">
                    <Smartphone className="h-4 w-4 text-blue-200" />
                    {screenshot.title}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-8 lg:grid-cols-[0.9fr_1fr] lg:items-start">
            <div className="rounded-2xl bg-blue-950 p-6 text-white">
              <Target className="h-7 w-7 text-blue-200" />
              <h2 className="mt-4 text-3xl font-bold">
                Pour les parents : aider sans refaire le cours à sa place
              </h2>
              <p className="mt-4 leading-7 text-blue-100">
                Votre enfant bloque en maths ou perd des points en contrôle ?
                Avant d&apos;engager un budget de cours particuliers, SprintMaths
                installe une routine autonome de 15 minutes par jour : quoi
                travailler, dans quel ordre et comment rédiger étape par étape.
              </p>
              <TrackedLink
                href="/alternative-cours-particulier-maths-terminale"
                eventName="click_parent_pillar"
                eventParams={{
                  source_page: pagePath,
                  cta_location: "bac2027_parent_pillar",
                }}
                className="mt-4 inline-block font-semibold text-white underline underline-offset-4 hover:text-blue-200"
              >
                Cours particulier ou entraînement guidé : comparer
              </TrackedLink>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "Un cadre structuré de 15 min/jour avant chaque contrôle et le Bac 2027.",
                "Des chapitres visibles pour suivre l'effort sans refaire le cours.",
                "Un paiement unique sans abonnement, avec code d'accès simple à transmettre.",
                `Un remboursement intégral sans condition, sur simple demande dans les ${REFUND_WINDOW_DAYS} jours suivant l'achat.`,
              ].map((item) => (
                <article key={item} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <p className="mt-3 font-semibold leading-6 text-slate-800">
                    {item}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section
            id="transparence"
            className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8"
          >
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-blue-900">
                <ShieldCheck className="h-4 w-4" />
                Méthode et transparence
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                Conçu par un professeur de mathématiques — sans promesse exagérée
              </h2>
              <p className="mt-4 leading-7 text-slate-700">
                Avant de confier les révisions de votre enfant à un outil en
                ligne, vous devez savoir exactement ce qu&apos;il propose et ce
                qu&apos;il ne prétend pas faire.
              </p>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">
                  Conçu par un professeur de mathématiques
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Les contenus, les fiches méthodes et les exercices guidés sont
                  conçus par un professeur de mathématiques et alignés sur le
                  programme officiel de Terminale spécialité mathématiques (BO
                  spécial n°8).
                </p>
              </article>
              <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">
                  Exercices et corrections vérifiés méthodiquement
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Chaque exercice guidé suit la démarche attendue en devoir
                  surveillé et au bac : identifier la méthode, poser le calcul,
                  justifier rigoureusement et conclure.
                </p>
              </article>
              <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">
                  Entraînement actif pas à pas, pas de vidéos passives
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  SprintMaths ne propose ni vidéos longues ni tchat en direct,
                  mais un entraînement actif en autonomie. Il complète le cours
                  du lycée sans remplacer un professeur ni garantir une note au
                  bac.
                </p>
              </article>
              <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">
                  Zéro faux avis et programme pilote gratuit
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Nous n&apos;affichons aucun témoignage inventé. Un programme
                  pilote gratuit est ouvert aux familles de Terminale spécialité
                  maths qui souhaitent tester SprintMaths et partager un retour
                  authentique :{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=Programme%20pilote%20SprintMaths`}
                    className="font-semibold text-blue-900 underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </article>
            </div>
          </section>

          <StageTeaser
            topicLabel="Compléter le pack par le stage Bac blanc en direct"
            topicFocus="Pour aborder le bac blanc en direct avec un professeur : fonctions (dérivation, exponentielle, logarithme), suites, probabilités, lecture d’un sujet, rédaction attendue et questions des élèves."
            sourcePage={pagePath}
            ctaLocation="bac_maths_2027"
          />

          <TeacherOffersBlock
            sourcePage={pagePath}
            ctaLocation="bac2027_avec_professeur"
            offers={["copie"]}
            className="!px-0"
          />

          <FaqAccordion items={faqItems} sourcePage={pagePath} />

          <section className="rounded-2xl bg-blue-950 p-8 text-center text-white">
            <h2 className="text-3xl font-bold">
              Offrez à votre enfant un cadre clair pour sa Terminale maths
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-blue-100">
              Conçu par un professeur de mathématiques, le Pack Révision Express
              réunit les questions, méthodes, exercices guidés et sujets type
              bac dans une seule web app, sans abonnement.
            </p>
            <p className="mt-4 text-sm text-blue-200">
              {PACK_REVISION_EXPRESS_PRICE}{" "}€ TTC · Paiement unique · Aucun abonnement ·
              Remboursement intégral sans condition sous {REFUND_WINDOW_DAYS} jours · Accès jusqu&apos;à la fin des épreuves du baccalauréat 2027
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <TrackedLink
                href={stripeHref}
                target={stripeTarget}
                rel={stripeRel}
                eventName={offerEventName}
                eventParams={{
                  ...baseEventParams,
                  destination_page: stripeHref,
                  payment_provider: stripePaymentLink ? "stripe" : undefined,
                  cta_location: "bac2027_final_primary",
                }}
                className="w-full sm:w-auto"
              >
                <Button variant="secondary" size="lg" className="w-full whitespace-normal px-4 text-base sm:w-auto sm:px-8 sm:text-lg">
                  {stripePaymentLink
                    ? `Acheter le pack — ${PACK_REVISION_EXPRESS_PRICE} €`
                    : `Voir le pack — ${PACK_REVISION_EXPRESS_PRICE} €`}
                </Button>
              </TrackedLink>
              <TrackedLink
                href={`${subjectsTypeBacPath}#sujet-corrige-guide`}
                eventName="click_bac2027_exercises"
                eventParams={{
                  ...baseEventParams,
                  destination_page: `${subjectsTypeBacPath}#sujet-corrige-guide`,
                  cta_location: "bac2027_final_secondary",
                }}
                className="w-full sm:w-auto"
              >
                <Button variant="outline" size="lg" className="w-full whitespace-normal px-4 text-base sm:w-auto sm:px-8 sm:text-lg">
                  Essayer un extrait gratuit (sans CB)
                </Button>
              </TrackedLink>
            </div>
          </section>

          <section className="rounded-2xl border border-dashed border-blue-200 bg-blue-50 p-6">
            <h2 className="text-2xl font-bold text-slate-950">
              Planning 30 jours gratuit par email
            </h2>
            <p className="mt-3 leading-7 text-slate-700">
              Recevez un planning de révision Bac Maths 2027 sur 30 jours :
              chapitres prioritaires, exercices type bac et méthode de travail
              sans créer de compte.
            </p>
            <TrackedLink
              href="/planning-revision-bac-maths"
              eventName="click_lead_magnet_planning"
              eventParams={{
                ...planningEventParams,
                cta_location: "bac2027_final_planning",
              }}
              className="mt-5 inline-flex"
            >
              <Button>
                Recevoir le planning 30 jours
              </Button>
            </TrackedLink>
          </section>

          <section>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-900">
              Repères officiels
            </p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">
              Comprendre le cadre du Bac Maths 2027
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                {
                  href: "/programme-maths-terminale",
                  title: "Programme 2026-2027",
                  text: "Les chapitres réellement applicables en Terminale et leurs liens.",
                },
                {
                  href: "/coefficient-specialite-maths-bac-2027",
                  title: "Coefficient de la spécialité",
                  text: "Le coefficient 16, les points pondérés et les différents cas en mathématiques.",
                },
                {
                  href: "/calculatrice-bac-maths-2027",
                  title: "Calculatrice et mode examen",
                  text: "La règle officielle, la mention du sujet et le matériel conforme.",
                },
              ].map((resource) => (
                <Link
                  key={resource.href}
                  href={resource.href}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300 hover:bg-blue-50"
                >
                  <h3 className="text-xl font-bold text-blue-950">{resource.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{resource.text}</p>
                </Link>
              ))}
            </div>
          </section>

          <InternalLinks
            currentPath={pagePath}
            title="Continuer les révisions Bac Maths"
          />
        </div>
      </section>
    </SeoPageLayout>
  );
}
