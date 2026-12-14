import type { Metadata } from "next";
import Link from "next/link";
import { GuaranteeNote } from "@/components/marketing/GuaranteeNote";
import { TerminaleOffer } from "@/components/marketing/TerminaleOffer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LegalFooterLinks } from "@/components/legal/LegalFooterLinks";
import { OfferViewTracker } from "@/components/tracking/OfferViewTracker";
import { TrackedLink } from "@/components/tracking/TrackedLink";
import { CheckCircle2, BrainCircuit, Target, TrendingUp, GraduationCap, BookOpen, School, CalendarCheck, ClipboardList } from "lucide-react";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_OFFER_ID,
  PACK_REVISION_EXPRESS_PAYMENT_LINK,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import {
  isPremiereSaleOpen,
  PACK_PREMIERE_EXAM_DATE_LABEL,
  PACK_PREMIERE_OFFER_ID,
  PACK_PREMIERE_PATH,
  PACK_PREMIERE_PAYMENT_LINK,
  PACK_PREMIERE_PRICE,
} from "@/lib/premiereOffer";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { PackFooterLinks } from "@/components/marketing/PackFooterLinks";
import { TeacherOffersBlock } from "@/components/marketing/TeacherOffersBlock";

const premiereSaleOpen = isPremiereSaleOpen();

const homeDescription = premiereSaleOpen
  ? `Réviser les maths du brevet au bac : mini-test gratuit de 10 questions, méthodes et exercices par chapitre, et deux packs d’entraînement en option : Pack Première (épreuve anticipée, ${PACK_PREMIERE_PRICE} €) et Pack Terminale (${PACK_REVISION_EXPRESS_PRICE} €).`
  : "Réviser les maths du brevet au bac : mini-test gratuit de 10 questions, méthodes et exercices par chapitre, pack d'entraînement Terminale en option.";
const homeOgDescription = premiereSaleOpen
  ? `Mini-test gratuit, méthodes, exercices ciblés et programme par chapitre pour préparer le brevet, le bac de Première et le bac Terminale, avec deux packs d’entraînement en option : Première spécialité (épreuve anticipée) et Terminale spécialité, ${PACK_PREMIERE_PRICE} € et ${PACK_REVISION_EXPRESS_PRICE} € en paiement unique.`
  : "Mini-test gratuit, méthodes, exercices ciblés et programme par chapitre pour préparer le brevet, le bac de Première et le bac Terminale, avec un pack d'entraînement Terminale en option.";

export const metadata: Metadata = {
  title: {
    absolute: "SprintMaths | Réviser le brevet et le bac de maths",
  },
  description: homeDescription,
  alternates: {
    canonical: absoluteUrl("/"),
  },
  openGraph: {
    title: "SprintMaths | Réviser le brevet et le bac de maths",
    description: homeOgDescription,
    url: absoluteUrl("/"),
    siteName: SITE_NAME,
    locale: "fr_FR",
    type: "website",
  },
};

export default function Home() {
  const stripePaymentLink = PACK_REVISION_EXPRESS_PAYMENT_LINK;
  const diagnosticClickParams = { source_page: "/" };
  const checkoutParams = {
    source_page: "/",
    offer: PACK_REVISION_EXPRESS_OFFER_ID,
    price: PACK_REVISION_EXPRESS_PRICE,
    currency: "EUR",
    payment_provider: "stripe",
  };

  const premiereCheckoutParams = {
    source_page: "/",
    offer: PACK_PREMIERE_OFFER_ID,
    level: "premiere",
    price: PACK_PREMIERE_PRICE,
    currency: "EUR",
    payment_provider: "stripe",
  };
  const premiereLinkClassName =
    "flex min-h-14 w-full items-center justify-center rounded-full bg-indigo-800 px-4 py-2 text-center text-lg font-semibold text-white shadow-md transition-colors hover:bg-indigo-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800";
  const premiereSecondaryClassName =
    "flex min-h-11 w-full items-center justify-center rounded-full border border-indigo-300 bg-white px-4 py-2 text-center text-sm font-bold text-indigo-950 transition-colors hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800";

  const pricingCheckout = {
    href: stripePaymentLink,
    target: "_blank",
    rel: "noopener noreferrer",
    className: "flex min-h-14 w-full items-center justify-center rounded-full bg-blue-900 px-4 py-2 text-center text-lg font-semibold text-white shadow-md transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900",
    eventName: "click_bac2027_stripe" as const,
  };
  const pricingCheckoutLabel = `Accéder au pack à ${PACK_REVISION_EXPRESS_PRICE} €`;
  const premiereCheckoutLabel = `Accéder au pack à ${PACK_PREMIERE_PRICE} €`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-900 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="font-bold text-xl text-blue-900">SprintMaths</span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <Link href="/connexion" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Se connecter
            </Link>
            <TrackedLink
              href="/diagnostic"
              eventName="click_diagnostic"
              eventParams={{
                ...diagnosticClickParams,
                cta_location: "home_header",
              }}
            >
              <Button size="sm" className="hidden sm:flex">
                Essai gratuit (10 questions)
              </Button>
            </TrackedLink>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-4 pt-10 pb-6 text-center bg-gradient-to-b from-blue-50 to-white sm:pt-16">
          <div className="container mx-auto max-w-4xl">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-4 leading-tight">
              L&apos;alternative structurée au cours particulier en{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-violet-600">
                Terminale spécialité maths
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-slate-600 sm:text-xl">
              Révisez le prochain contrôle et le Bac Maths 2027 avec des séances guidées de 15 minutes.
            </p>
            {premiereSaleOpen && (
              <p className="mx-auto mt-3 max-w-2xl text-base text-slate-700">
                Élève de Première ?{" "}
                <TrackedLink
                  href={PACK_PREMIERE_PATH}
                  eventName="click_pack_premiere_offer"
                  eventParams={{
                    source_page: "/",
                    offer: PACK_PREMIERE_OFFER_ID,
                    level: "premiere",
                    destination_page: PACK_PREMIERE_PATH,
                    cta_location: "home_hero_pack_premiere",
                  }}
                  className="font-semibold text-indigo-900 underline underline-offset-4 hover:text-indigo-700"
                >
                  Le Pack Première prépare l’épreuve anticipée du {PACK_PREMIERE_EXAM_DATE_LABEL}
                </TrackedLink>
                .
              </p>
            )}
          </div>
        </section>

        <TerminaleOffer
          sourcePage="/"
          ctaLocation="accueil_offre_haut"
          context="Organise tes révisions de Terminale spécialité maths autour des chapitres à revoir."
        />

        <TeacherOffersBlock sourcePage="/" ctaLocation="accueil_avec_professeur" offers={["stage", "copie"]} />

        {/* SEO Internal Links Section */}
        <section className="px-4 py-16 bg-white">
          <div className="container mx-auto max-w-5xl">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900">Révisions par objectif</h2>
              <p className="mt-3 text-slate-600 text-lg">
                Choisissez le parcours adapté à l’examen préparé : Brevet, épreuve
                anticipée de Première ou bac de Terminale spécialité maths.
              </p>
            </div>
            <div className="mb-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border-emerald-200 bg-emerald-50/50">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">Gratuit, sans compte</h3>
                  <p className="mt-2 text-slate-700">
                    Le mini-test de 10 questions affiche tout de suite le
                    score, cinq sous-scores et les corrections, sans email.
                    Les programmes par chapitre, les fiches méthodes et les
                    sujets corrigés publiés sur le site se lisent librement ;
                    le planning sur 30 jours est gratuit lui aussi.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-blue-200 bg-blue-50/50">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">Pack Terminale, facultatif</h3>
                  <p className="mt-2 text-slate-700">
                    Réservé à la Terminale spécialité maths : questions
                    d’entraînement, exercices guidés étape par étape, sujets
                    type bac dans le Mode Bac, plans de révision et suivi de
                    progression, pour {PACK_REVISION_EXPRESS_PRICE} € en
                    paiement unique. Il ne couvre pas le Brevet.
                  </p>
                  <p className="mt-3">
                    <TrackedLink
                      href="/bac-maths-2027"
                      eventName="click_bac2027_offer"
                      eventParams={{
                        source_page: "/",
                        offer: PACK_REVISION_EXPRESS_OFFER_ID,
                        level: "terminale",
                        destination_page: "/bac-maths-2027",
                        cta_location: "home_objectif_pack_terminale",
                      }}
                      className="font-semibold text-blue-900 underline underline-offset-4 hover:text-blue-700"
                    >
                      Voir le Pack Terminale
                    </TrackedLink>
                  </p>
                </CardContent>
              </Card>
              <Card className="border-indigo-200 bg-indigo-50/50">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">Pack Première, facultatif</h3>
                  <p className="mt-2 text-slate-700">
                    {premiereSaleOpen
                      ? `Réservé à la Première générale spécialité maths : 6 exercices guidés pas à pas et 2 sujets blancs complets inédits au format 2027, pour l’épreuve anticipée du ${PACK_PREMIERE_EXAM_DATE_LABEL}, pour ${PACK_PREMIERE_PRICE} € en paiement unique.`
                      : `Réservé à la Première générale spécialité maths, pour l’épreuve anticipée du ${PACK_PREMIERE_EXAM_DATE_LABEL} : ouverture imminente.`}{" "}
                    Les 50 automatismes et le sujet blanc n° 1 restent gratuits.
                    Il ne couvre pas le Brevet, qui n’a pas de pack payant.
                  </p>
                  <p className="mt-3">
                    <TrackedLink
                      href={PACK_PREMIERE_PATH}
                      eventName="click_pack_premiere_offer"
                      eventParams={{
                        source_page: "/",
                        offer: PACK_PREMIERE_OFFER_ID,
                        level: "premiere",
                        destination_page: PACK_PREMIERE_PATH,
                        cta_location: "home_objectif_pack_premiere",
                      }}
                      className="font-semibold text-indigo-900 underline underline-offset-4 hover:text-indigo-700"
                    >
                      Voir le Pack Première
                    </TrackedLink>
                  </p>
                </CardContent>
              </Card>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  href: "/bac-maths-2027",
                  icon: GraduationCap,
                  title: "Bac Maths 2027",
                  text: "Diagnostic, planning, exercices type bac guidés et Pack Révision Express pour la Terminale.",
                },
                {
                  href: "/preparer-entree-terminale-specialite-maths",
                  icon: BookOpen,
                  title: "Prérequis pour la Terminale",
                  text: "Les bases de Première à reprendre quand un chapitre de Terminale bloque en cours d'année, avec un programme de remise à niveau sur 14 jours.",
                },
                {
                  href: "/planning-revision-bac-maths",
                  icon: CalendarCheck,
                  title: "Planning gratuit",
                  text: "Un planning Bac Maths 2027 sur 30 jours pour organiser les chapitres et les entraînements.",
                },
                {
                  href: "/exercices-type-bac-maths-terminale",
                  icon: Target,
                  title: "Exercices type bac",
                  text: "Des exercices guidés étape par étape pour apprendre à démarrer et conclure un raisonnement.",
                },
                {
                  href: "/sujets-type-bac-maths-terminale",
                  icon: ClipboardList,
                  title: "Sujets type bac",
                  text: "Des sujets type Bac Maths Terminale avec corrigé guidé pour s'entraîner sans les confondre avec des annales officielles.",
                },
                {
                  href: "/bac-terminale-maths",
                  icon: GraduationCap,
                  title: "Bac Terminale",
                  text: "Exercices guidés type bac, méthodes Terminale, programme par chapitre et plan de révision.",
                },
                {
                  href: "/bac-premiere-maths",
                  icon: BookOpen,
                  title: "Bac Première",
                  text: "Automatismes, fonctions, second degré, dérivation, probabilités et sessions ciblées, avec le Pack Première pour l’épreuve anticipée.",
                },
                {
                  href: "/brevet-maths",
                  icon: School,
                  title: "Brevet",
                  text: "Fractions, équations, fonctions, géométrie, Pythagore, Thalès et progression par chapitre.",
                },
                {
                  href: "/annales-bac-maths-terminale",
                  icon: ClipboardList,
                  title: "Annales du bac de maths corrigées",
                  text: "Les sujets officiels et leurs corrigés, classés par session.",
                },
                {
                  href: "/annales-bac-maths-par-chapitre",
                  icon: BookOpen,
                  title: "Annales classées par chapitre",
                  text: "Les exercices des sujets de Métropole 2024, 2025 et 2026, regroupés par thème.",
                },
              ].map((item) => (
                <Link key={item.href} href={item.href} className="group block">
                  <Card className="h-full border-slate-200 transition-colors group-hover:border-blue-200 group-hover:bg-blue-50/40">
                    <CardContent className="p-6">
                      <item.icon className="h-7 w-7 text-blue-800" />
                      <h3 className="mt-4 text-xl font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-2 text-slate-600">{item.text}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="px-4 py-20 bg-white">
          <div className="container mx-auto max-w-5xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Pourquoi les maths bloquent votre enfant ?</h2>
              <p className="text-slate-600 text-lg">Les méthodes classiques ne sont pas toujours adaptées à leur rythme.</p>
            </div>
            <div className="grid sm:grid-cols-3 gap-8">
              <Card className="bg-slate-50 border-none shadow-none">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                    <Target className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-xl mb-2">Lacunes invisibles</h3>
                  <p className="text-slate-600">Difficile de savoir exactement ce qui bloque sans une analyse précise des erreurs passées.</p>
                </CardContent>
              </Card>
              <Card className="bg-slate-50 border-none shadow-none">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-4">
                    <BrainCircuit className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-xl mb-2">Manque de méthode</h3>
                  <p className="text-slate-600">Comprendre le cours c&apos;est bien, savoir l&apos;appliquer face à un exercice d&apos;examen c&apos;est mieux.</p>
                </CardContent>
              </Card>
              <Card className="bg-slate-50 border-none shadow-none">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mb-4">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-xl mb-2">Perte de motivation</h3>
                  <p className="text-slate-600">Des révisions trop longues et non ciblées finissent par décourager l&apos;élève.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Solution Section */}
        <section className="px-4 py-20 bg-blue-900 text-white rounded-3xl mx-2 sm:mx-8 my-8">
          <div className="container mx-auto max-w-4xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-200 mb-3">
              Conçu par un professeur de mathématiques
            </p>
            <h2 className="text-3xl font-bold mb-12">La méthode SprintMaths en 3 étapes</h2>
            <div className="grid sm:grid-cols-3 gap-8">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-blue-800 rounded-full flex items-center justify-center text-2xl font-bold mb-4">1</div>
                <h3 className="text-xl font-bold mb-2">Essai gratuit sans CB</h3>
                <p className="text-blue-200">Un mini-test de 10 questions repère les priorités de votre enfant sur cinq domaines clés, avec corrections immédiates.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-blue-800 rounded-full flex items-center justify-center text-2xl font-bold mb-4">2</div>
                <h3 className="text-xl font-bold mb-2">15 minutes par jour</h3>
                <p className="text-blue-200">Des sessions courtes d&apos;exercices guidés étape par étape avant le prochain contrôle et le Bac, pour garder le rythme sans décrocher.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-blue-800 rounded-full flex items-center justify-center text-2xl font-bold mb-4">3</div>
                <h3 className="text-xl font-bold mb-2">Progression visible</h3>
                <p className="text-blue-200">Scores par chapitre, exercices travaillés et repère indicatif /20 pour suivre les révisions en autonomie jusqu&apos;à l&apos;examen.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Preview Section */}
        <section className="px-4 py-20 bg-white">
          <div className="container mx-auto max-w-5xl">
            <div className="flex flex-col md:flex-row items-center gap-12">
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-slate-900 mb-6">Conçu pour l&apos;attention des élèves</h2>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                    <span className="text-slate-700 text-lg">Format mobile-first adapté à leurs usages</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                    <span className="text-slate-700 text-lg">Corrections expliquées pas-à-pas</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                    <span className="text-slate-700 text-lg">Zéro distraction, focus total sur les révisions</span>
                  </li>
                </ul>
              </div>
              <div className="flex-1 w-full max-w-xs mx-auto">
                <div className="relative mx-auto border-gray-800 dark:border-gray-800 bg-gray-800 border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-xl">
                  <div className="w-[148px] h-[18px] bg-gray-800 top-0 rounded-b-[1rem] left-1/2 -translate-x-1/2 absolute"></div>
                  <div className="h-[46px] w-[3px] bg-gray-800 absolute -left-[17px] top-[124px] rounded-l-lg"></div>
                  <div className="h-[46px] w-[3px] bg-gray-800 absolute -left-[17px] top-[178px] rounded-l-lg"></div>
                  <div className="h-[64px] w-[3px] bg-gray-800 absolute -right-[17px] top-[142px] rounded-r-lg"></div>
                  <div className="rounded-[2rem] overflow-hidden w-[272px] h-[572px] bg-white flex flex-col pt-8 px-4">
                    <div className="w-full bg-blue-50 rounded-xl p-4 mb-4">
                      <div className="font-bold text-blue-900 mb-1">Session du jour</div>
                      <div className="text-sm text-blue-700">Fractions & Équations</div>
                    </div>
                    <div className="space-y-3">
                      <div className="w-full h-24 bg-slate-100 rounded-xl flex items-center justify-center">
                        <span className="text-slate-400 font-medium">Question 1/5</span>
                      </div>
                      <div className="w-full h-12 bg-slate-100 rounded-xl"></div>
                      <div className="w-full h-12 bg-slate-100 rounded-xl"></div>
                      <div className="w-full h-12 bg-blue-600 rounded-xl mt-4 flex items-center justify-center">
                        <span className="text-white font-bold">Valider</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section : les deux packs côte à côte (empilés sur mobile, Terminale d’abord) */}
        <section id="pricing" className="relative scroll-mt-20 bg-slate-50 px-4 pb-20">
          <div className="mx-auto grid max-w-5xl items-stretch gap-6 md:grid-cols-2">
          <OfferViewTracker
            sourcePage="/"
            offer={PACK_REVISION_EXPRESS_OFFER_ID}
            price={PACK_REVISION_EXPRESS_PRICE}
            currency="EUR"
            ctaLocation="home_pricing"
          />
          <Card className="h-full border-2 border-blue-900 shadow-xl">
            <CardContent className="space-y-3 p-4 text-center sm:p-8">
              <h2 className="text-2xl font-bold leading-tight text-slate-900">{PACK_REVISION_EXPRESS_LABEL}</h2>
              <p className="text-sm font-semibold text-blue-900">Terminale spécialité maths · Bac 2027</p>
              <p className="text-5xl font-extrabold text-slate-900">{PACK_REVISION_EXPRESS_PRICE} €</p>
              <p className="text-sm font-medium text-slate-600">Paiement unique, sans abonnement.</p>
              <p className="text-sm font-bold text-emerald-900">
                Remboursement intégral sans condition sous {REFUND_WINDOW_DAYS} jours.
              </p>
              <p className="text-sm text-slate-600">
                Accès jusqu&apos;à la fin des épreuves du baccalauréat 2027.
              </p>
              {stripePaymentLink ? (
                <>
                  <TrackedLink
                    {...pricingCheckout}
                    eventParams={{ ...checkoutParams, cta_location: "home_pricing" }}
                  >
                    {pricingCheckoutLabel}
                  </TrackedLink>
                  <p className="text-xs font-medium text-slate-500">
                    Paiement sécurisé par Stripe. Paiement unique, sans abonnement.
                  </p>
                </>
              ) : (
                <TrackedLink
                  href="/diagnostic"
                  className="w-full block"
                  eventName="click_diagnostic"
                  eventParams={{
                    ...diagnosticClickParams,
                    cta_location: "home_pricing_fallback",
                  }}
                >
                  <Button size="lg" className="w-full text-lg h-14">
                    Faire le mini-test gratuit
                  </Button>
                </TrackedLink>
              )}

              <GuaranteeNote sourcePage="/" variant="compact" />

              <div className="space-y-4 border-t border-slate-200 pt-4">
                <p className="text-slate-600">
                  Conçu par un professeur de mathématiques pour accompagner votre enfant avant chaque contrôle et jusqu&apos;au Bac : {PACK_REVISION_EXPRESS_PRICE} € en paiement unique, sans abonnement.
                </p>
                <ul className="space-y-4 text-left">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>Conçu par un professeur de mathématiques, aligné sur le programme officiel BO</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>Routine de 15 min/jour avec plans 7 ou 14 jours avant chaque contrôle et le Bac</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>Exercices guidés étape par étape et corrections détaillées</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>Accessible sur téléphone, tablette et PC</span>
                  </li>
                </ul>
              </div>

              {stripePaymentLink && (
                <TrackedLink
                  {...pricingCheckout}
                  eventParams={{ ...checkoutParams, cta_location: "home_pricing_bas" }}
                >
                  {pricingCheckoutLabel}
                </TrackedLink>
              )}
            </CardContent>
          </Card>

          <Card className="relative h-full border-2 border-indigo-800 shadow-xl">
            <OfferViewTracker
              sourcePage="/"
              offer={PACK_PREMIERE_OFFER_ID}
              price={PACK_PREMIERE_PRICE}
              currency="EUR"
              ctaLocation="home_pricing_premiere"
            />
            <CardContent className="space-y-3 p-4 text-center sm:p-8">
              <h2 className="text-2xl font-bold leading-tight text-slate-900">Pack Première spécialité</h2>
              <p className="text-sm font-semibold text-indigo-900">
                Épreuve anticipée de maths · {PACK_PREMIERE_EXAM_DATE_LABEL}
              </p>
              <p className="text-5xl font-extrabold text-slate-900">{PACK_PREMIERE_PRICE} €</p>
              <p className="text-sm font-medium text-slate-600">Paiement unique, sans abonnement.</p>
              <p className="text-sm font-bold text-emerald-900">
                Remboursement intégral sans condition sous {REFUND_WINDOW_DAYS} jours.
              </p>
              <p className="text-sm text-slate-600">
                Accès jusqu&apos;à la fin de l&apos;épreuve anticipée ({PACK_PREMIERE_EXAM_DATE_LABEL}).
              </p>
              {premiereSaleOpen && (
                <>
                  <TrackedLink
                    href={PACK_PREMIERE_PAYMENT_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    eventName="click_pack_premiere_stripe"
                    eventParams={{
                      ...premiereCheckoutParams,
                      destination_page: "stripe_checkout",
                      cta_location: "home_pricing_premiere",
                    }}
                    className={premiereLinkClassName}
                  >
                    {premiereCheckoutLabel}
                  </TrackedLink>
                  <p className="text-xs font-medium text-slate-500">
                    Paiement sécurisé par Stripe. Paiement unique, sans abonnement.
                  </p>
                </>
              )}
              <TrackedLink
                href={PACK_PREMIERE_PATH}
                eventName="click_pack_premiere_offer"
                eventParams={{
                  source_page: "/",
                  offer: PACK_PREMIERE_OFFER_ID,
                  level: "premiere",
                  destination_page: PACK_PREMIERE_PATH,
                  cta_location: "home_pricing_premiere_detail",
                }}
                className={premiereSaleOpen ? premiereSecondaryClassName : premiereLinkClassName}
              >
                {premiereSaleOpen ? "Voir le détail du Pack Première" : "Voir le Pack Première (ouverture imminente)"}
              </TrackedLink>

              <GuaranteeNote offer="premiere" sourcePage="/" variant="compact" />

              <div className="space-y-4 border-t border-slate-200 pt-4">
                <p className="text-slate-600">
                  Conçu par un professeur de mathématiques pour la Première générale spécialité maths. Aucune garantie de note ; le Brevet n&apos;a pas de pack payant.
                </p>
                <ul className="space-y-4 text-left">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>6 exercices guidés pas à pas (30 étapes), avec 2 indices progressifs par étape</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>2 sujets blancs complets et inédits (n° 2 et n° 3) au format 2027, avec corrigés et barème sur 20</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>Les 50 automatismes et le sujet blanc n° 1 restent gratuits, sans compte : à essayer avant d&apos;acheter</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
          </div>
        </section>

        <section id="transparence" className="px-4 py-12 bg-slate-50">
          <div className="container mx-auto max-w-3xl">
            <h2 className="text-2xl font-bold text-slate-900">Méthode et transparence</h2>
            <p className="mt-4 text-slate-700">
              Conçu par un professeur de mathématiques, SprintMaths propose un
              entraînement autonome aligné sur le programme officiel de Terminale
              spécialité mathématiques (BO spécial n°8), à raison d’environ
              15 minutes par jour. Le Mode « Prochain contrôle (7j) » permet de
              préparer un chapitre et une date de contrôle depuis le plan de révision.
            </p>
            <p className="mt-3 text-slate-700">
              Les exercices guidés complètent le cours du lycée sans remplacer
              un accompagnement individuel ni garantir une note. La cohorte pilote
              gratuite recueille des retours authentiques : aucun avis inventé
              n’est affiché.
            </p>
            <p className="mt-3 text-slate-700">
              Vous hésitez avec des cours particuliers ?{" "}
              <TrackedLink
                href="/alternative-cours-particulier-maths-terminale"
                eventName="click_parent_pillar"
                eventParams={{
                  source_page: "/",
                  cta_location: "home_parent_pillar",
                }}
                className="font-semibold text-blue-900 underline underline-offset-4 hover:text-blue-700"
              >
                Cours particulier ou entraînement guidé : comparer
              </TrackedLink>
            </p>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="px-4 py-20 bg-white">
          <div className="container mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Questions fréquentes</h2>
            <div className="space-y-6">
              {[
                { q: "Mon enfant est très en difficulté, est-ce adapté ?", a: "SprintMaths est conçu par un professeur de mathématiques pour installer une méthode d'entraînement autonome. Le mini-test gratuit de 10 questions (sans carte bancaire) donne un premier repère sur cinq domaines et propose des ressources gratuites pour les points à consolider. L'outil complète le cours du lycée sans remplacer l'accompagnement individualisé d'un professeur." },
                { q: "Dois-je payer un abonnement tous les mois ?", a: `Non. Le Pack Révision Express Bac Maths 2027 (Terminale) coûte ${PACK_REVISION_EXPRESS_PRICE} € en paiement unique, sans abonnement.${premiereSaleOpen ? ` Le Pack Première (épreuve anticipée) coûte ${PACK_PREMIERE_PRICE} € en paiement unique, lui aussi sans abonnement.` : ""} Le remboursement intégral est possible sans condition, sur simple demande dans les ${REFUND_WINDOW_DAYS} jours suivant l'achat.` },
                { q: "Quel pack choisir : Première ou Terminale ?", a: premiereSaleOpen ? "Le Pack Première prépare l'épreuve anticipée de mathématiques de la Première générale spécialité maths. Le Pack Terminale prépare le bac de Terminale spécialité maths. Le Brevet n'a pas de pack payant : le mini-test et les ressources gratuites restent accessibles sans compte." : "Le Pack Terminale prépare le bac de Terminale spécialité maths. Le Brevet et la Première n'ont pas encore de pack payant : le mini-test et les ressources gratuites restent accessibles sans compte." },
                { q: "Sur quels supports ça fonctionne ?", a: "SprintMaths est une application web accessible directement depuis le navigateur de n'importe quel smartphone, tablette ou ordinateur." }
              ].map((faq) => (
                <Card key={faq.q} className="border border-slate-200">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-lg mb-2 flex justify-between items-center">
                      {faq.q}
                    </h3>
                    <p className="text-slate-600">{faq.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-4 py-20 bg-blue-900 text-white text-center">
          <div className="container mx-auto max-w-3xl">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Essayez SprintMaths gratuitement avant le prochain contrôle</h2>
            <p className="text-xl text-blue-200 mb-10">Commencez par 10 questions gratuites, sans carte bancaire, pour repérer les chapitres à consolider.</p>
            <TrackedLink
              href="/diagnostic"
              eventName="click_diagnostic"
              eventParams={{
                ...diagnosticClickParams,
                cta_location: "home_final_cta",
              }}
            >
              <Button size="lg" variant="secondary" className="max-w-full whitespace-normal text-base px-4 h-auto min-h-14 py-3 sm:text-lg sm:px-10">
                Faire l&apos;essai gratuit (sans CB)
              </Button>
            </TrackedLink>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-12 px-4 text-center">
        <div className="container mx-auto">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-6 h-6 bg-slate-700 rounded text-xs flex items-center justify-center text-white font-bold">S</div>
            <span className="font-bold text-white">SprintMaths</span>
          </div>
          <p className="mb-4">© {new Date().getFullYear()} SprintMaths. Tous droits réservés.</p>
          <PackFooterLinks
            className="mb-3 gap-4 sm:gap-6"
            linkClassName="font-semibold hover:text-white transition-colors"
          />
          <LegalFooterLinks
            className="gap-4 sm:gap-6"
            linkClassName="hover:text-white transition-colors"
          />
        </div>
      </footer>
    </div>
  );
}
