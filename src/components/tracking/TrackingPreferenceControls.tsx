"use client";

import { useState } from "react";
import Link from "next/link";
import { useTrackingConsent } from "@/components/tracking/useTrackingConsent";
import { CONSENT_STORAGE_ERROR, saveAudienceConsent } from "@/lib/audienceConsent";

export const consentButtonClass = "rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-sm font-bold text-slate-950 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";
export const consentLinkClass = "font-semibold text-blue-900 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";

type ControlsProps = { onClose?: () => void };
type DecisionControlsProps = ControlsProps & {
  granted: boolean;
  onStorageError: (failed: boolean) => void;
};

function Controls({ granted, onClose, onStorageError }: DecisionControlsProps) {
  const [enabled, setEnabled] = useState(granted);

  function save(enabled: boolean) {
    if (saveAudienceConsent(enabled ? "granted" : "denied") || !enabled) {
      onStorageError(false);
      onClose?.();
    } else {
      setEnabled(false);
      onStorageError(true);
    }
  }

  return (
    <div className="space-y-4 text-sm leading-6 text-slate-700 sm:text-base">
      <section>
        <h2 className="font-bold text-slate-950">Fonctionnement du site — toujours actif</h2>
        <p>Le site mémorise votre choix et utilise le stockage nécessaire aux fonctionnalités que vous demandez, par exemple pour retrouver votre progression sur cet appareil.</p>
      </section>
      <section>
        <h2 className="font-bold text-slate-950">Mesure d’audience Google Analytics — facultative</h2>
        <p>Cette mesure aide SprintMaths à comprendre la fréquentation des pages publiques et les étapes du diagnostic et de l’offre. Elle peut utiliser des cookies et conserver des paramètres de campagne sur cet appareil. En activant cette mesure, vous confirmez avoir au moins 15 ans.</p>
      </section>
      <p>Votre choix est mémorisé pendant six mois sur ce navigateur. Vous pouvez le modifier ici à tout moment.</p>
      <label className="flex w-fit cursor-pointer items-center gap-3 py-2 font-semibold text-slate-950">
        <input
          type="checkbox"
          role="switch"
          className="size-5 shrink-0 accent-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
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

export function TrackingPreferenceControls({ onClose }: ControlsProps) {
  const status = useTrackingConsent();
  const [saveError, setSaveError] = useState(false);
  if (status === "loading") return null;
  return (
    <>
      <Controls key={status} granted={status === "granted"} onClose={onClose} onStorageError={setSaveError} />
      {saveError && <p className="mt-3 text-sm text-slate-800" role="status">{CONSENT_STORAGE_ERROR}</p>}
    </>
  );
}
