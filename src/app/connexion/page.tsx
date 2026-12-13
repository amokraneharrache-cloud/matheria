"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { restoreBetaAccess } from "@/actions/beta";
import {
  getConnexionNotice,
  PACK_PREMIERE_OFFER_ID,
  resolvePostAuthRedirect,
  sanitizeAppReturnPath,
} from "@/lib/accessNavigation";
import { setStorageItem } from "@/lib/storageKeys";

function ConnexionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = sanitizeAppReturnPath(searchParams.get("next"));
  const requestedPack = searchParams.get("pack");
  const reason = searchParams.get("reason");
  const notice = getConnexionNotice({ reason, pack: requestedPack });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wrongPackMessage, setWrongPackMessage] = useState<string | null>(null);

  const merciHref = safeNext
    ? `/merci?next=${encodeURIComponent(safeNext)}`
    : "/merci";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setWrongPackMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await restoreBetaAccess({
      parentEmail: ((formData.get("parentEmail") as string) || "").trim(),
      accessCode: ((formData.get("accessCode") as string) || "").trim(),
    });

    if (result.success) {
      setStorageItem(
        "studentProfile",
        JSON.stringify({
          betaAccessId: result.profile.betaAccessId,
          parentEmail: result.profile.parentEmail,
          studentPseudo: result.profile.studentPseudo,
          examGoal: result.profile.examGoal,
          currentLevel: result.profile.currentLevel,
        }),
      );

      const { destination, blockedPaidTarget } = resolvePostAuthRedirect({
        requestedNext: safeNext,
        offerId: result.profile.offerId,
      });

      const requiresPremierePack =
        blockedPaidTarget ||
        (requestedPack === PACK_PREMIERE_OFFER_ID &&
          result.profile.offerId !== PACK_PREMIERE_OFFER_ID);

      if (requiresPremierePack) {
        const openedLabel =
          result.profile.offerLabel ?? "un espace historique sans offre dédiée";
        setWrongPackMessage(
          `Ce code ouvre ${openedLabel} et ne donne pas accès au Pack Première spécialité maths 2027. Reconnectez-vous avec le code du Pack Première, ou ouvrez l'espace actuellement chargé.`,
        );
        setLoading(false);
        return;
      }

      router.push(destination);
    } else {
      setError(
        result.message || "Une erreur est survenue. Veuillez réessayer.",
      );
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-blue-900 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-2xl">S</span>
            </div>
            <span className="font-bold text-2xl text-blue-900">
              SprintMaths
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Connexion à l&apos;espace élève
          </h1>
          <p className="mt-2 text-gray-600 text-sm">
            Utilisez l&apos;email parent et le code d&apos;accès personnel reçu
            après l&apos;achat.
          </p>
        </div>

        {notice && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-sm ${
              notice.tone === "warning"
                ? "bg-amber-50 border-amber-200 text-amber-950"
                : "bg-indigo-50 border-indigo-200 text-indigo-950"
            }`}
          >
            <p className="font-semibold">{notice.title}</p>
            <p className="mt-1">{notice.body}</p>
          </div>
        )}

        {wrongPackMessage && (
          <div
            role="status"
            className="p-4 bg-amber-50 text-amber-950 text-sm rounded-xl border border-amber-200 space-y-3"
          >
            <p>{wrongPackMessage}</p>
            <Link
              href="/app"
              className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
            >
              Ouvrir l&apos;espace actuellement chargé
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="connexion-parent-email"
              className="block text-sm font-medium text-gray-700"
            >
              Email parent
            </label>
            <input
              type="email"
              id="connexion-parent-email"
              name="parentEmail"
              required
              autoComplete="email"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="connexion-access-code"
              className="block text-sm font-medium text-gray-700"
            >
              Code d&apos;accès
            </label>
            <input
              type="text"
              id="connexion-access-code"
              name="accessCode"
              required
              placeholder="MATH-XXXX"
              autoComplete="off"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 uppercase"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              Ce code personnel est celui reçu après votre achat. Si vous avez
              acheté deux packs avec le même email, saisissez le code du pack
              que vous souhaitez ouvrir.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
              {error}
              <div className="mt-2 flex flex-col gap-1 text-sm">
                <Link
                  href={merciHref}
                  className="text-indigo-600 hover:underline font-medium"
                >
                  → Créer un espace élève
                </Link>
                <Link href="/acces" className="text-gray-500 hover:underline">
                  → Besoin d&apos;aide pour accéder ?
                </Link>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {loading ? "Connexion en cours..." : "Accéder à mon espace"}
          </button>
        </form>

        <div className="pt-4 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500">
            Pas encore d&apos;espace élève ?{" "}
            <Link
              href={merciHref}
              className="text-indigo-600 hover:underline font-medium"
            >
              Créer l&apos;espace après achat
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function ConnexionPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
          <div className="text-sm text-gray-500">Chargement...</div>
        </main>
      }
    >
      <ConnexionContent />
    </Suspense>
  );
}
