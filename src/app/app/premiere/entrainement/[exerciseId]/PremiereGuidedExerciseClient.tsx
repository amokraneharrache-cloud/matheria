"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Lightbulb,
  ListChecks,
  PenLine,
  RotateCcw,
} from "lucide-react";
import {
  ContentBlocks,
  MathInlineText,
} from "@/components/premiere/MathContent";
import type { PremiereGuidedExercise } from "@/lib/premiere/guidedExerciseTypes";

type OtherExerciseLink = {
  readonly id: string;
  readonly order: number;
  readonly chapterLabel: string;
  readonly focusLabel: string;
  readonly title: string;
};

type StepDisclosureState = {
  hint1: boolean;
  hint2: boolean;
  answer: boolean;
  correction: boolean;
};

const EMPTY_DISCLOSURE: StepDisclosureState = {
  hint1: false,
  hint2: false,
  answer: false,
  correction: false,
};

export function PremiereGuidedExerciseClient({
  exercise,
  otherExercises,
}: {
  exercise: PremiereGuidedExercise;
  otherExercises: readonly OtherExerciseLink[];
}) {
  const totalSteps = exercise.steps.length;
  // 0..totalSteps-1 = étapes ; totalSteps = vue finale (exemple de rédaction + méthode)
  const [viewIndex, setViewIndex] = useState(0);
  const [statementOpen, setStatementOpen] = useState(true);
  const [disclosuresByStep, setDisclosuresByStep] = useState<
    Record<string, StepDisclosureState>
  >({});

  const isSynthesis = viewIndex >= totalSteps;
  const currentStep = isSynthesis ? null : exercise.steps[viewIndex];

  const getStepDisclosure = (stepId: string): StepDisclosureState =>
    disclosuresByStep[stepId] ?? EMPTY_DISCLOSURE;

  const toggleStepField = (
    stepId: string,
    field: keyof StepDisclosureState,
  ) => {
    setDisclosuresByStep((prev) => {
      const current = prev[stepId] ?? EMPTY_DISCLOSURE;
      return {
        ...prev,
        [stepId]: {
          ...current,
          [field]: !current[field],
        },
      };
    });
  };

  const goToView = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(totalSteps, nextIndex));
    setViewIndex(clamped);
    // Sur l'étape 1, on laisse l'énoncé ouvert par défaut ; sur les étapes suivantes,
    // on le replie automatiquement pour libérer l'écran mobile tout en le gardant à 1 clic.
    if (clamped > 0) {
      setStatementOpen(false);
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  const handleRestart = () => {
    setDisclosuresByStep({});
    setStatementOpen(true);
    setViewIndex(0);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Retour à la liste */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/app/premiere/entrainement"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a] rounded-lg px-1"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          Choisir un autre exercice
        </Link>
        <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
          {exercise.chapterLabel}
        </span>
      </div>

      {/* En-tête de l'exercice */}
      <header className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-900">
          Exercice {exercise.order} · Sans calculatrice · Brouillon sur papier
        </p>
        <h1 className="text-lg font-bold leading-snug text-slate-900">
          {exercise.title}
        </h1>

        {/* Barre de navigation rapide par étapes */}
        <nav
          aria-label="Progression dans l’exercice"
          className="pt-2 flex flex-wrap gap-1.5"
        >
          {exercise.steps.map((step, index) => {
            const active = viewIndex === index;
            return (
              <button
                key={step.id}
                type="button"
                aria-current={active ? "step" : undefined}
                onClick={() => goToView(index)}
                className={`min-h-9 min-w-9 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a] ${
                  active
                    ? "bg-[#1e3a8a] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Étape {step.number}
              </button>
            );
          })}
          <button
            type="button"
            aria-current={isSynthesis ? "step" : undefined}
            onClick={() => goToView(totalSteps)}
            className={`min-h-9 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a] ${
              isSynthesis
                ? "bg-[#1e3a8a] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Rédaction &amp; méthode
          </button>
        </nav>
      </header>

      {/* Énoncé toujours consultable à chaque étape */}
      <section
        aria-label="Énoncé complet de l’exercice"
        className="rounded-2xl border border-blue-200 bg-blue-50/70 shadow-sm overflow-hidden"
      >
        <button
          type="button"
          aria-expanded={statementOpen}
          aria-controls="enonce-complet-panel"
          onClick={() => setStatementOpen((open) => !open)}
          className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-blue-950 hover:bg-blue-100/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1e3a8a]"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
            Énoncé complet de l’exercice
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-900 shrink-0">
            {statementOpen ? "Masquer" : "Afficher"}
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                statementOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </span>
        </button>

        <div
          id="enonce-complet-panel"
          hidden={!statementOpen}
          className="border-t border-blue-200 bg-white px-4 py-4 space-y-3"
        >
          <p className="text-xs italic text-slate-600">
            Calculatrice interdite. Toutes les réponses doivent être justifiées.
          </p>
          <ContentBlocks blocks={exercise.statementContext} />
          <ol className="list-decimal pl-5 space-y-2 text-sm leading-6 text-slate-800 pt-1">
            {exercise.statementQuestions.map((q, qIndex) =>
              "content" in q ? (
                <li key={qIndex} className="break-words space-y-2.5">
                  <div>
                    <MathInlineText content={q.content} />
                  </div>
                  {q.blocks && q.blocks.length > 0 ? (
                    <ContentBlocks blocks={q.blocks} />
                  ) : null}
                  {q.after ? (
                    <div>
                      <MathInlineText content={q.after} />
                    </div>
                  ) : null}
                </li>
              ) : (
                <li key={qIndex} className="break-words">
                  <MathInlineText content={q} />
                </li>
              ),
            )}
          </ol>
        </div>
      </section>

      {/* Contenu principal : soit une étape, soit la synthèse finale */}
      {currentStep ? (
        (() => {
          const state = getStepDisclosure(currentStep.id);
          return (
            <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                  Étape {currentStep.number} sur {totalSteps}
                </p>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {currentStep.title}
                </h2>
              </div>

              {/* Question de l'étape */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-6 text-slate-900 space-y-3">
                <p className="font-medium break-words">
                  <MathInlineText content={currentStep.question} />
                </p>
                {currentStep.questionBlocks &&
                currentStep.questionBlocks.length > 0 ? (
                  <ContentBlocks blocks={currentStep.questionBlocks} />
                ) : null}
              </div>

              <p className="flex items-center gap-2 text-xs text-slate-600">
                <PenLine className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                Cherche cette étape au brouillon avant d’ouvrir un indice ou la correction.
              </p>

              {/* Deux indices progressifs dépliables */}
              <div className="space-y-2.5" aria-label="Indices progressifs">
                {/* Indice 1 */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={state.hint1}
                    aria-controls={`${currentStep.id}-hint-1`}
                    onClick={() => toggleStepField(currentStep.id, "hint1")}
                    className="flex min-h-11 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-semibold text-amber-950 hover:bg-amber-100/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-900"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      Indice 1
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-amber-800 transition-transform ${
                        state.hint1 ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    id={`${currentStep.id}-hint-1`}
                    hidden={!state.hint1}
                    className="border-t border-amber-200 bg-white px-3.5 py-3 text-sm leading-6 text-slate-800"
                  >
                    <MathInlineText content={currentStep.hints[0]} />
                  </div>
                </div>

                {/* Indice 2 */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={state.hint2}
                    aria-controls={`${currentStep.id}-hint-2`}
                    onClick={() => toggleStepField(currentStep.id, "hint2")}
                    className="flex min-h-11 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-semibold text-amber-950 hover:bg-amber-100/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-900"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      Indice 2
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-amber-800 transition-transform ${
                        state.hint2 ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    id={`${currentStep.id}-hint-2`}
                    hidden={!state.hint2}
                    className="border-t border-amber-200 bg-white px-3.5 py-3 text-sm leading-6 text-slate-800"
                  >
                    <MathInlineText content={currentStep.hints[1]} />
                  </div>
                </div>
              </div>

              {/* Réponse courte (cachée par défaut) */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 overflow-hidden">
                <button
                  type="button"
                  aria-expanded={state.answer}
                  aria-controls={`${currentStep.id}-answer`}
                  onClick={() => toggleStepField(currentStep.id, "answer")}
                  className="flex min-h-11 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-semibold text-emerald-950 hover:bg-emerald-100/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-900"
                >
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                    {state.answer ? "Masquer la réponse" : "Voir la réponse"}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-emerald-800 transition-transform ${
                      state.answer ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <div
                  id={`${currentStep.id}-answer`}
                  hidden={!state.answer}
                  className="border-t border-emerald-200 bg-white px-3.5 py-3"
                >
                  <ContentBlocks blocks={currentStep.answer} />
                </div>
              </div>

              {/* Correction rédigée (cachée par défaut) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                <button
                  type="button"
                  aria-expanded={state.correction}
                  aria-controls={`${currentStep.id}-correction`}
                  onClick={() => toggleStepField(currentStep.id, "correction")}
                  className="flex min-h-11 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1e3a8a]"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileText
                      className="h-4 w-4 shrink-0 text-blue-900"
                      aria-hidden="true"
                    />
                    {state.correction
                      ? "Masquer la correction rédigée"
                      : "Voir la correction rédigée"}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-700 transition-transform ${
                      state.correction ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <div
                  id={`${currentStep.id}-correction`}
                  hidden={!state.correction}
                  className="border-t border-slate-200 bg-white px-3.5 py-4"
                >
                  <ContentBlocks blocks={currentStep.correction} />
                </div>
              </div>

              {/* Navigation précédente / suivante */}
              <div className="pt-2 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100">
                <button
                  type="button"
                  disabled={viewIndex === 0}
                  onClick={() => goToView(viewIndex - 1)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Étape précédente
                </button>
                <button
                  type="button"
                  onClick={() => goToView(viewIndex + 1)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#1e3a8a] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#1e3a8a]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
                >
                  {viewIndex < totalSteps - 1
                    ? "Étape suivante"
                    : "Exemple de rédaction et méthode"}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })()
      ) : (
        /* Vue finale : Exemple de rédaction et Méthode à retenir */
        <article className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-blue-900">
              <FileText className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {exercise.sampleWriting.title}
              </h2>
            </div>
            <p className="text-xs leading-5 text-slate-600">
              Compare l’enchaînement des justifications avec ton brouillon :
              hypothèses annoncées, propriété citée, calcul exact et conclusion
              rédigée.
            </p>
            <div className="rounded-xl border-l-4 border-[#1e3a8a] bg-slate-50 p-3.5 sm:p-4">
              <ContentBlocks blocks={exercise.sampleWriting.blocks} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-blue-900">
              <ListChecks className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Méthode à retenir
              </h2>
            </div>
            <ul className="space-y-2 text-sm leading-6 text-slate-800">
              {exercise.methodTakeaways.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1e3a8a]"
                  />
                  <span className="break-words">
                    <MathInlineText content={item} />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => goToView(totalSteps - 1)}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Retour à l’étape {totalSteps}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[#1e3a8a] bg-white px-4 py-2 text-sm font-semibold text-[#1e3a8a] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reprendre depuis l’étape 1
            </button>
          </div>

          {/* Poursuivre avec un autre exercice guidé */}
          <section
            aria-label="Autres exercices guidés disponibles"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900">
              Poursuivre l’entraînement
            </h2>
            <div className="space-y-2">
              {otherExercises.map((other) => (
                <Link
                  key={other.id}
                  href={`/app/premiere/entrainement/${other.id}`}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-left hover:border-blue-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-indigo-700">
                      Exercice {other.order} · {other.chapterLabel}
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {other.focusLabel}
                    </p>
                  </div>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </section>
        </article>
      )}
    </div>
  );
}
