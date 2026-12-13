"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { checkShortAnswerAgainst } from "../automatismes-maths-premiere/shortAnswer";
import { technoQuestions } from "./technoQuestions";

function formatScore(points: number): string {
  return Number.isInteger(points) ? String(points) : points.toFixed(1).replace(".", ",");
}

export function TechnoTrainer() {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [corrected, setCorrected] = useState(false);

  const verdicts = technoQuestions.map((question) =>
    checkShortAnswerAgainst(inputs[question.id] ?? "", question.spec),
  );
  const correctCount = verdicts.filter((verdict) => verdict.status === "correct").length;
  const answered = technoQuestions.filter((q) => (inputs[q.id] ?? "").trim()).length;

  function reset() {
    setInputs({});
    setCorrected(false);
  }

  return (
    <section
      id="entrainement"
      className="scroll-mt-24 rounded-3xl border-2 border-violet-200 bg-violet-50 p-4 sm:p-8"
    >
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-violet-800">
        12 réponses courtes · sans calculatrice · gratuit · rien n’est enregistré
      </p>
      <h2 className="mt-3 text-2xl font-bold text-slate-950 sm:text-3xl">
        Mini-entraîneur : 6 points d’automatismes en voie technologique
      </h2>
      <p className="mt-4 max-w-3xl leading-7 text-slate-700">
        Écris chaque résultat directement, sans propositions : 0,5 point par question, soit
        6 points. Fractions : <code>3/7</code> ; pourcentages : <code>12 %</code>. Les
        écritures équivalentes sont acceptées, sauf quand la consigne impose une forme.
      </p>

      <ol className="mt-7 grid gap-5 lg:grid-cols-2">
        {technoQuestions.map((question, index) => {
          const inputId = `techno-input-${question.id}`;
          const hintId = `techno-hint-${question.id}`;
          const typed = inputs[question.id] ?? "";
          const verdict = verdicts[index];
          const correct = verdict.status === "correct";
          return (
            <li
              key={question.id}
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-800">
                Question {index + 1} · {question.chapter}
              </p>
              <label
                htmlFor={inputId}
                className="mt-3 block break-words font-bold leading-7 text-slate-950"
              >
                {question.prompt}
              </label>
              <input
                id={inputId}
                type="text"
                autoComplete="off"
                spellCheck={false}
                disabled={corrected}
                aria-describedby={hintId}
                placeholder={question.placeholder}
                value={typed}
                onChange={(event) =>
                  setInputs((current) => ({ ...current, [question.id]: event.target.value }))
                }
                className="mt-3 block min-h-11 w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-base text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 disabled:bg-slate-100"
              />
              <p id={hintId} className="mt-1.5 text-xs leading-5 text-slate-600">
                {question.formatHint}
              </p>
              {corrected ? (
                <div
                  className={`mt-4 rounded-xl p-4 text-sm leading-6 ${
                    correct ? "bg-emerald-50 text-emerald-950" : "bg-amber-50 text-amber-950"
                  }`}
                >
                  <p className="flex items-start gap-2 font-bold">
                    {correct ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {correct
                        ? `Bonne réponse (+0,5 pt) : ${question.expectedAnswer}`
                        : `Réponse attendue : ${question.expectedAnswer}`}
                    </span>
                  </p>
                  {!correct ? (
                    <p className="mt-1 break-words text-xs font-semibold">
                      Ta saisie : {typed.trim() ? typed.trim() : "aucune réponse"}
                    </p>
                  ) : null}
                  {verdict.note ? (
                    <p className="mt-1 text-xs font-semibold">
                      {verdict.note} Le point n’est pas accordé pour la forme demandée.
                    </p>
                  ) : null}
                  <p className="mt-2">{question.explanation}</p>
                  <p className="mt-1.5">
                    <strong>Piège :</strong> {question.trap}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="mt-7 space-y-4">
        {!corrected ? (
          <button
            type="button"
            onClick={() => setCorrected(true)}
            className="min-h-12 w-full rounded-full bg-violet-800 px-6 py-3 font-bold text-white hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-900 sm:w-auto"
          >
            Terminer et corriger ({answered}/{technoQuestions.length})
          </button>
        ) : (
          <div aria-live="polite" className="rounded-2xl border border-violet-200 bg-white p-5">
            <h3 className="text-2xl font-bold text-slate-950">
              Résultat indicatif : {correctCount}/{technoQuestions.length}, soit{" "}
              {formatScore(correctCount / 2)}/6
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Score d’entraînement SprintMaths, pas une prévision de note : le nombre de
              questions du sujet officiel n’est pas fixé par le texte national. Une saisie
              complexe peut rester non reconnue : compare-la alors à la réponse attendue.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-violet-700 bg-white px-5 py-3 font-bold text-violet-900 hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Recommencer
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
