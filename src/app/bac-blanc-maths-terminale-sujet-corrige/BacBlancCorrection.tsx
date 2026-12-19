"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ClipboardCheck, TriangleAlert } from "lucide-react";
import {
  ConvexityTableSvg,
  ProbabilityTreeSvg,
  VariationTableSvg,
} from "./BacBlancFigures";
import { MathText } from "./MathText";
import {
  bacBlancExercises,
  type BacBlancFigureId,
} from "./subjectData";

function renderFigure(figure: BacBlancFigureId | undefined) {
  if (figure === "probability-tree") {
    return <ProbabilityTreeSvg />;
  }
  if (figure === "variation-table") {
    return <VariationTableSvg />;
  }
  if (figure === "convexity-table") {
    return <ConvexityTableSvg />;
  }
  return null;
}

const allQuestionIds = bacBlancExercises.flatMap((exercise) =>
  exercise.questions.map((question) => question.id),
);

export function BacBlancCorrection() {
  const [openQuestions, setOpenQuestions] = useState<Record<string, boolean>>({});

  const allOpen = allQuestionIds.every((id) => Boolean(openQuestions[id]));

  function toggleAll() {
    if (allOpen) {
      setOpenQuestions({});
      return;
    }
    setOpenQuestions(Object.fromEntries(allQuestionIds.map((id) => [id, true])));
  }

  function toggleExercise(exerciseId: string) {
    const exercise = bacBlancExercises.find((item) => item.id === exerciseId);
    if (!exercise) return;
    const ids = exercise.questions.map((q) => q.id);
    const exerciseAllOpen = ids.every((id) => Boolean(openQuestions[id]));
    setOpenQuestions((current) => {
      const next = { ...current };
      for (const id of ids) {
        next[id] = !exerciseAllOpen;
      }
      return next;
    });
  }

  function toggleQuestion(questionId: string) {
    setOpenQuestions((current) => ({
      ...current,
      [questionId]: !current[questionId],
    }));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 text-sm leading-6 text-blue-950 sm:text-base sm:leading-7">
          Tous les corrigés sont repliés par défaut pour te laisser chercher en conditions
          d’examen (4 heures). Ouvre ensuite chaque question une par une pour comparer ta
          rédaction.
        </p>
        <button
          type="button"
          onClick={toggleAll}
          className="min-h-11 shrink-0 rounded-full bg-blue-900 px-5 py-2 text-sm font-bold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 sm:text-base"
        >
          {allOpen ? "Masquer tous les corrigés" : "Afficher tous les corrigés"}
        </button>
      </div>

      {bacBlancExercises.map((exercise) => {
        const exerciseQuestionIds = exercise.questions.map((q) => q.id);
        const exerciseAllOpen = exerciseQuestionIds.every((id) => Boolean(openQuestions[id]));

        return (
          <article
            key={exercise.id}
            id={`corrige-${exercise.id}`}
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
              <div className="min-w-0">
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-800">
                  Exercice {exercise.number} · {exercise.points} (barème indicatif maison)
                </p>
                <h3 className="mt-1.5 text-xl font-bold text-slate-950 sm:text-2xl">
                  Corrigé — {exercise.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{exercise.chapters}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleExercise(exercise.id)}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-blue-900 bg-white px-4 py-2 text-sm font-bold text-blue-900 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
              >
                {exerciseAllOpen
                  ? `Replier l’exercice ${exercise.number}`
                  : `Tout ouvrir (Ex. ${exercise.number})`}
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${exerciseAllOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <ol className="divide-y divide-slate-200">
              {exercise.questions.map((question) => {
                const expanded = Boolean(openQuestions[question.id]);
                const panelId = `panel-corrige-${question.id}`;

                return (
                  <li key={question.id} className="min-w-0 p-5 sm:p-7">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-800">
                          {question.label} · {question.points} (indicatif)
                        </p>
                        <p className="mt-1.5 break-words text-base font-semibold leading-7 text-slate-950">
                          <MathText text={question.statement} />
                          {question.statementAfterFormula ? (
                            <>
                              {" "}
                              <MathText text={question.statementAfterFormula} />
                            </>
                          ) : null}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        onClick={() => toggleQuestion(question.id)}
                        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-blue-900 px-4 py-2 text-sm font-bold text-blue-900 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
                      >
                        {expanded ? "Masquer le corrigé" : "Voir le corrigé"}
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div
                      id={panelId}
                      hidden={!expanded}
                      className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-6"
                    >
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-950">
                        <p className="flex items-start gap-2 text-sm font-bold leading-6 sm:text-base">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                          <span className="min-w-0 break-words">
                            Réponse attendue : <MathText text={question.answer} />
                          </span>
                        </p>
                      </div>

                      {renderFigure(question.figure)}

                      <div>
                        <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-slate-700">
                          Démarche et calculs détaillés
                        </h4>
                        <ol className="mt-2.5 min-w-0 list-decimal space-y-2 pl-5 text-sm leading-7 text-slate-800 marker:font-bold marker:text-blue-800 sm:text-base">
                          {question.steps.map((step) => (
                            <li key={step} className="break-words">
                              <MathText text={step} />
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="grid gap-4 lg:grid-cols-2">
                        <div className="min-w-0 rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-950">
                          <h4 className="flex items-center gap-2 text-sm font-bold sm:text-base">
                            <ClipboardCheck className="h-5 w-5 shrink-0 text-blue-800" aria-hidden="true" />
                            <span>Ce que le correcteur attend</span>
                          </h4>
                          <p className="mt-2 break-words text-sm leading-6 sm:text-base sm:leading-7">
                            <MathText text={question.graderExpectations} />
                          </p>
                        </div>
                        <div className="min-w-0 rounded-lg border border-red-200 bg-red-50 p-4 text-red-950">
                          <h4 className="flex items-center gap-2 text-sm font-bold sm:text-base">
                            <TriangleAlert className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                            <span>Erreur fréquente à éviter</span>
                          </h4>
                          <p className="mt-2 break-words text-sm leading-6 sm:text-base sm:leading-7">
                            <MathText text={question.commonError} />
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </article>
        );
      })}
    </div>
  );
}
