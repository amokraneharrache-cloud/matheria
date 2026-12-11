"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, TriangleAlert } from "lucide-react";
import {
  mockPart1Questions,
  mockPart2Exercises,
  type MockExercise,
} from "./subjectData";

type SectionKey = "partie-1" | MockExercise["id"];

export function MockExamCorrection() {
  const [allOpen, setAllOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const isOpen = (key: SectionKey) => allOpen || Boolean(openSections[key]);

  function toggleSection(key: SectionKey) {
    const currentlyOpen = isOpen(key);
    if (allOpen) {
      setAllOpen(false);
      const next: Record<string, boolean> = {
        "partie-1": true,
      };
      for (const ex of mockPart2Exercises) {
        next[ex.id] = true;
      }
      next[key] = !currentlyOpen;
      setOpenSections(next);
      return;
    }
    setOpenSections((current) => ({ ...current, [key]: !currentlyOpen }));
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-blue-950 sm:text-base sm:leading-7">
          Les corrigés détaillés sont repliés par défaut pour te laisser traiter le sujet en
          conditions réelles (2 heures, sans calculatrice).
        </p>
        <button
          type="button"
          onClick={() => {
            setAllOpen((value) => !value);
            setOpenSections({});
          }}
          className="min-h-11 shrink-0 rounded-full bg-blue-900 px-5 py-2 text-sm font-bold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 sm:text-base"
        >
          {allOpen ? "Masquer tous les corrigés" : "Afficher tous les corrigés"}
        </button>
      </div>

      {/* Partie 1 : Automatismes */}
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-violet-800">
                Partie 1 · 6 points indicatifs (12 × 0,5 pt)
              </p>
              <h3 className="mt-2 text-xl font-bold text-slate-950 sm:text-2xl">
                Corrigé des 12 questions à réponses courtes (Automatismes)
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-700 sm:text-base">
                Réponse exacte attendue, calcul rapide sans calculatrice et piège à éviter
                pour chacune des 12 questions.
              </p>
            </div>
            <button
              type="button"
              aria-expanded={isOpen("partie-1")}
              aria-controls="corrige-partie-1"
              onClick={() => toggleSection("partie-1")}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-violet-800 px-4 py-2 text-sm font-bold text-violet-900 hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-900 sm:text-base"
            >
              {isOpen("partie-1") ? "Masquer" : "Voir le corrigé"}
              <ChevronDown
                className={`h-4 w-4 transition-transform ${isOpen("partie-1") ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div
          id="corrige-partie-1"
          hidden={!isOpen("partie-1")}
          className="border-t border-slate-200 bg-slate-50 p-4 sm:p-7"
        >
          <p className="mb-5 rounded-xl border border-violet-200 bg-violet-50 p-4 text-sm leading-6 text-violet-950">
            Le jour de l’épreuve, seule la réponse courte exacte et simplifiée est attendue
            en partie 1 (aucune justification rédigée n’est exigée). Les étapes ci-dessous
            servent à vérifier tes calculs.
          </p>
          <ol className="grid gap-4 lg:grid-cols-2">
            {mockPart1Questions.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
              >
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-800">
                  Question {item.number} ({item.points}) · {item.block}
                </p>
                <p className="mt-2 font-semibold leading-6 text-slate-900 break-words">
                  {item.statement}
                </p>
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-950">
                  Réponse attendue : {item.expectedAnswer}
                </p>
                <div className="mt-3 space-y-1 font-mono text-xs leading-6 text-slate-700 sm:text-sm">
                  {item.calculations.map((line) => (
                    <p key={line} className="break-words">
                      {line}
                    </p>
                  ))}
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-700">{item.explanation}</p>
                <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs leading-5 text-red-950 sm:text-sm sm:leading-6">
                  <strong>Erreur fréquente :</strong> {item.commonError}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </article>

      {/* Partie 2 : Exercices 1, 2 et 3 */}
      {mockPart2Exercises.map((exercise) => {
        const open = isOpen(exercise.id);
        const panelId = `corrige-${exercise.id}`;

        return (
          <article
            key={exercise.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-800">
                    Partie 2 · Exercice {exercise.number} · {exercise.points} (indicatifs)
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-slate-950 sm:text-2xl">
                    Corrigé — {exercise.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-700 sm:text-base">
                    {exercise.chapters}
                  </p>
                </div>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => toggleSection(exercise.id)}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-blue-900 px-4 py-2 text-sm font-bold text-blue-900 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 sm:text-base"
                >
                  {open ? "Masquer" : "Voir le corrigé"}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <div
              id={panelId}
              hidden={!open}
              className="border-t border-slate-200 bg-slate-50 p-4 sm:p-7"
            >
              <div className="space-y-6">
                {exercise.questions.map((question) => (
                  <section
                    key={question.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6"
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-800">
                      {question.label} · {question.points}
                    </p>
                    <h4 className="mt-2 text-base font-bold leading-7 text-slate-950 break-words sm:text-lg">
                      {question.statement}
                    </h4>

                    <div className="mt-4 rounded-xl bg-slate-50 p-4">
                      <h5 className="text-sm font-bold text-slate-950 sm:text-base">
                        Rédaction attendue (modèle de copie)
                      </h5>
                      <div className="mt-2 space-y-2 text-sm leading-7 text-slate-800 sm:text-base">
                        {question.redaction.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl border border-slate-200 p-4">
                      <h5 className="text-sm font-bold text-slate-950 sm:text-base">
                        Étapes clés / calculs
                      </h5>
                      <div className="mt-2 overflow-x-auto">
                        <pre className="whitespace-pre-wrap font-mono text-xs leading-6 text-slate-800 sm:text-sm">
                          {question.calculations.join("\n")}
                        </pre>
                      </div>
                    </div>

                    {question.table ? (
                      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                          <caption className="bg-slate-100 px-4 py-2 text-left text-xs font-bold uppercase tracking-[0.1em] text-slate-800">
                            {question.table.caption}
                          </caption>
                          <thead>
                            <tr className="border-t border-slate-200 bg-slate-50">
                              {question.table.headers.map((header) => (
                                <th
                                  key={header}
                                  scope="col"
                                  className="px-3 py-2 font-bold text-slate-900"
                                >
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {question.table.rows.map((row, rowIndex) => (
                              <tr key={rowIndex} className="border-t border-slate-200 bg-white">
                                {row.map((cell, cellIndex) => (
                                  <td
                                    key={`${rowIndex}-${cellIndex}`}
                                    className="px-3 py-2 font-medium text-slate-800 first:font-bold first:text-slate-950"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}

                    <div className="mt-4 grid gap-4 lg:grid-cols-2">
                      <div className="rounded-xl bg-emerald-50 p-4 text-emerald-950">
                        <h5 className="flex items-center gap-2 text-sm font-bold sm:text-base">
                          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                          <span>Conclusion / résultat</span>
                        </h5>
                        <p className="mt-2 text-sm font-semibold leading-6 sm:text-base">
                          {question.result}
                        </p>
                      </div>
                      <div className="rounded-xl bg-red-50 p-4 text-red-950">
                        <h5 className="flex items-center gap-2 text-sm font-bold sm:text-base">
                          <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                          <span>Erreur fréquente</span>
                        </h5>
                        <p className="mt-2 text-sm leading-6 sm:text-base">
                          {question.commonError}
                        </p>
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
