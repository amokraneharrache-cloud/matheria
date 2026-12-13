"use client";

import { useState } from "react";
import { BookOpenCheck, ChevronDown, Scale } from "lucide-react";
import { ContentBlocks, MathInlineText } from "@/components/premiere/MathContent";
import type { PremiereMockExam } from "@/lib/premiere/mockExamTypes";

type SectionKey = "partie-1" | "bareme" | string;

export function PremiereMockExamClient({ exam }: { exam: PremiereMockExam }) {
  const [allOpen, setAllOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const allKeys: SectionKey[] = [
    "partie-1",
    ...exam.part2.exercises.map((ex) => ex.id),
    "bareme",
  ];

  const isOpen = (key: SectionKey) => allOpen || Boolean(openSections[key]);

  function toggleSection(key: SectionKey) {
    const currentlyOpen = isOpen(key);
    if (allOpen) {
      setAllOpen(false);
      const next: Record<string, boolean> = {};
      for (const k of allKeys) {
        next[k] = true;
      }
      next[key] = !currentlyOpen;
      setOpenSections(next);
      return;
    }
    setOpenSections((prev) => ({ ...prev, [key]: !currentlyOpen }));
  }

  function toggleAll() {
    setAllOpen((prev) => !prev);
    setOpenSections({});
  }

  return (
    <section
      id="corrige"
      aria-label="Corrigé complet et barème"
      className="space-y-4 pt-2 print:hidden"
    >
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <BookOpenCheck
            className="h-5 w-5 shrink-0 text-blue-900 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900">
              Corrigé complet et barème
            </h2>
            <p className="text-xs leading-5 text-blue-950">
              Repliés par défaut pour traiter le sujet en conditions d’examen (2 heures,
              sans calculatrice). Même ouverts à l’écran, ils ne sont jamais imprimés.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleAll}
          aria-expanded={allOpen}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#1e3a8a] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#1e3a8a]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
        >
          {allOpen
            ? "Masquer tout le corrigé et le barème"
            : "Afficher tout le corrigé et le barème"}
        </button>
      </div>

      {/* Corrigé — Première partie */}
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <button
          type="button"
          aria-expanded={isOpen("partie-1")}
          aria-controls="panel-corrige-partie-1"
          onClick={() => toggleSection("partie-1")}
          className="flex min-h-12 w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1e3a8a]"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-violet-800">
              Première partie · {exam.part1.pointsLabel}
            </p>
            <p className="text-sm font-bold text-slate-900">
              Corrigé des 12 questions à réponses courtes
            </p>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-600 transition-transform ${
              isOpen("partie-1") ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <div
          id="panel-corrige-partie-1"
          hidden={!isOpen("partie-1")}
          className="border-t border-slate-200 bg-slate-50 p-3.5 space-y-3"
        >
          <p className="rounded-lg border border-violet-200 bg-violet-50 p-3 text-xs leading-5 text-violet-950">
            {exam.part1.correctionIntro}
          </p>
          <ol className="space-y-3">
            {exam.part1.questions.map((q) => (
              <li
                key={q.number}
                className="rounded-lg border border-slate-200 bg-white p-3 space-y-2 text-xs leading-5"
              >
                <p className="font-bold text-violet-800">
                  Question {q.number} ({q.pointsLabel})
                </p>
                <p className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 font-semibold text-emerald-950">
                  Réponse attendue : <MathInlineText content={q.expectedAnswer} />
                </p>
                <p className="text-slate-800 break-words">
                  <span className="font-semibold text-slate-900">Calcul : </span>
                  <MathInlineText content={q.calculation} />
                </p>
                <p className="rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-amber-950 break-words">
                  <span className="font-semibold">Erreur fréquente : </span>
                  <MathInlineText content={q.commonError} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      </article>

      {/* Corrigé — Exercices 1, 2 et 3 */}
      {exam.part2.exercises.map((exercise) => {
        const open = isOpen(exercise.id);
        const panelId = `panel-corrige-${exercise.id}`;

        return (
          <article
            key={exercise.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => toggleSection(exercise.id)}
              className="flex min-h-12 w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1e3a8a]"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-blue-800">
                  Seconde partie · Exercice {exercise.number} ({exercise.pointsLabel})
                </p>
                <p className="text-sm font-bold text-slate-900">
                  Corrigé — {exercise.title}
                </p>
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-600 transition-transform ${
                  open ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              id={panelId}
              hidden={!open}
              className="border-t border-slate-200 bg-slate-50 p-3.5 space-y-3"
            >
              {exercise.questions.map((q) => (
                <div
                  key={q.number}
                  className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2.5"
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-blue-900">
                    Question {q.number} ({q.pointsLabel})
                  </p>
                  <ContentBlocks blocks={q.solution} />
                  {q.altMethod ? (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-800 break-words">
                      <span className="font-semibold">Autre méthode acceptée : </span>
                      <MathInlineText content={q.altMethod} />
                    </div>
                  ) : null}
                  <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs leading-5 text-blue-950 break-words">
                    <span className="font-semibold">Barème indicatif : </span>
                    <MathInlineText content={q.bareme} />
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-950 break-words">
                    <span className="font-semibold">Erreur fréquente : </span>
                    <MathInlineText content={q.commonError} />
                  </div>
                </div>
              ))}
            </div>
          </article>
        );
      })}

      {/* Barème indicatif et maîtrise de la langue */}
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <button
          type="button"
          aria-expanded={isOpen("bareme")}
          aria-controls="panel-bareme-langue"
          onClick={() => toggleSection("bareme")}
          className="flex min-h-12 w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1e3a8a]"
        >
          <div className="min-w-0 flex items-start gap-2.5">
            <Scale
              className="h-4 w-4 shrink-0 text-blue-900 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-blue-800">
                Total sur 20 points (6 + 12 + 2)
              </p>
              <p className="text-sm font-bold text-slate-900">
                Barème indicatif, règle de non-double-comptage et grille de langue
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-600 transition-transform ${
              isOpen("bareme") ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <div
          id="panel-bareme-langue"
          hidden={!isOpen("bareme")}
          className="border-t border-slate-200 bg-slate-50 p-3.5 space-y-4 text-xs leading-5 text-slate-800"
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <caption className="sr-only">
                Répartition des 20 points du sujet blanc n° {exam.number}
              </caption>
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-slate-900">
                  <th scope="col" className="px-3 py-2 font-semibold">
                    Bloc
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold text-right">
                    Points
                  </th>
                </tr>
              </thead>
              <tbody>
                {exam.bareme.summaryRows.map((row) => (
                  <tr key={row.block} className="border-t border-slate-100">
                    <td className="px-3 py-2 text-slate-800">{row.block}</td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-900 whitespace-nowrap">
                      {row.points}
                    </td>
                  </tr>
                ))}
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-950">
                  <td className="px-3 py-2">Total</td>
                  <td className="px-3 py-2 text-right">{exam.bareme.totalPoints}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="rounded-lg border border-slate-200 bg-white p-3">
            <strong className="font-semibold text-slate-900">
              Ce que dit le texte (relevé du 12/12/2026) :{" "}
            </strong>
            {exam.bareme.officialContext}
          </p>

          <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
            <p className="font-semibold text-slate-900">
              Comment l’appliquer sans double comptage (règle d’entraînement SprintMaths)
            </p>
            <ol className="list-decimal pl-4 space-y-1.5">
              {exam.bareme.nonDoubleCountingRules.map((rule) => (
                <li key={rule.title}>
                  <strong className="font-semibold text-slate-900">{rule.title} : </strong>
                  {rule.body}
                </li>
              ))}
            </ol>
            <p className="rounded-md bg-blue-50 border border-blue-200 p-2.5 text-blue-950">
              <strong className="font-semibold">Exemple d’application : </strong>
              <MathInlineText content={exam.bareme.applicationExample} />
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-slate-900">
              Grille de langue (2 points) — d’après les quatre critères de l’annexe « Attendus et observables rédactionnels »
            </p>
            <p>{exam.bareme.languageGridIntro}</p>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                <caption className="sr-only">
                  Grille d’évaluation de la maîtrise de la langue sur 2 points
                </caption>
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-slate-900">
                    <th scope="col" className="px-2.5 py-2 font-semibold">
                      Critère
                    </th>
                    <th scope="col" className="px-2.5 py-2 font-semibold">
                      Très insuffisant (0)
                    </th>
                    <th scope="col" className="px-2.5 py-2 font-semibold">
                      Insuffisant (1)
                    </th>
                    <th scope="col" className="px-2.5 py-2 font-semibold">
                      Satisfaisant (2)
                    </th>
                    <th scope="col" className="px-2.5 py-2 font-semibold">
                      Très satisfaisant (3)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {exam.bareme.languageCriteria.map((criterion) => (
                    <tr key={criterion.name} className="border-t border-slate-100 align-top">
                      <th scope="row" className="px-2.5 py-2 font-semibold text-slate-900">
                        {criterion.name}
                        {criterion.detail ? (
                          <span className="block font-normal text-slate-600">
                            ({criterion.detail})
                          </span>
                        ) : null}
                      </th>
                      {criterion.levels.map((level, idx) => (
                        <td key={idx} className="px-2.5 py-2 text-slate-700">
                          {level}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-slate-900">
              Conversion en points :{" "}
              <span className="font-normal text-slate-800">
                <MathInlineText content={exam.bareme.conversionIntro} />
              </span>
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full border-collapse text-center text-xs">
                <caption className="sr-only">
                  Table de conversion du score S sur 12 en points de langue sur 2
                </caption>
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-slate-900">
                    <th scope="row" className="border-r border-slate-200 px-2 py-1.5 text-left font-semibold">
                      <em>S</em>
                    </th>
                    {exam.bareme.conversionTable.map((item) => (
                      <th key={item.scoreRange} scope="col" className="px-2 py-1.5 font-semibold whitespace-nowrap">
                        {item.scoreRange}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row" className="border-r border-slate-200 bg-slate-50 px-2 py-1.5 text-left font-semibold text-slate-900 whitespace-nowrap">
                      Points de langue (sur 2)
                    </th>
                    {exam.bareme.conversionTable.map((item) => (
                      <td key={item.scoreRange} className="px-2 py-1.5 font-medium text-slate-900 whitespace-nowrap">
                        {item.points}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-slate-600">
              <MathInlineText content={exam.bareme.conversionNote} />
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
