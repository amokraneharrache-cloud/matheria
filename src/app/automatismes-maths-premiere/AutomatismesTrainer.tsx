"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Eye, RefreshCcw, RotateCcw, XCircle } from "lucide-react";
import {
  automationQuestions,
  automationThemeLabels,
  automationThemeOrder,
  type AutomationQuestion,
  type AutomationTheme,
} from "./questions";
import { checkShortAnswer, isShortAnswerCorrect } from "./shortAnswer";

type ThemeFilter = "tous" | AutomationTheme;
type PracticeStatus = "checked" | "revealed";

const SIMULATION_COUNT = 12;

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const targetIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[targetIndex]] = [copy[targetIndex], copy[index]];
  }
  return copy;
}

function drawBalancedQuestions(
  questions: readonly AutomationQuestion[],
  count: number,
): AutomationQuestion[] {
  const quotas: Record<AutomationTheme, number> = {
    calcul: 3,
    algebre: 2,
    proportions: 2,
    fonctions: 2,
    geometrie: 1,
    statistiques: 1,
    probabilites: 1,
  };

  const picked: AutomationQuestion[] = [];
  const usedIds = new Set<string>();

  for (const theme of automationThemeOrder) {
    const pool = shuffle(questions.filter((q) => q.theme === theme));
    for (const question of pool.slice(0, quotas[theme])) {
      picked.push(question);
      usedIds.add(question.id);
    }
  }

  if (picked.length < count) {
    const rest = shuffle(questions.filter((q) => !usedIds.has(q.id)));
    picked.push(...rest.slice(0, count - picked.length));
  }

  return shuffle(picked.slice(0, count));
}

function formatFrenchScore(points: number): string {
  return Number.isInteger(points) ? String(points) : points.toFixed(1).replace(".", ",");
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function AutomatismesTrainer() {
  const questions = automationQuestions;
  const [filter, setFilter] = useState<ThemeFilter>("tous");
  const [practiceInputs, setPracticeInputs] = useState<Record<string, string>>({});
  const [practiceStatus, setPracticeStatus] = useState<Record<string, PracticeStatus>>({});

  const [simulationQuestions, setSimulationQuestions] = useState<AutomationQuestion[]>([]);
  const [simulationInputs, setSimulationInputs] = useState<Record<string, string>>({});
  const [simulationCorrected, setSimulationCorrected] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const simulationRunning = simulationQuestions.length > 0 && !simulationCorrected;

  useEffect(() => {
    if (!simulationRunning) return;
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [simulationRunning]);

  const visibleQuestions =
    filter === "tous"
      ? questions
      : questions.filter((question) => question.theme === filter);

  const simulationScore = simulationQuestions.reduce(
    (score, question) =>
      score + (isShortAnswerCorrect(simulationInputs[question.id] ?? "", question) ? 1 : 0),
    0,
  );

  const simulationProgress = simulationQuestions.filter(
    (question) => (simulationInputs[question.id] ?? "").trim().length > 0,
  ).length;

  const themesToReview = useMemo(() => {
    if (!simulationCorrected) return [];

    return automationThemeOrder
      .map((theme) => ({
        theme,
        errors: simulationQuestions.filter(
          (question) =>
            question.theme === theme &&
            !isShortAnswerCorrect(simulationInputs[question.id] ?? "", question),
        ).length,
      }))
      .filter((item) => item.errors > 0);
  }, [simulationCorrected, simulationInputs, simulationQuestions]);

  function startSimulation() {
    setSimulationQuestions(drawBalancedQuestions(questions, SIMULATION_COUNT));
    setSimulationInputs({});
    setSimulationCorrected(false);
    setElapsedSeconds(0);
  }

  function handlePracticeSubmit(event: FormEvent<HTMLFormElement>, questionId: string) {
    event.preventDefault();
    if (!(practiceInputs[questionId] ?? "").trim()) return;
    setPracticeStatus((current) => ({ ...current, [questionId]: "checked" }));
  }

  function resetPracticeQuestion(questionId: string) {
    setPracticeInputs((current) => {
      const next = { ...current };
      delete next[questionId];
      return next;
    });
    setPracticeStatus((current) => {
      const next = { ...current };
      delete next[questionId];
      return next;
    });
  }

  return (
    <div className="space-y-16">
      <section
        id="simulation"
        className="scroll-mt-24 rounded-3xl border-2 border-violet-200 bg-violet-50 p-4 sm:p-8"
      >
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-violet-800">
          Format 2027 · réponses courtes · mode local sans données enregistrées
        </p>
        <h2 className="mt-3 text-2xl font-bold text-slate-950 sm:text-3xl">
          Simulation automatismes — 6 points sans calculatrice
        </h2>
        <p className="mt-4 max-w-3xl leading-7 text-slate-700">
          Tirage équilibré de {SIMULATION_COUNT} questions à réponses courtes (0,5 point par question, soit 6 points).
          Écris chaque résultat directement, sans propositions. Le nombre de questions
          et le chronomètre local sont des repères d’entraînement SprintMaths : la note de
          service du 11 septembre 2026 fixe le barème global de 6 points, sans imposer de
          nombre fixe de questions ni de durée séparée pour la partie 1.
        </p>

        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-700">
          <strong>Comment saisir :</strong> fractions <code>3/7</code>, puissances{" "}
          <code>x^2</code>, produits <code>2*x</code> ou <code>2x</code>, intervalles{" "}
          <code>]0 ; 5[</code> ou <code>0 &lt; x &lt; 5</code>, infini <code>+inf</code>,
          pourcentages <code>12 %</code>. Les écritures équivalentes sont acceptées ; quand
          la consigne impose une forme (fraction irréductible, pourcentage, développé
          réduit…), elle est rappelée sous le champ.
        </p>

        {simulationQuestions.length === 0 ? (
          <button
            type="button"
            onClick={startSimulation}
            className="mt-6 min-h-12 w-full rounded-full bg-violet-800 px-6 py-3 font-bold text-white hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-900 sm:w-auto"
          >
            Lancer une série de 12 questions
          </button>
        ) : (
          <div className="mt-7 space-y-7">
            <div className="rounded-2xl border border-violet-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-slate-800">
                <span>
                  Progression : {simulationProgress}/{SIMULATION_COUNT} réponses saisies
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-violet-950">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Chrono local : {formatDuration(elapsedSeconds)}</span>
                </span>
              </div>
              <progress
                value={simulationProgress}
                max={SIMULATION_COUNT}
                aria-label="Progression de la simulation"
                className="mt-3 h-3 w-full accent-violet-700"
              >
                {simulationProgress} sur {SIMULATION_COUNT}
              </progress>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Repère conseillé SprintMaths : 20 à 25 minutes sans calculatrice (non bloquant).
              </p>
            </div>

            <ol className="grid gap-5 lg:grid-cols-2">
              {simulationQuestions.map((question, index) => {
                const inputId = `sim-input-${question.id}`;
                const hintId = `sim-hint-${question.id}`;
                const typed = simulationInputs[question.id] ?? "";
                const verdict = checkShortAnswer(typed, question);
                const correct = verdict.status === "correct";

                return (
                  <li
                    key={question.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-800">
                      Question {index + 1} · {automationThemeLabels[question.theme]} · {question.chapter}
                    </p>
                    <label
                      htmlFor={inputId}
                      className="mt-3 block font-bold leading-7 text-slate-950 break-words"
                    >
                      {question.prompt}
                    </label>
                    <input
                      id={inputId}
                      type="text"
                      inputMode="text"
                      autoComplete="off"
                      spellCheck={false}
                      disabled={simulationCorrected}
                      aria-describedby={hintId}
                      placeholder={question.placeholder}
                      value={typed}
                      onChange={(event) =>
                        setSimulationInputs((current) => ({
                          ...current,
                          [question.id]: event.target.value,
                        }))
                      }
                      className="mt-3 block min-h-11 w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-base text-slate-950 placeholder:text-slate-400 focus:border-violet-700 focus:outline-none disabled:bg-slate-50"
                    />
                    <p id={hintId} className="mt-1.5 text-xs leading-5 text-slate-600">
                      {question.formatHint}
                    </p>

                    {simulationCorrected ? (
                      <div
                        className={`mt-4 rounded-xl p-4 text-sm leading-6 ${
                          correct
                            ? "bg-emerald-50 text-emerald-950"
                            : "bg-amber-50 text-amber-950"
                        }`}
                      >
                        <p className="flex items-center gap-2 font-bold">
                          {correct ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {correct
                              ? `Bonne réponse (+0,5 pt) : ${question.expectedAnswer}`
                              : `Réponse attendue : ${question.expectedAnswer}`}
                          </span>
                        </p>
                        {!correct ? (
                          <p className="mt-1 text-xs font-semibold">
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

            {!simulationCorrected ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSimulationCorrected(true)}
                  className="min-h-12 w-full rounded-full bg-violet-800 px-6 py-3 font-bold text-white hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-900 sm:w-auto"
                >
                  Terminer et corriger ({simulationProgress}/{SIMULATION_COUNT})
                </button>
                <button
                  type="button"
                  onClick={startSimulation}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-violet-700 bg-white px-5 py-3 font-bold text-violet-900 hover:bg-violet-50 sm:w-auto"
                >
                  <RefreshCcw className="h-4 w-4" aria-hidden="true" />
                  Changer le tirage
                </button>
              </div>
            ) : (
              <section
                aria-live="polite"
                className="rounded-2xl border border-violet-200 bg-white p-5 sm:p-6"
              >
                <h3 className="text-2xl font-bold text-slate-950">
                  Résultat indicatif : {simulationScore}/{SIMULATION_COUNT}, soit{" "}
                  {formatFrenchScore(simulationScore / 2)}/6
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Temps écoulé : {formatDuration(elapsedSeconds)}. La correction automatique
                  compare les valeurs (fractions, décimaux, expressions, intervalles) et
                  accepte les écritures équivalentes, sauf quand la consigne impose une
                  forme (fraction irréductible, pourcentage, écriture scientifique,
                  développé réduit, factorisé). Une saisie complexe peut rester non
                  reconnue : compare-la alors à la réponse attendue ci-dessus.
                </p>
                {themesToReview.length > 0 ? (
                  <div className="mt-4">
                    <p className="font-bold text-slate-950">Thèmes à retravailler</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {themesToReview.map((item) => (
                        <li
                          key={item.theme}
                          className="rounded-full bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-950"
                        >
                          {automationThemeLabels[item.theme]} · {item.errors} erreur
                          {item.errors > 1 ? "s" : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="mt-3 font-semibold text-emerald-800">
                    Aucun thème en erreur sur ce tirage.
                  </p>
                )}
                <button
                  type="button"
                  onClick={startSimulation}
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-violet-700 px-5 py-3 font-bold text-violet-800 hover:bg-violet-50 sm:w-auto"
                >
                  <RefreshCcw className="h-4 w-4" aria-hidden="true" />
                  Nouveau tirage
                </button>
              </section>
            )}
          </div>
        )}
      </section>

      <section id="entrainement" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-950 sm:text-3xl">
          50 questions à réponses courtes corrigées
        </h2>
        <p className="mt-3 max-w-3xl leading-7 text-slate-700">
          Entraîne-toi thème par thème selon les blocs officiels du programme 2026-2027.
          Écris ta réponse sans calculatrice, valide pour afficher la réponse attendue,
          l’explication en une ou deux lignes et le piège à éviter.
        </p>

        <div
          className="mt-6 flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrer les questions par thème"
        >
          <button
            type="button"
            aria-pressed={filter === "tous"}
            onClick={() => setFilter("tous")}
            className={`min-h-10 rounded-full border px-4 py-2 text-sm font-bold ${
              filter === "tous"
                ? "border-blue-900 bg-blue-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
            }`}
          >
            Tous ({questions.length})
          </button>
          {automationThemeOrder.map((theme) => {
            const count = questions.filter((question) => question.theme === theme).length;
            return (
              <button
                key={theme}
                type="button"
                aria-pressed={filter === theme}
                onClick={() => setFilter(theme)}
                className={`min-h-10 rounded-full border px-4 py-2 text-sm font-bold ${
                  filter === theme
                    ? "border-blue-900 bg-blue-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                }`}
              >
                {automationThemeLabels[theme]} ({count})
              </button>
            );
          })}
        </div>

        <p className="mt-5 text-sm font-semibold text-slate-600" aria-live="polite">
          {visibleQuestions.length} question{visibleQuestions.length > 1 ? "s" : ""} affichée
          {visibleQuestions.length > 1 ? "s" : ""}
        </p>

        <ol className="mt-6 grid gap-5 lg:grid-cols-2">
          {visibleQuestions.map((question, index) => {
            const inputId = `practice-input-${question.id}`;
            const hintId = `practice-hint-${question.id}`;
            const typed = practiceInputs[question.id] ?? "";
            const status = practiceStatus[question.id];
            const isShown = Boolean(status);
            const verdict = status === "checked" ? checkShortAnswer(typed, question) : null;
            const correct = verdict?.status === "correct";

            return (
              <li
                key={question.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
              >
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-800">
                  {automationThemeLabels[question.theme]} · {question.chapter}
                </p>

                <form
                  onSubmit={(event) => handlePracticeSubmit(event, question.id)}
                  className="mt-3"
                >
                  <label
                    htmlFor={inputId}
                    className="block text-base font-bold leading-7 text-slate-950 break-words sm:text-lg"
                  >
                    {filter === "tous" ? `${index + 1}. ` : ""}
                    {question.prompt}
                  </label>

                  <input
                    id={inputId}
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={isShown}
                    aria-describedby={hintId}
                    placeholder={question.placeholder}
                    value={typed}
                    onChange={(event) =>
                      setPracticeInputs((current) => ({
                        ...current,
                        [question.id]: event.target.value,
                      }))
                    }
                    className="mt-3 block min-h-11 w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-base text-slate-950 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none disabled:bg-slate-50"
                  />
                  <p id={hintId} className="mt-1.5 text-xs leading-5 text-slate-600">
                    {question.formatHint}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {!isShown ? (
                      <>
                        <button
                          type="submit"
                          disabled={!typed.trim()}
                          className="min-h-11 rounded-full bg-blue-900 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          Vérifier
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPracticeStatus((current) => ({
                              ...current,
                              [question.id]: "revealed",
                            }))
                          }
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-blue-400 hover:bg-blue-50"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                          Voir la réponse
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => resetPracticeQuestion(question.id)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-blue-400 hover:bg-blue-50"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        Réessayer
                      </button>
                    )}
                  </div>
                </form>

                {isShown ? (
                  <div
                    aria-live="polite"
                    className={`mt-4 rounded-xl p-4 text-sm leading-6 ${
                      status === "revealed"
                        ? "bg-blue-50 text-blue-950"
                        : correct
                          ? "bg-emerald-50 text-emerald-950"
                          : "bg-amber-50 text-amber-950"
                    }`}
                  >
                    <p className="flex items-center gap-2 font-bold">
                      {status === "checked" ? (
                        correct ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        )
                      ) : null}
                      <span>
                        {status === "revealed"
                          ? `Réponse attendue : ${question.expectedAnswer}`
                          : correct
                            ? `Bonne réponse : ${question.expectedAnswer}`
                            : `Réponse attendue : ${question.expectedAnswer}`}
                      </span>
                    </p>
                    {status === "checked" && !correct ? (
                      <p className="mt-1 text-xs font-semibold">
                        Ta saisie : {typed.trim()}
                      </p>
                    ) : null}
                    {verdict?.note ? (
                      <p className="mt-1 text-xs font-semibold">{verdict.note}</p>
                    ) : null}
                    <p className="mt-2">{question.explanation}</p>
                    <p className="mt-2">
                      <strong>Piège :</strong> {question.trap}
                    </p>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
