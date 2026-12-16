"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ImageIcon, TriangleAlert } from "lucide-react";

export type AnnaleQuestion = {
  id: string;
  /** Numérotation officielle, ex. « Question 3 » ou « 2. ». */
  label: string;
  /** Énoncé reformulé fidèlement (données, notations, numérotation du sujet). */
  statement: string;
  /** Propositions d’un QCM, dans l’ordre officiel (« a. … »). */
  choices?: readonly string[];
  /** Description de la figure du sujet, quand la question en dépend. */
  figure?: string;
  /** Programme donné dans l’énoncé, avec son indentation. */
  code?: string;
  /** Réponse attendue, en une ligne. */
  answer: string;
  /** Corrigé détaillé : une étape par ligne, sans étape sautée. */
  steps: readonly string[];
  /** Phrase de conclusion telle qu’on l’écrit sur la copie. */
  conclusion: string;
  /** Erreur fréquente à éviter. */
  commonError: string;
};

export type AnnaleExercise = {
  id: string;
  title: string;
  points: string;
  /** Contexte commun de l’exercice (données, définitions des événements, etc.). */
  context?: readonly string[];
  /** Description de la figure commune à l’exercice. */
  figure?: string;
  questions: readonly AnnaleQuestion[];
};

export function AnnaleSubject({
  dayId,
  exercises,
}: {
  dayId: string;
  exercises: readonly AnnaleExercise[];
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const questions = exercises.flatMap((exercise) => exercise.questions);
  const allOpen = questions.every(({ id }) => open[id]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 leading-7 text-blue-950">
          Cherche d’abord par toi-même, puis ouvre le corrigé question par question. Les corrigés
          restent dans la page : les boutons ne font que les afficher ou les masquer.
        </p>
        <button
          type="button"
          onClick={() => setOpen(allOpen ? {} : Object.fromEntries(questions.map(({ id }) => [id, true])))}
          className="min-h-11 shrink-0 rounded-full bg-blue-900 px-5 py-2 font-bold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
        >
          {allOpen ? "Masquer tous les corrigés" : "Afficher tous les corrigés"}
        </button>
      </div>

      {exercises.map((exercise) => (
        <article
          key={exercise.id}
          id={`${dayId}-${exercise.id}`}
          className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-200 p-5 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-800">{exercise.points}</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-950">{exercise.title}</h3>
            {exercise.context?.map((paragraph) => (
              <p key={paragraph} className="mt-3 break-words leading-7 text-slate-700">
                {paragraph}
              </p>
            ))}
            {exercise.figure ? <Figure text={exercise.figure} /> : null}
          </div>

          <ol className="divide-y divide-slate-200">
            {exercise.questions.map((question) => {
              const panelId = `${dayId}-${exercise.id}-${question.id}-corrige`;
              const expanded = Boolean(open[question.id]);
              return (
                <li key={question.id} className="min-w-0 p-5 sm:p-8">
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-blue-800">{question.label}</p>
                  <p className="mt-2 break-words text-lg font-semibold leading-8 text-slate-950">
                    {question.statement}
                  </p>
                  {question.figure ? <Figure text={question.figure} /> : null}
                  {question.code ? (
                    <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-50 p-4 text-slate-800">
                      <code>{question.code}</code>
                    </pre>
                  ) : null}
                  {question.choices?.length ? (
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {question.choices.map((choice) => (
                        <li key={choice} className="break-words rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-slate-800">
                          {choice}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen((current) => ({ ...current, [question.id]: !current[question.id] }))}
                    className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-blue-900 px-4 py-2 font-bold text-blue-900 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
                  >
                    {expanded ? "Masquer le corrigé" : "Voir le corrigé"}
                    <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>

                  <div id={panelId} hidden={!expanded} className="mt-5 space-y-4 rounded-xl bg-slate-50 p-4 sm:p-6">
                    <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold leading-6 text-amber-950">
                      Correction proposée par SprintMaths à partir du sujet officiel (ce n’est pas un corrigé du ministère).
                    </p>
                    <p className="font-bold text-slate-950">Réponse attendue : {question.answer}</p>
                    <ol className="min-w-0 list-decimal space-y-2 pl-6 text-slate-800 marker:font-bold marker:text-blue-800">
                      {question.steps.map((step) => (
                        <li key={step} className="break-words leading-7">
                          {step}
                        </li>
                      ))}
                    </ol>
                    <div className="grid gap-4 lg:grid-cols-2">
                      <div className="rounded-lg bg-emerald-50 p-4 text-emerald-950">
                        <h4 className="flex items-center gap-2 font-bold">
                          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                          Phrase de conclusion
                        </h4>
                        <p className="mt-2 break-words leading-7">{question.conclusion}</p>
                      </div>
                      <div className="rounded-lg bg-red-50 p-4 text-red-950">
                        <h4 className="flex items-center gap-2 font-bold">
                          <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                          Erreur fréquente
                        </h4>
                        <p className="mt-2 break-words leading-7">{question.commonError}</p>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </article>
      ))}
    </div>
  );
}

function Figure({ text }: { text: string }) {
  return (
    <p className="mt-4 flex gap-3 break-words rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-sm leading-6 text-slate-700">
      <ImageIcon className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
      <span className="min-w-0">
        <strong>Figure du sujet (description) : </strong>
        {text}
      </span>
    </p>
  );
}
