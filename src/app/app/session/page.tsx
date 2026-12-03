"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getQuestionsByExamGoal, getQuestionsByTopic, pickRandomQuestions, Question, type ExamGoal } from "@/data/questions";
import { savePracticeSession } from "@/actions/beta";
import { getStorageItem, setStorageItem } from "@/lib/storageKeys";
import { parseStoredJson, useStorageItemValue } from "@/lib/useStorageItemValue";
import { trackEvent } from "@/lib/tracking";
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react";

type StudentProfile = {
  betaAccessId: string;
  parentEmail: string;
  studentPseudo: string;
  examGoal: ExamGoal;
};

type SessionResult = {
  date: string;
  examGoal: ExamGoal;
  score: number;
  totalQuestions: number;
  topics: string[];
  saveStatus: "response_received" | "refused" | "unconfirmed";
};

type CompletedSession = {
  result: SessionResult;
  localAvailable: boolean;
};

function storeResult(result: SessionResult) {
  const serialized = JSON.stringify(result);
  setStorageItem("lastSessionResult", serialized);
  return getStorageItem("lastSessionResult") === serialized;
}

function SessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTopic = searchParams.get("topic");
  const storedProfile = useStorageItemValue("studentProfile");
  const profile = useMemo(
    () => parseStoredJson<StudentProfile>(storedProfile),
    [storedProfile],
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [completedSession, setCompletedSession] = useState<CompletedSession | null>(null);
  const completionStarted = useRef(false);
  const answeredQuestion = useRef<number | null>(null);

  useEffect(() => {
    if (storedProfile !== undefined && !profile) {
      router.push("/merci");
    }
  }, [profile, router, storedProfile]);

  const sessionQuestions = useMemo(() => {
    if (!profile) {
      return [];
    }
    // Filter questions based on mode (topic or global)
    let sourceQuestions: Question[] = [];
    if (requestedTopic) {
      sourceQuestions = getQuestionsByTopic(profile.examGoal, requestedTopic);
    } else {
      sourceQuestions = getQuestionsByExamGoal(profile.examGoal);
    }

    return pickRandomQuestions(sourceQuestions, 5);
  }, [profile, requestedTopic]);

  if (!profile || sessionQuestions.length === 0) {
    return <div className="text-center mt-20 text-slate-500">Préparation de ta session...</div>;
  }

  const currentQuestion = sessionQuestions[currentIndex];
  const isLastQuestion = currentIndex === sessionQuestions.length - 1;

  const handleOptionSelect = (index: number) => {
    if (showExplanation || answeredQuestion.current === currentIndex) return;
    answeredQuestion.current = currentIndex;
    setSelectedOption(index);
    setShowExplanation(true);

    if (index === currentQuestion.correctOptionIndex) {
      setScore(s => s + 1);
    }
  };

  const handleNext = async () => {
    if (!showExplanation || completionStarted.current) return;
    if (isLastQuestion) {
      // This guard is synchronous: neither a double click nor a later error
      // may submit this session twice (the server has no idempotency key).
      completionStarted.current = true;
      setIsSaving(true);
      const topicsSeen = Array.from(new Set(sessionQuestions.map(q => q.topic)));
      const sessionResult: SessionResult = {
        date: new Date().toISOString(),
        examGoal: profile.examGoal,
        score,
        totalQuestions: sessionQuestions.length,
        topics: topicsSeen,
        saveStatus: "unconfirmed",
      };
      storeResult(sessionResult);
      const parsedHistory = parseStoredJson<unknown>(getStorageItem("sessionHistory"));
      const history = Array.isArray(parsedHistory) ? parsedHistory : [];
      setStorageItem("sessionHistory", JSON.stringify([...history, sessionResult].slice(-20)));

      let saveStatus: SessionResult["saveStatus"] = "unconfirmed";
      try {
        const response = await savePracticeSession({
          betaAccessId: profile.betaAccessId,
          parentEmail: profile.parentEmail,
          studentPseudo: profile.studentPseudo,
          examGoal: profile.examGoal,
          score,
          totalQuestions: sessionQuestions.length,
          topics: topicsSeen,
        });
        saveStatus = response.success ? "response_received" : "refused";
      } catch {
        // A lost response does not establish whether the server wrote anything.
        // Keep the result in memory; never retry the action automatically.
      } finally {
        setIsSaving(false);
      }

      const result = { ...sessionResult, saveStatus };
      const localAvailable = storeResult(result);
      setCompletedSession({ result, localAvailable });
      if (saveStatus === "response_received" && localAvailable) {
        router.push("/app/session/result");
      }
    } else {
      // Close this step immediately, including before React's next render.
      if (answeredQuestion.current !== currentIndex) return;
      answeredQuestion.current = null;
      setSelectedOption(null);
      setShowExplanation(false);
      setCurrentIndex(i => i + 1);
    }
  };

  const viewLocalResult = () => {
    if (!completedSession) return;
    const { result } = completedSession;
    // Recheck at the actual click: another tab may have replaced this value.
    if (getStorageItem("lastSessionResult") !== JSON.stringify(result)) {
      setCompletedSession({ result, localAvailable: false });
      return;
    }
    if (result.saveStatus !== "response_received") {
      trackEvent("click_practice_local_result", {
        source_page: "/app/session",
        destination_page: "/app/session/result",
        cta_location: "session_save_warning",
        intent: result.saveStatus === "refused" ? "save_refused" : "save_unconfirmed",
      });
    }
    router.push("/app/session/result");
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[70vh]">
      {/* Header progress */}
      <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">Question {currentIndex + 1} / {sessionQuestions.length}</span>
        <div className="flex gap-1">
          {sessionQuestions.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-2 w-8 rounded-full transition-colors ${
                idx < currentIndex ? 'bg-indigo-600' : idx === currentIndex ? 'bg-indigo-300' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question Content */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-block px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold tracking-wide uppercase">
              {currentQuestion.topicLabel}
            </span>
            <span className="text-sm font-bold text-slate-400">Score: {score}</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 leading-snug">
            {currentQuestion.question}
          </h2>
        </div>

        <div className="space-y-3 flex-1">
          {currentQuestion.options.map((option, idx) => {
            let btnClass = "w-full text-left p-4 rounded-xl border-2 transition-all ";
            
            if (!showExplanation) {
              btnClass += "border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-700 active:bg-slate-100";
            } else {
              if (idx === currentQuestion.correctOptionIndex) {
                btnClass += "border-emerald-500 bg-emerald-50 text-emerald-800";
              } else if (idx === selectedOption) {
                btnClass += "border-red-500 bg-red-50 text-red-800";
              } else {
                btnClass += "border-slate-200 bg-white text-slate-400 opacity-50";
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionSelect(idx)}
                disabled={showExplanation}
                className={btnClass}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-lg">{option}</span>
                  {showExplanation && idx === currentQuestion.correctOptionIndex && <CheckCircle2 className="text-emerald-500" size={20} />}
                  {showExplanation && idx === selectedOption && idx !== currentQuestion.correctOptionIndex && <XCircle className="text-red-500" size={20} />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation Area */}
        {showExplanation && (
          <div className="mt-6 animate-in slide-in-from-bottom-4 fade-in duration-300">
            <div className={`p-4 rounded-xl ${
              selectedOption === currentQuestion.correctOptionIndex 
                ? "bg-emerald-50 border border-emerald-100" 
                : "bg-red-50 border border-red-100"
            }`}>
              <p className="font-semibold mb-1 flex items-center gap-2">
                {selectedOption === currentQuestion.correctOptionIndex ? (
                  <><CheckCircle2 size={18} className="text-emerald-600"/> Correct !</>
                ) : (
                  <><XCircle size={18} className="text-red-600"/> Pas tout à fait...</>
                )}
              </p>
              <p className="text-slate-700 text-sm leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Action */}
      <div className="p-4 bg-slate-50 border-t border-slate-200">
        {completedSession ? (
          <div role="status" aria-live="polite" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <h2 className="font-bold">
              {completedSession.result.saveStatus === "response_received"
                ? "Résultat disponible ici"
                : "Enregistrement non confirmé"}
            </h2>
            <p className="mt-2 text-sm">
              Ton résultat : {completedSession.result.score} / {completedSession.result.totalQuestions}.
              {completedSession.result.saveStatus === "refused"
                ? " La sauvegarde a été refusée. Aucune nouvelle tentative ne sera envoyée."
                : completedSession.result.saveStatus === "unconfirmed"
                  ? " La réponse n’a pas pu être confirmée. La séance a peut-être été enregistrée ; aucune nouvelle tentative ne sera envoyée."
                  : completedSession.localAvailable
                    ? " La réponse de sauvegarde a été reçue."
                    : " La réponse a été reçue, mais le résultat n’est pas disponible dans le stockage de cet appareil."}
            </p>
            <p className="mt-2 text-sm">
              {completedSession.localAvailable
                ? "Ton résultat est disponible sur cet appareil. Tu peux le consulter sans renvoyer la séance."
                : "Le stockage de cet appareil est indisponible ou a changé. Ton résultat reste visible ici, mais sa conservation après avoir quitté cette page n’est pas garantie."}
            </p>
            {completedSession.localAvailable && (
              <button
                type="button"
                onClick={viewLocalResult}
                className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Consulter mon résultat sur cet appareil
              </button>
            )}
          </div>
        ) : <button
          onClick={handleNext}
          disabled={!showExplanation || isSaving}
          className="w-full flex items-center justify-center gap-2 py-4 px-4 border border-transparent rounded-xl shadow-sm text-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSaving ? "Sauvegarde..." : isLastQuestion ? "Voir mon résultat" : "Question suivante"}
          {!isSaving && <ArrowRight size={20} />}
        </button>}
      </div>
    </div>
  );
}

export default function SessionPage() {
  return (
    <Suspense fallback={<div className="text-center mt-20 text-slate-500">Chargement...</div>}>
      <SessionContent />
    </Suspense>
  );
}
