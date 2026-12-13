import Link from "next/link";
import { ArrowLeft, Ban, Clock, PenLine } from "lucide-react";
import { PrintButton } from "@/components/marketing/PrintButton";
import { ContentBlocks, MathInlineText } from "@/components/premiere/MathContent";
import { requirePackPremiereAccess } from "@/lib/paidAccess";
import { isPremiereGuidesLocalPreviewEnabled } from "@/lib/premiere/localPreviewGate";
import { getPremiereSujetBlanc2 } from "@/lib/premiere/sujetBlanc2.server";
import { PREMIERE_TRAINING_METADATA } from "@/lib/premiere/trainingMetadata";
import { PremiereMockExamClient } from "./PremiereMockExamClient";

export const dynamic = "force-dynamic";

// Métadonnées génériques : jamais de titre du sujet avant le contrôle d'accès.
export const metadata = PREMIERE_TRAINING_METADATA;

export default async function PremiereSujetBlanc2Page() {
  // Garde serveur propre à la page, avant toute lecture du sujet.
  // L'aperçu local n'existe jamais en production (voir localPreviewGate).
  const localPreview = isPremiereGuidesLocalPreviewEnabled();
  if (!localPreview) {
    await requirePackPremiereAccess({
      returnTo: "/app/premiere/entrainement/sujet-blanc-2",
    });
  }

  const exam = getPremiereSujetBlanc2();

  return (
    <div className="space-y-5 pb-12 print:space-y-3 print:pb-0">
      {/* En-tête dédié impression A4 */}
      <header className="hidden print:block print:border-b print:border-slate-400 print:pb-2">
        <p className="text-[11px] font-bold uppercase tracking-wide text-black">
          {exam.subtitle} · Format 2027
        </p>
        <h1 className="mt-0.5 text-lg font-bold text-black">{exam.title}</h1>
        <p className="mt-0.5 text-xs text-black">
          Durée : {exam.examInfo.duration} · Coefficient : {exam.examInfo.coefficient} ·
          Calculatrice interdite · 20 points (6 + 12 + 2)
        </p>
      </header>

      {/* Navigation écran */}
      <div className="print:hidden">
        <Link
          href="/app/premiere/entrainement"
          className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-blue-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Retour au parcours Première
        </Link>
      </div>

      {/* En-tête écran */}
      <header className="space-y-2 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-900 border border-blue-200">
            Sujet blanc n° {exam.number} · Format 2027
          </span>
          {localPreview ? (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 border border-slate-200">
              Recette locale
            </span>
          ) : null}
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          {exam.title}
        </h1>
        <p className="text-xs leading-5 text-slate-600">
          {exam.subtitle} · {exam.authorship}
        </p>
      </header>

      {/* Consignes et cadre de l'épreuve */}
      <section
        aria-label="Page de garde et consignes"
        className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 print:rounded-lg print:border-slate-300 print:p-3 print:space-y-2"
      >
        <div className="grid gap-2.5 sm:grid-cols-3 print:grid-cols-3 print:gap-2">
          <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 print:bg-white print:p-2">
            <Clock className="h-4 w-4 shrink-0 text-blue-900 mt-0.5" aria-hidden="true" />
            <div className="text-xs leading-4">
              <p className="font-bold text-slate-900">Durée : {exam.examInfo.duration}</p>
              <p className="text-slate-600">Coefficient : {exam.examInfo.coefficient}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 print:bg-white print:border-slate-300 print:p-2">
            <Ban className="h-4 w-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
            <div className="text-xs leading-4">
              <p className="font-bold text-red-950 print:text-black">Calculatrice</p>
              <p className="text-red-900 print:text-black">Interdite</p>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-2.5 print:bg-white print:border-slate-300 print:p-2">
            <PenLine className="h-4 w-4 shrink-0 text-blue-900 mt-0.5" aria-hidden="true" />
            <div className="text-xs leading-4">
              <p className="font-bold text-blue-950 print:text-black">Barème : 20 points</p>
              <p className="text-blue-900 print:text-black">6 + 12 + 2 (langue)</p>
            </div>
          </div>
        </div>

        <ul className="space-y-1.5 text-xs leading-5 text-slate-700 print:text-[11px] print:leading-snug print:text-black">
          <li>
            <strong className="font-semibold text-slate-900">Épreuve préparée : </strong>
            {exam.examInfo.targetExam}
          </li>
          <li>
            <strong className="font-semibold text-slate-900">Textes de référence : </strong>
            {exam.examInfo.officialTexts}
          </li>
          <li>{exam.examInfo.part1Summary}</li>
          <li>{exam.examInfo.part2Summary}</li>
          <li>{exam.examInfo.languageNote}</li>
          <li>
            <strong className="font-semibold text-slate-900">Rédaction : </strong>
            {exam.examInfo.writingInstruction}
          </li>
        </ul>

        <p className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-xs leading-5 text-slate-700 print:bg-white print:text-[11px] print:leading-snug print:text-black">
          {exam.examInfo.sprintMathsNote}
        </p>

        <div className="pt-1 space-y-2 print:hidden">
          <PrintButton label="Imprimer l’énoncé seul (A4)" />
          <p className="text-xs leading-5 text-slate-600">
            L’impression produit uniquement l’énoncé (consignes, première partie et trois
            exercices), sans corrigé ni barème, même si le corrigé est déplié à l’écran.
          </p>
        </div>
      </section>

      {/* ÉNONCÉ — PREMIÈRE PARTIE */}
      <section
        aria-label="Énoncé de la première partie"
        className="rounded-xl border border-violet-200 bg-white p-4 space-y-3 print:break-before-page print:rounded-lg print:border-slate-300 print:p-3 print:space-y-2"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-violet-800 print:text-black">
            Énoncé · {exam.part1.pointsLabel} (12 × 0,5 pt)
          </p>
          <h2 className="text-base font-bold text-slate-900 print:text-sm print:text-black">
            {exam.part1.title} ({exam.part1.pointsLabel})
          </h2>
          <p className="text-xs italic leading-5 text-slate-700 print:text-[11px] print:leading-snug print:text-black">
            {exam.part1.instruction}
          </p>
        </div>

        <ol className="grid gap-2.5 print:grid-cols-2 print:gap-2">
          {exam.part1.questions.map((q) => (
            <li
              key={q.number}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-sm leading-6 text-slate-900 break-words print:break-inside-avoid print:bg-white print:border-slate-300 print:p-2 print:text-xs print:leading-snug print:text-black"
            >
              <span className="block text-[11px] font-bold uppercase tracking-wide text-violet-800 mb-1 print:text-[10px] print:mb-0.5 print:text-black">
                Question {q.number} ({q.pointsLabel})
              </span>
              <MathInlineText content={q.statement} />
            </li>
          ))}
        </ol>
      </section>

      {/* ÉNONCÉ — SECONDE PARTIE */}
      <section
        aria-label="Énoncé de la seconde partie"
        className="space-y-4 print:break-before-page print:space-y-3"
      >
        <div className="space-y-1 print:break-after-avoid">
          <p className="text-[11px] font-bold uppercase tracking-wide text-blue-800 print:text-black">
            Énoncé · {exam.part2.pointsLabel}
          </p>
          <h2 className="text-base font-bold text-slate-900 print:text-sm print:text-black">
            {exam.part2.title}
          </h2>
          <p className="text-xs italic leading-5 text-slate-700 print:text-[11px] print:leading-snug print:text-black">
            {exam.part2.instruction}
          </p>
        </div>

        {exam.part2.exercises.map((exercise) => (
          <article
            key={exercise.id}
            className={`rounded-xl border border-slate-200 bg-white p-4 space-y-3 print:rounded-lg print:border-slate-300 print:p-3 print:space-y-2 ${
              exercise.number > 1 ? "print:break-before-page" : ""
            }`}
          >
            <div className="space-y-0.5">
              <p className="text-[11px] font-bold uppercase tracking-wide text-blue-800 print:text-[10px] print:text-black">
                Exercice {exercise.number} · {exercise.pointsLabel}
              </p>
              <h3 className="text-base font-bold text-slate-900 print:text-sm print:text-black">
                {exercise.title}
              </h3>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-100 p-3 print:bg-white print:border-slate-200 print:p-2 print:[&_.text-sm]:text-xs print:[&_.leading-6]:leading-snug">
              <ContentBlocks blocks={exercise.context} />
            </div>

            <ol className="space-y-2.5 print:space-y-2">
              {exercise.questions.map((q) => (
                <li
                  key={q.number}
                  className="rounded-lg border border-slate-200 p-3 text-sm leading-6 text-slate-900 break-words print:break-inside-avoid print:border-slate-300 print:p-2 print:text-xs print:leading-snug print:text-black"
                >
                  <span className="font-bold text-slate-900">
                    {q.number}. ({q.pointsLabel}){" "}
                  </span>
                  <MathInlineText content={q.statement} />
                </li>
              ))}
            </ol>
          </article>
        ))}
      </section>

      {/* CORRIGÉ ET BARÈME (repliés par défaut, jamais imprimés) */}
      <PremiereMockExamClient exam={exam} />
    </div>
  );
}
