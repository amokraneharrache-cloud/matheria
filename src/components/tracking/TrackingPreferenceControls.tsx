"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useInternalDevice, useStoredTrackingConsent, useTrackingConsent } from "@/components/tracking/useTrackingConsent";
import { CONSENT_STORAGE_ERROR, saveAudienceConsent, setInternalDevice } from "@/lib/audienceConsent";

export const consentButtonClass = "rounded-lg border border-slate-500 bg-white px-3 py-2.5 text-sm font-bold text-slate-950 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";
export const consentLinkClass = "font-semibold text-blue-900 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";

type ControlsProps = { onClose?: () => void };
type DecisionControlsProps = ControlsProps & {
  granted: boolean;
  onEdit: () => void;
  onSave: (granted: boolean) => boolean;
};

const feedbackText = {
  saved: "Votre choix a été enregistré.",
  savedGranted: "Votre choix a été enregistré : mesure d’audience autorisée.",
  savedDenied: "Votre choix a été enregistré : mesure d’audience refusée.",
  failed: CONSENT_STORAGE_ERROR,
  temporaryDenial: "Votre refus s’applique à cette page. Il n’a pas pu être mémorisé.",
};

const storedStatusText = {
  granted: "Mesure d’audience autorisée.",
  denied: "Mesure d’audience refusée.",
  undecided: "Aucun choix enregistré.",
  loading: "",
};

const savedHistoryKey = "sprintmathsConsentSaved";

function rememberConfirmation(saved: boolean) {
  try {
    const historyState = { ...window.history.state };
    if (saved) historyState[savedHistoryKey] = true;
    else delete historyState[savedHistoryKey];
    window.history.replaceState(historyState, "");
  } catch {
    // The new document still displays the stored decision if history is unavailable.
  }
}

function Controls({ granted, onClose, onEdit, onSave }: DecisionControlsProps) {
  const [enabled, setEnabled] = useState(granted);
  const Heading = onClose ? "h3" : "h2";

  function save(enabled: boolean) {
    if (!onSave(enabled)) setEnabled(false);
  }

  return (
    <div className="space-y-4 text-sm leading-6 text-slate-700 sm:text-base">
      <section>
        <Heading className="font-bold text-slate-950">Fonctionnement du site — toujours actif</Heading>
        <p>Le site mémorise votre choix et utilise le stockage nécessaire aux fonctionnalités que vous demandez, par exemple pour retrouver votre progression sur cet appareil.</p>
      </section>
      <section>
        <Heading className="font-bold text-slate-950">Mesure d’audience Google Analytics — facultative</Heading>
        <p>Cette mesure aide SprintMaths à comprendre la fréquentation des pages du site, les étapes du diagnostic et de l’offre, ainsi que l’utilisation de l’espace élève. Elle peut utiliser des cookies et conserver des paramètres de campagne sur cet appareil. En activant cette mesure, vous confirmez avoir au moins 15 ans.</p>
      </section>
      <p>Votre choix est mémorisé pendant six mois sur ce navigateur. Vous pouvez le modifier ici à tout moment.</p>
      <label className="flex w-fit cursor-pointer items-center gap-3 py-2 font-semibold text-slate-950">
        <input
          type="checkbox"
          role="switch"
          className="size-5 shrink-0 accent-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
          checked={enabled}
          onChange={(event) => {
            setEnabled(event.target.checked);
            onEdit();
          }}
        />
        Autoriser la mesure d’audience
      </label>
      <div className="flex flex-wrap gap-2 sm:gap-3">
        <button type="button" className={consentButtonClass} onClick={() => save(enabled)}>
          Enregistrer mes choix
        </button>
        <button type="button" className={consentButtonClass} onClick={() => save(false)}>
          Tout refuser
        </button>
      </div>
      <Link href="/politique-confidentialite" className={consentLinkClass} onClick={onClose}>
        Politique de confidentialité
      </Link>
    </div>
  );
}

function Preferences({ onClose, status }: ControlsProps & { status: ReturnType<typeof useTrackingConsent> }) {
  const storedStatus = useStoredTrackingConsent();
  const [feedback, setFeedback] = useState<keyof typeof feedbackText | null>(() =>
    !onClose && window.history.state?.[savedHistoryKey] ? "saved" : null,
  );

  useEffect(() => {
    if (onClose || !window.history.state?.[savedHistoryKey]) return;
    rememberConfirmation(false);
  }, [onClose]);

  function handleSave(granted: boolean) {
    const saved = saveAudienceConsent(granted ? "granted" : "denied", (willReload) => {
      // Keep this confirmation on the same history entry across the clean reload.
      if (!onClose && willReload) rememberConfirmation(true);
    });
    setFeedback(saved ? (granted ? "savedGranted" : "savedDenied") : granted ? "failed" : "temporaryDenial");
    if (saved || !granted) onClose?.();
    return saved;
  }

  return (
    <>
      {!onClose && <p className="mb-4 text-sm font-semibold text-slate-950">{storedStatusText[storedStatus]}</p>}
      <Controls key={status} granted={status === "granted"} onClose={onClose} onEdit={() => setFeedback(null)} onSave={handleSave} />
      <p className={feedback ? "mt-3 text-sm text-slate-800" : undefined} role="status">
        {feedback === "saved" && storedStatus !== "undecided" && storedStatus !== "loading"
          ? `Votre choix a été enregistré : ${storedStatus === "granted" ? "mesure d’audience autorisée." : "mesure d’audience refusée."}`
          : feedback ? feedbackText[feedback] : null}
      </p>
    </>
  );
}

export function InternalDeviceNotice() {
  const internal = useInternalDevice();
  if (!internal) return null;
  return (
    <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-slate-900" role="status">
      <p className="font-semibold">Cet appareil est exclu des statistiques de SprintMaths (mode interne).</p>
      <button type="button" className={`${consentButtonClass} mt-2`} onClick={() => setInternalDevice(false)}>
        Réactiver les statistiques sur cet appareil
      </button>
    </div>
  );
}

export function TrackingPreferenceControls({ onClose }: ControlsProps) {
  const status = useTrackingConsent();
  if (status === "loading") return null;
  return (
    <>
      {!onClose && <InternalDeviceNotice />}
      <Preferences status={status} onClose={onClose} />
    </>
  );
}
