import Link from "next/link";
import { BookOpen, ChevronRight, FileText, PenLine } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathInlineText } from "@/components/premiere/MathContent";
import { PremiereSignOutButton } from "@/components/premiere/PremiereSignOutButton";
import { requirePackPremiereAccess } from "@/lib/paidAccess";
import { getPremiereGuidedExerciseSummaries } from "@/lib/premiere/guidedExercises.server";
import { isPremiereGuidesLocalPreviewEnabled } from "@/lib/premiere/localPreviewGate";
import { PREMIERE_TRAINING_METADATA } from "@/lib/premiere/trainingMetadata";

export const dynamic = "force-dynamic";

// Métadonnées génériques : jamais de titre d'exercice avant le contrôle d'accès.
export const metadata = PREMIERE_TRAINING_METADATA;

// Sujets blancs complets du pack (le n° 1 est public, hors espace élève).
const MOCK_EXAMS = [
  {
    number: 2,
    href: "/app/premiere/entrainement/sujet-blanc-2",
    themes:
      "Thèmes : produit scalaire et cercle, variable aléatoire, dérivation d’une fonction rationnelle.",
  },
  {
    number: 3,
    href: "/app/premiere/entrainement/sujet-blanc-3",
    themes:
      "Thèmes : trigonométrie, suite et algorithme Python, exponentielle et tangentes.",
  },
] as const;

export default async function PremiereGuidedTrainingIndexPage() {
  // Garde serveur propre à la page (un layout ne se réexécute pas à chaque navigation).
  // L'aperçu local n'existe jamais en production (voir localPreviewGate).
  const localPreview = isPremiereGuidesLocalPreviewEnabled();
  if (!localPreview) {
    await requirePackPremiereAccess({ returnTo: "/app/premiere/entrainement" });
  }

  const exercises = getPremiereGuidedExerciseSummaries();
  const totalExercises = exercises.length;
  const totalSteps = exercises.reduce((sum, item) => sum + item.stepCount, 0);
  const coveredThemes = Array.from(
    new Set(exercises.map((item) => item.focusLabel)),
  );

  return (
    <div className="space-y-5 pb-12">
      <header className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-900 border border-blue-200">
              Première spécialité · Partie rédigée
            </span>
            {localPreview ? (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 border border-slate-200">
                Recette locale
              </span>
            ) : null}
          </div>
          <PremiereSignOutButton />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Exercices guidés — Première
        </h1>
        <p className="text-sm leading-6 text-slate-600">
          {totalExercises} exercices progressifs ({totalSteps} étapes) puis 2 sujets
          blancs complets (n° 2 et n° 3) à traiter au brouillon, sans calculatrice. Chaque étape propose deux indices
          dépliables puis la réponse et la correction rédigée à ouvrir seulement
          quand tu es prêt.
        </p>
        <div
          aria-label="Couverture du parcours guidé"
          className="rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2.5 space-y-2"
        >
          <p className="text-xs font-semibold text-blue-950">
            {totalExercises} exercices guidés · {totalSteps} étapes ·{" "}
            {coveredThemes.length} thèmes couverts
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {coveredThemes.map((theme) => (
              <li
                key={theme}
                className="rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
              >
                {theme}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-start gap-3 text-xs leading-5 text-slate-700">
        <PenLine
          className="h-4 w-4 shrink-0 text-blue-900 mt-0.5"
          aria-hidden="true"
        />
        <p>
          Prévois une feuille de brouillon et un stylo : l’objectif est de
          rédiger ton raisonnement avant de comparer avec le corrigé et l’exemple
          de rédaction en fin d’exercice.
        </p>
      </div>

      <section aria-label="Liste des exercices guidés" className="space-y-4">
        {exercises.map((exercise) => (
          <Card
            key={exercise.id}
            className="border-slate-200 overflow-hidden transition-colors hover:border-blue-300"
          >
            <CardHeader className="p-4 sm:p-5 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-800">
                  {exercise.chapterLabel}
                </span>
                <span className="text-slate-500 font-medium">
                  Exercice {exercise.order} · {exercise.stepCount} étapes
                </span>
              </div>
              <CardTitle className="text-base sm:text-lg leading-snug text-slate-900 pt-1">
                {exercise.title}
              </CardTitle>
              <p className="text-sm leading-5 text-slate-600 pt-0.5">
                {exercise.subtitle}
              </p>
            </CardHeader>

            <CardContent className="p-4 sm:p-5 pt-0 space-y-4">
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                <p className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  Objectifs travaillés
                </p>
                <ul className="list-disc pl-4 space-y-1 text-xs leading-5 text-slate-700">
                  {exercise.objectives.slice(0, 3).map((obj, idx) => (
                    <li key={idx}>
                      <MathInlineText content={obj} />
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={`/app/premiere/entrainement/${exercise.id}`}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1e3a8a]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
              >
                Commencer l’exercice {exercise.order}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </section>

      <section aria-label="Sujets blancs complets" className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Sujets blancs complets · Format 2027
        </h2>
        {MOCK_EXAMS.map((exam) => (
          <Card
            key={exam.number}
            className="border-blue-200 bg-white overflow-hidden transition-colors hover:border-blue-400"
          >
            <CardHeader className="p-4 sm:p-5 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-900">
                  Sujet blanc n° {exam.number} · Format 2027
                </span>
                <span className="text-slate-500 font-medium">
                  2 h · Sans calculatrice · 20 pts
                </span>
              </div>
              <CardTitle className="text-base sm:text-lg leading-snug text-slate-900 pt-1">
                Sujet blanc n° {exam.number} — Épreuve anticipée complète
              </CardTitle>
              <p className="text-sm leading-5 text-slate-600 pt-0.5">
                12 questions à réponses courtes (6 pts), 3 exercices indépendants (12 pts)
                et 2 points de maîtrise de la langue, avec impression A4 de l’énoncé seul
                et corrigé complet replié. {exam.themes}
              </p>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 pt-0">
              <Link
                href={exam.href}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#1e3a8a] bg-white px-4 py-2.5 text-sm font-semibold text-[#1e3a8a] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Ouvrir le sujet blanc n° {exam.number}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
