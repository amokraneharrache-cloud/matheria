"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, AlertTriangle, CheckCircle2, PlayCircle, BookOpen, Sparkles, Target } from "lucide-react";
import type { PlanDuration, RevisionPlan, RevisionTask } from "@/data/revisionPlans";
import { getAvailableTopics } from "@/data/topicCatalog";
import type { ExamGoal } from "@/data/questions/types";
import { parseStoredJson, useStorageItemValue } from "@/lib/useStorageItemValue";
import { setStorageItem } from "@/lib/storageKeys";
import { trackEvent } from "@/lib/tracking";
import { buildNextTestPlan, getDefaultNextTestDateIso, getNextTestDaysLeft, type NextTestPlanConfig } from "@/lib/nextTestPlan";

type PlanMode = PlanDuration | "next-test";

function readNextTestConfig(value: string | null | undefined, examGoal?: ExamGoal): NextTestPlanConfig | null {
  const config = parseStoredJson<NextTestPlanConfig>(value);
  return config && typeof config.topic === "string" && typeof config.testDateIso === "string"
    && typeof config.createdAtIso === "string" && examGoal
    && getAvailableTopics(examGoal).some(t => t.topic === config.topic) ? config : null;
}

type TopicScore = { topic: string; label: string; avg: number; status: "weak" | "ok" | "mastered" };

type StudentProfile = {
  examGoal: ExamGoal;
};

type SessionHistory = {
  examGoal: ExamGoal;
  score: number;
  totalQuestions: number;
  topics: string[];
};

function computeTopicScores(examGoal: ExamGoal, history: SessionHistory[]): TopicScore[] {
  const available = getAvailableTopics(examGoal);
  const scores: TopicScore[] = [];
  available.forEach(t => {
    const tSessions = history.filter((h) => h.examGoal === examGoal && h.topics.length === 1 && h.topics[0] === t.topic);
    if (tSessions.length > 0) {
      const sum = tSessions.reduce((a, c) => a + c.score, 0);
      const tot = tSessions.reduce((a, c) => a + c.totalQuestions, 0);
      const avg = Math.round((sum / tot) * 100);
      scores.push({ topic: t.topic, label: t.label, avg, status: avg < 60 ? "weak" : avg > 80 ? "mastered" : "ok" });
    }
  });
  scores.sort((a, b) => a.avg - b.avg);
  return scores;
}

export type PlansByDuration = Partial<Record<PlanDuration, RevisionPlan>>;

// `plans` est chargé côté serveur après vérification du droit d'accès : les plans de révision
// ne font jamais partie du JavaScript public.
export function PlanClient({ plans }: { plans: PlansByDuration }) {
  const router = useRouter();
  const storedProfile = useStorageItemValue("studentProfile");
  const storedHistory = useStorageItemValue("sessionHistory");
  const storedNextTestConfig = useStorageItemValue("nextTestPlanConfig");
  const profile = useMemo(
    () => parseStoredJson<StudentProfile>(storedProfile),
    [storedProfile],
  );
  const history = useMemo(
    () => {
      const parsed = parseStoredJson<SessionHistory[]>(storedHistory);
      return Array.isArray(parsed) ? parsed : [];
    },
    [storedHistory],
  );
  const [selectedMode, setSelectedMode] = useState<PlanMode | null>(null);
  const nextTestConfig = readNextTestConfig(storedNextTestConfig, profile?.examGoal);
  const duration = selectedMode ?? (profile?.examGoal === "terminale" && nextTestConfig ? "next-test" : "7-days");

  useEffect(() => {
    if (storedProfile !== undefined && !profile) { router.push("/merci"); }
  }, [profile, router, storedProfile]);

  const plan: RevisionPlan | null = profile && duration !== "next-test" ? plans[duration] || null : null;
  const topicScores = profile ? computeTopicScores(profile.examGoal, history) : [];

  if (!profile) return <div className="text-center mt-20 text-slate-500">Chargement du plan...</div>;

  const goalLabel = profile.examGoal === "brevet" ? "Brevet" : profile.examGoal === "terminale" ? "Bac Terminale" : "Bac Première";
  const weakTopics = topicScores.filter(t => t.status === "weak").slice(0, 3);
  const hasHistory = topicScores.length > 0;

  const totalMinutes = plan ? plan.tasks.reduce((a, t) => a + t.estimatedMinutes, 0) : 0;
  const totalDays = plan ? plan.tasks[plan.tasks.length - 1]?.day || 0 : 0;
  const avgMinPerDay = totalDays > 0 ? Math.round(totalMinutes / totalDays) : 0;

  // Group tasks by day
  const tasksByDay: Record<number, RevisionTask[]> = {};
  plan?.tasks.forEach(t => { if (!tasksByDay[t.day]) tasksByDay[t.day] = []; tasksByDay[t.day].push(t); });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-4">
        <Link href="/app" className="p-2 -ml-2 rounded-full hover:bg-slate-200 transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <h1 className="text-xl font-bold text-slate-800">Ton plan de révision</h1>
      </div>

      <div className="p-5 space-y-6">
        {/* Objectif */}
        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <Calendar className="w-4 h-4 text-indigo-500" />
          Objectif : <span className="font-bold text-slate-800">{goalLabel}</span>
        </div>

        {/* Duration Selector */}
        <div role="group" aria-label="Choisir un plan de révision" className="grid grid-cols-2 gap-2">
          {(["next-test", "7-days", "14-days"] as PlanMode[]).map(d => (
            <button
              key={d}
              type="button"
              aria-pressed={duration === d}
              onClick={() => setSelectedMode(d)}
              className={`${d === "next-test" ? "col-span-2" : ""} min-w-0 py-3 px-2 rounded-xl text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                duration === d
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {d === "next-test" ? "Prochain contrôle (7j)" : d === "7-days" ? "7 jours" : "14 jours"}
            </button>
          ))}
        </div>

        {duration === "next-test" && (
          <NextTestPlanContent
            key={profile.examGoal}
            examGoal={profile.examGoal}
            initialConfig={nextTestConfig}
            suggestedTopic={topicScores.find(t => t.status === "weak")?.topic}
          />
        )}

        {/* Summary */}
        {plan && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
            <h2 className="font-bold text-indigo-900 mb-1">{plan.title}</h2>
            <p className="text-sm text-indigo-700 mb-3">{plan.subtitle}</p>
            <div className="flex gap-4 text-xs font-semibold text-indigo-600">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{totalDays} jours</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />~{avgMinPerDay} min/jour</span>
            </div>
          </div>
        )}

        {/* CTAs Mode Bac */}
        {profile.examGoal === "terminale" && (
          <div className="flex gap-3">
            <Link href="/app/bac" className="flex-1 py-3 px-2 bg-indigo-600 text-white text-sm font-bold rounded-xl text-center shadow-sm hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5">
              <Target className="w-4 h-4" />
              Sujets type bac
            </Link>
            <Link href="/app/methodes" className="flex-1 py-3 px-2 bg-white border-2 border-slate-200 text-slate-700 text-sm font-bold rounded-xl text-center hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              Fiches méthodes
            </Link>
          </div>
        )}

        {/* Priorities Section */}
        {hasHistory ? (
          weakTopics.length > 0 ? (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <h3 className="font-semibold text-amber-900 flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Priorités détectées
              </h3>
              <div className="space-y-2">
                {weakTopics.map(t => (
                  <div key={t.topic} className="flex items-center justify-between text-sm">
                    <span className="text-amber-800 font-medium">{t.label}</span>
                    <span className="text-red-600 font-bold">{t.avg}% — à renforcer</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-emerald-900">Aucune faiblesse critique détectée</h3>
                <p className="text-sm text-emerald-700">Continue ton plan pour maintenir ton niveau.</p>
              </div>
            </div>
          )
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-slate-800">Affine ton plan</h3>
              <p className="text-sm text-slate-600">Commence par une session rapide pour que tes priorités apparaissent ici.</p>
            </div>
          </div>
        )}

        {/* Day-by-day tasks */}
        {plan && (
          <div className="space-y-4">
            {Object.entries(tasksByDay).map(([dayStr, tasks]) => {
              const day = parseInt(dayStr);
              return (
                <div key={day}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Jour {day}</h3>
                  {tasks.map(task => {
                    const topicScore = task.topic ? topicScores.find(ts => ts.topic === task.topic) : null;
                    const href = task.topic ? `/app/session?topic=${task.topic}` : "/app/chapitres";

                    return (
                      <div key={task.id} className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-slate-800 text-sm truncate">{task.title}</h4>
                            {topicScore && (
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                topicScore.status === "weak" ? "bg-red-100 text-red-700" :
                                topicScore.status === "mastered" ? "bg-emerald-100 text-emerald-700" :
                                "bg-slate-100 text-slate-600"
                              }`}>
                                {topicScore.status === "weak" ? "À renforcer" : topicScore.status === "mastered" ? "Maîtrisé" : `${topicScore.avg}%`}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mb-1.5">{task.description}</p>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> ~{task.estimatedMinutes} min
                          </span>
                        </div>
                        <Link
                          href={href}
                          className="shrink-0 p-2.5 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                          title="Faire la session"
                        >
                          {task.topic ? <PlayCircle className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function NextTestPlanContent({ examGoal, initialConfig, suggestedTopic }: {
  examGoal: ExamGoal;
  initialConfig: NextTestPlanConfig | null;
  suggestedTopic?: string;
}) {
  const topics = getAvailableTopics(examGoal);
  const [savedConfig, setSavedConfig] = useState<NextTestPlanConfig | null>(null);
  const [draft, setDraft] = useState<{ topic: string; testDateIso: string } | null>(null);
  const [defaultDate] = useState(() => getDefaultNextTestDateIso());
  const [saved, setSaved] = useState(false);
  const config = savedConfig ?? initialConfig;
  const topic = draft?.topic ?? config?.topic ?? suggestedTopic ?? topics[0]?.topic ?? "";
  const testDateIso = draft?.testDateIso ?? config?.testDateIso ?? defaultDate;
  const selectedTopic = topics.find(t => t.topic === topic);
  const appliedTopic = topics.find(t => t.topic === config?.topic) ?? topics.find(t => t.topic === suggestedTopic) ?? topics[0];
  const appliedDate = config?.testDateIso ?? defaultDate;
  const plan = appliedTopic ? buildNextTestPlan(examGoal, appliedTopic.topic, appliedTopic.label, appliedDate) : null;
  const daysLeft = getNextTestDaysLeft(appliedDate);
  const planDays = plan?.tasks.length ?? 0;
  const totalMinutes = plan?.tasks.reduce((sum, task) => sum + task.estimatedMinutes, 0) ?? 0;
  const dirty = topic !== appliedTopic?.topic || (testDateIso || defaultDate) !== appliedDate;

  function configure(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTopic) return;
    const nextConfig: NextTestPlanConfig = {
      topic,
      testDateIso: testDateIso || defaultDate,
      createdAtIso: config?.createdAtIso ?? new Date().toISOString(),
    };
    setStorageItem("nextTestPlanConfig", JSON.stringify(nextConfig));
    setSavedConfig(nextConfig);
    setDraft(null);
    setSaved(true);
    trackEvent("click_plan_next_test_configure", {
      exam_goal: examGoal,
      topic,
      days_left: getNextTestDaysLeft(nextConfig.testDateIso) ?? 7,
    });
  }

  return (
    <section aria-label="Préparer le prochain contrôle" className="min-w-0 space-y-4">
      <form onSubmit={configure} className="min-w-0 space-y-4 rounded-xl border border-indigo-100 bg-indigo-50 p-3">
        <div>
          <h2 className="font-bold text-indigo-900">Un chapitre, un contrôle, un plan</h2>
          <p className="mt-1 text-sm text-indigo-800">Révise en autonomie environ 15 min/jour avant ton DS. Ce plan ne prédit pas ta note.</p>
        </div>
        <div>
          <label htmlFor="next-test-topic" className="mb-1 block text-sm font-semibold text-slate-800">Chapitre du prochain contrôle</label>
          <select id="next-test-topic" value={topic} onChange={event => { setDraft({ topic: event.target.value, testDateIso }); setSaved(false); }}
            className="w-full min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-3 text-sm text-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-600">
            {topics.map(t => <option key={t.topic} value={t.topic}>{t.label}</option>)}
          </select>
        </div>
        <div className="min-w-0">
          <label htmlFor="next-test-date" className="mb-1 block text-sm font-semibold text-slate-800">Date du contrôle (facultative)</label>
          <input id="next-test-date" type="date" value={testDateIso} aria-describedby="next-test-date-hint"
            onChange={event => { setDraft({ topic, testDateIso: event.target.value }); setSaved(false); }}
            className="block w-full min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-3 text-sm text-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-600" />
          <p id="next-test-date-hint" className="mt-1 text-xs text-slate-600">Sans date, le plan commence aujourd’hui sur 7 jours.</p>
        </div>
        <button type="submit" disabled={!selectedTopic}
          className="w-full whitespace-normal rounded-xl bg-indigo-600 px-3 py-3 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50">
          {config ? "Mettre à jour mon plan" : "Générer mon plan 7 jours (15 min/jour)"}
        </button>
        <p role="status" className="text-xs text-slate-600">
          {dirty ? "Valide pour appliquer ces changements. Le plan affiché ci-dessous reste le précédent." : saved ? "Plan mis à jour. La sauvegarde sur cet appareil dépend de la disponibilité du stockage du navigateur." : config ? "Plan conservé sur cet appareil lorsque le stockage du navigateur est disponible." : "Valide pour conserver ce plan sur cet appareil lorsque le stockage du navigateur est disponible."}
        </p>
      </form>

      {plan && appliedTopic && (
        <>
          <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-3">
            <h2 className="font-bold text-indigo-900">{plan.title}</h2>
            <p className="mt-1 text-sm text-indigo-800">{plan.subtitle}</p>
            <p className="mt-2 text-xs font-semibold text-indigo-800">
              {planDays} jour{planDays > 1 ? "s" : ""} · ~{Math.round(totalMinutes / planDays)} min/jour
              {daysLeft !== null && daysLeft > 0 ? ` · Contrôle à J-${daysLeft}` : ""}
            </p>
          </div>
          <div className="space-y-3">
            {plan.tasks.map(task => (
              <article key={task.id} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700">
                  <span>Jour {task.day}</span>
                  <span className="rounded bg-indigo-50 px-2 py-1">{daysLeft === null ? `J-${8 - task.day}` : daysLeft <= 0 ? "Express" : `J-${Math.min(7, daysLeft) - task.day + 1}`}</span>
                  <span className="text-slate-500">{task.estimatedMinutes} min</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-800">{task.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{task.description}</p>
                <Link href={`/app/session?topic=${encodeURIComponent(appliedTopic.topic)}`}
                  onClick={() => trackEvent("click_plan_next_test_task", { exam_goal: examGoal, topic: appliedTopic.topic, day: task.day, task_type: task.taskType })}
                  className="mt-3 inline-flex max-w-full items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                  <PlayCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>Faire la séance du jour {task.day}</span>
                </Link>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
