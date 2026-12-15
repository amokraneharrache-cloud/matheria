"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { activateBetaAccess } from "@/actions/beta";
import {
  recoverPurchaseAccess,
  resendPurchaseAccessEmail,
} from "@/actions/purchaseRecovery";
import type { RecoveredPurchase } from "@/lib/purchaseRecovery";
import {
  resolvePostAuthRedirect,
  sanitizeAppReturnPath,
} from "@/lib/accessNavigation";
import { setStorageItem } from "@/lib/storageKeys";
import { trackCompleteRegistration } from "@/lib/tracking";
import { PurchaseTracker } from "@/components/tracking/PurchaseTracker";

// Une action serveur dont la réponse se perd (réseau coupé, onglet en veille) ne doit jamais
// laisser le formulaire bloqué : au-delà de ce délai, on rend la main à la personne.
const ACTION_TIMEOUT_MS = 30_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

type RecoveryState = RecoveredPurchase | { status: "loading" } | { status: "none" };
type ResendState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; maskedEmail: string | null }
  | { status: "too_soon" }
  | { status: "limit_reached" }
  | { status: "failed" };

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

  // L'identifiant de session (`cs_live_…`) ne sert qu'aux deux actions serveur ci-dessous. Il n'est
  // ni journalisé ni transmis tel quel à la mesure : <PurchaseTracker /> le retire de la barre
  // d'adresse dès le premier rendu (history.replaceState) et ne transmet à GTM/GA4 et au
  // stockage local qu'une empreinte SHA-256 tronquée, calculée côté serveur. On le fige donc au
  // premier rendu : une fois l'URL nettoyée, useSearchParams ne le renverrait plus.
  const [sessionId] = useState(() => searchParams.get("session_id"));
  const [recovery, setRecovery] = useState<RecoveryState>(
    sessionId ? { status: "loading" } : { status: "none" },
  );
  const [resend, setResend] = useState<ResendState>({ status: "idle" });
  const [accessCodeValue, setAccessCodeValue] = useState("");
  const [recoveryAttempt, setRecoveryAttempt] = useState(0);

  useEffect(() => {
    if (!sessionId) {
      return;
    }
    let cancelled = false;
    async function recover(id: string) {
      let result: RecoveryState;
      try {
        result = await withTimeout(recoverPurchaseAccess(id), ACTION_TIMEOUT_MS);
      } catch {
        result = { status: "unavailable" };
      }
      if (cancelled) {
        return;
      }
      setRecovery(result);
      if (result.status === "ready") {
        setAccessCodeValue((current) => current || result.accessCode);
      }
    }
    void recover(sessionId);
    return () => {
      cancelled = true;
    };
  }, [sessionId, recoveryAttempt]);

  const retryRecovery = () => {
    setRecovery({ status: "loading" });
    setRecoveryAttempt((value) => value + 1);
  };

  const handleResend = async () => {
    if (!sessionId || resend.status === "sending") {
      return;
    }
    setResend({ status: "sending" });
    try {
      const result = await withTimeout(resendPurchaseAccessEmail(sessionId), ACTION_TIMEOUT_MS);
      if (result.status === "sent") {
        setResend({ status: "sent", maskedEmail: result.maskedEmail });
      } else if (result.status === "too_soon") {
        setResend({ status: "too_soon" });
      } else if (result.status === "limit_reached") {
        setResend({ status: "limit_reached" });
      } else {
        setResend({ status: "failed" });
      }
    } catch {
      setResend({ status: "failed" });
    }
  };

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

    let result: Awaited<ReturnType<typeof activateBetaAccess>>;
    try {
      result = await withTimeout(
        activateBetaAccess({
          parentEmail,
          studentPseudo,
          examGoal: rawExamGoal || undefined,
          currentLevel,
          accessCode,
        }),
        ACTION_TIMEOUT_MS,
      );
    } catch {
      // Réponse perdue : le serveur a peut-être créé l'espace. On rend la main au formulaire
      // et on propose la connexion, qui aboutit si la création a eu lieu entre-temps.
      setError(
        "La connexion a été interrompue. Votre espace a peut-être déjà été créé : essayez de vous connecter avec le même e-mail et le même code, ou renvoyez le formulaire.",
      );
      setActivatedNeedsReconnect(true);
      setLoading(false);
      return;
    }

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

        <RecoveryPanel
          recovery={recovery}
          resend={resend}
          connexionHref={connexionHref}
          onUseCode={(code) => setAccessCodeValue(code)}
          onResend={handleResend}
          onRetry={retryRecovery}
        />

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
              value={accessCodeValue}
              onChange={(event) => setAccessCodeValue(event.target.value)}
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

function RecoveryPanel({
  recovery,
  resend,
  connexionHref,
  onUseCode,
  onResend,
  onRetry,
}: {
  recovery: RecoveryState;
  resend: ResendState;
  connexionHref: string;
  onUseCode: (code: string) => void;
  onResend: () => void;
  onRetry: () => void;
}) {
  if (recovery.status === "none") {
    return null;
  }

  if (recovery.status === "loading") {
    return (
      <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
        Vérification de votre paiement…
      </div>
    );
  }

  if (recovery.status === "pending") {
    return (
      <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 space-y-2">
        <p>Votre paiement est en cours de confirmation. Votre code s&apos;affichera ici dès qu&apos;il sera validé.</p>
        <button type="button" onClick={onRetry} className="font-semibold underline">
          Vérifier à nouveau
        </button>
      </div>
    );
  }

  if (recovery.status === "unavailable") {
    return (
      <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 space-y-2">
        <p>
          Nous n&apos;avons pas pu retrouver votre achat à l&apos;instant. Votre code vous est aussi envoyé par e-mail ;
          sinon, écrivez à{" "}
          <a href="mailto:contact@sprintmaths.com" className="font-semibold underline">
            contact@sprintmaths.com
          </a>
          .
        </p>
        <button type="button" onClick={onRetry} className="font-semibold underline">
          Réessayer
        </button>
      </div>
    );
  }

  if (recovery.status === "unverified") {
    return (
      <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
        Ce lien de retour ne correspond à aucun achat actif. Si vous avez payé, utilisez le code reçu par e-mail.
      </div>
    );
  }

  const resendBlock = (
    <div className="space-y-1 border-t border-emerald-200 pt-3">
      <button
        type="button"
        onClick={onResend}
        disabled={resend.status === "sending"}
        className="rounded-md bg-emerald-700 px-3 py-2 text-white font-semibold hover:bg-emerald-800 disabled:opacity-50"
      >
        {resend.status === "sending" ? "Envoi…" : "Renvoyer l’e-mail avec mon code"}
      </button>
      {resend.status === "sent" ? (
        <p>
          E-mail envoyé{resend.maskedEmail ? ` à ${resend.maskedEmail}` : ""}. Pensez à vérifier vos spams.
        </p>
      ) : null}
      {resend.status === "too_soon" ? (
        <p>Un e-mail vient d&apos;être envoyé. Patientez deux minutes avant d&apos;en demander un autre.</p>
      ) : null}
      {resend.status === "limit_reached" ? (
        <p>
          Le nombre maximal de renvois est atteint pour ce code. Écrivez à{" "}
          <a href="mailto:contact@sprintmaths.com" className="font-semibold underline">
            contact@sprintmaths.com
          </a>
          .
        </p>
      ) : null}
      {resend.status === "failed" ? (
        <p>L&apos;envoi n&apos;a pas abouti. Vous pouvez réessayer ou écrire à contact@sprintmaths.com.</p>
      ) : null}
    </div>
  );

  if (recovery.status === "hidden") {
    return (
      <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 space-y-3">
        <p className="font-semibold">Paiement confirmé : {recovery.offerLabel}</p>
        {recovery.reason === "activated" ? (
          <p>
            Votre accès est déjà activé : connectez-vous avec votre adresse e-mail et votre code.{" "}
            <Link href={connexionHref} className="font-semibold underline">
              Se connecter
            </Link>
          </p>
        ) : (
          <p>
            Pour votre sécurité, le code n&apos;est plus affiché sur cette page. Il vous a été envoyé par e-mail
            {recovery.maskedEmail ? ` (${recovery.maskedEmail})` : ""} : utilisez le bouton ci-dessous pour le
            recevoir de nouveau.
          </p>
        )}
        {resendBlock}
      </div>
    );
  }

  return (
    <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 space-y-3">
      <p className="font-semibold">Paiement confirmé : {recovery.offerLabel}</p>
      <p>Votre code d&apos;accès personnel :</p>
      <p
        className="text-2xl font-extrabold tracking-widest text-indigo-700 select-all"
        data-testid="recovered-access-code"
      >
        {recovery.accessCode}
      </p>
      {recovery.maskedEmail ? (
        <p>
          Pour créer l&apos;espace, saisissez l&apos;adresse utilisée au paiement ({recovery.maskedEmail}).
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => onUseCode(recovery.accessCode)}
        className="font-semibold underline"
      >
        Utiliser ce code dans le formulaire
      </button>
      {resendBlock}
    </div>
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
