"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { activateBetaAccess } from "@/actions/beta";
import {
  resolvePostAuthRedirect,
  sanitizeAppReturnPath,
} from "@/lib/accessNavigation";
import { setStorageItem } from "@/lib/storageKeys";
import { trackCompleteRegistration } from "@/lib/tracking";
import { PurchaseTracker } from "@/components/tracking/PurchaseTracker";

function MerciContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = sanitizeAppReturnPath(searchParams.get("next"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activatedNeedsReconnect, setActivatedNeedsReconnect] = useState(false);
  const [activatedWrongPackNotice, setActivatedWrongPackNotice] = useState<
    string | null
  >(null);

  const connexionHref = safeNext
    ? `/connexion?next=${encodeURIComponent(safeNext)}`
    : "/connexion";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setActivatedNeedsReconnect(false);
    setActivatedWrongPackNotice(null);

    const formData = new FormData(e.currentTarget);
    const parentEmail = ((formData.get("parentEmail") as string) || "").trim();
    const studentPseudo = (
      (formData.get("studentPseudo") as string) || ""
    ).trim();
    const rawExamGoal = ((formData.get("examGoal") as string) || "").trim();
    const currentLevel = (
      (formData.get("currentLevel") as string) || ""
    ).trim();
    const accessCode = ((formData.get("accessCode") as string) || "").trim();

    const result = await activateBetaAccess({
      parentEmail,
      studentPseudo,
      examGoal: rawExamGoal || undefined,
      currentLevel,
      accessCode,
    });

    if (result.success) {
      trackCompleteRegistration({
        exam_goal: result.examGoal,
        level: currentLevel,
        source_page: "/merci",
      });

      setStorageItem(
        "studentProfile",
        JSON.stringify({
          betaAccessId: result.betaAccessId,
          parentEmail: parentEmail.toLowerCase(),
          studentPseudo,
          examGoal: result.examGoal,
          currentLevel,
        }),
      );

      const { destination, blockedPaidTarget } = resolvePostAuthRedirect({
        requestedNext: safeNext,
        offerId: result.offerId,
      });

      if (blockedPaidTarget) {
        const spaceLabel =
          result.offerLabel ?? "votre espace existant";
        setActivatedWrongPackNotice(
          `Votre espace (${spaceLabel}) a bien été créé, mais ce code ne donne pas accès au Pack Première spécialité maths 2027. Ouvrez votre espace ci-dessous ou activez votre code Pack Première.`,
        );
        setLoading(false);
        return;
      }

      router.push(destination);
    } else {
      setError(
        result.message ||
          "Une erreur est survenue. Vérifiez votre code d'accès personnel ou contactez-nous.",
      );
      setActivatedNeedsReconnect(Boolean(result.activated));
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <PurchaseTracker />
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-900">
            Votre accès SprintMaths est prêt
          </h1>
          <p className="mt-2 text-gray-600">
            Créez maintenant l’espace élève pour commencer les révisions.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
          <strong>
            Vous avez acheté un pack SprintMaths ou reçu un accès pilote gratuit
            ?
          </strong>{" "}
          Collez votre code personnel ci-dessous pour créer l’espace élève.
          Après un achat, le code est envoyé automatiquement par email ; pour un
          accès pilote, il vous est transmis par SprintMaths.
        </div>

        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-amber-900">
          Vous venez de payer et vous ne voyez pas l’email ? Vérifiez vos spams
          ou contactez{" "}
          <a
            href="mailto:contact@sprintmaths.com"
            className="font-semibold underline"
          >
            contact@sprintmaths.com
          </a>
          .
        </div>

        <p className="text-center text-sm text-gray-500">
          Vous avez déjà créé un espace ?{" "}
          <Link
            href={connexionHref}
            className="text-indigo-600 hover:underline font-medium"
          >
            Se connecter
          </Link>
        </p>

        {activatedWrongPackNotice && (
          <div className="p-4 bg-indigo-50 text-indigo-900 text-sm rounded-xl border border-indigo-200 space-y-3">
            <p>{activatedWrongPackNotice}</p>
            <Link
              href="/app"
              className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
            >
              Accéder à mon espace élève
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="merci-parent-email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Parent
            </label>
            <input
              type="email"
              id="merci-parent-email"
              name="parentEmail"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="merci-student-pseudo"
              className="block text-sm font-medium text-gray-700"
            >
              Pseudo Élève
            </label>
            <input
              type="text"
              id="merci-student-pseudo"
              name="studentPseudo"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="merci-exam-goal"
              className="block text-sm font-medium text-gray-700"
            >
              Objectif
            </label>
            <select
              id="merci-exam-goal"
              name="examGoal"
              defaultValue=""
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 bg-white"
            >
              <option value="">Automatique selon votre code d&apos;accès</option>
              <option value="brevet">Brevet des collèges</option>
              <option value="bac-premiere">Bac de maths (Première)</option>
              <option value="terminale">Bac Terminale</option>
            </select>
            <p className="mt-1.5 text-xs text-gray-500">
              Pour un code lié à un pack acheté, l&apos;objectif du pack est
              appliqué automatiquement par le serveur. Choisissez une classe
              uniquement pour un ancien code ou un accès pilote.
            </p>
          </div>

          <div>
            <label
              htmlFor="merci-current-level"
              className="block text-sm font-medium text-gray-700"
            >
              Niveau ressenti en maths
            </label>
            <select
              id="merci-current-level"
              name="currentLevel"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 bg-white"
            >
              <option value="">Sélectionner...</option>
              <option value="very_hard">Très en difficulté</option>
              <option value="medium">Moyen</option>
              <option value="good">Plutôt à l&apos;aise</option>
              <option value="very_good">Très à l&apos;aise</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="merci-access-code"
              className="block text-sm font-medium text-gray-700"
            >
              Code d’accès
            </label>
            <input
              type="text"
              id="merci-access-code"
              name="accessCode"
              required
              placeholder="MATH-XXXX"
              autoComplete="off"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 uppercase"
            />
            <p className="mt-2 text-xs text-gray-500">
              Utilisez le code reçu après votre achat ou pour votre accès
              pilote, avec l’email parent auquel il est associé.
            </p>
            <Link
              href={connexionHref}
              className="mt-2 inline-block text-xs font-medium text-indigo-600 hover:underline"
            >
              J&apos;ai déjà créé mon espace élève
            </Link>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200 space-y-2">
              <p>{error}</p>
              {activatedNeedsReconnect && (
                <Link
                  href={connexionHref}
                  className="inline-block font-semibold text-indigo-700 hover:underline"
                >
                  → Ouvrir la page de connexion
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {loading ? "Création en cours..." : "Créer l’accès élève"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function MerciPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
          <div className="text-sm text-gray-500">Chargement...</div>
        </main>
      }
    >
      <MerciContent />
    </Suspense>
  );
}
