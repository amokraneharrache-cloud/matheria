import "server-only";

import { absoluteUrl } from "@/lib/site";

export type StageMeetSession = {
  readonly label: string;
  readonly url: string;
};

// Liens Google Meet créés le 16/12/2026 pour le stage Bac blanc des 2 et 3 janvier 2027.
// Module strictement serveur (`server-only`) : jamais exposés dans le HTML public.
export const STAGE_MEET_SESSIONS: readonly [StageMeetSession, StageMeetSession] = [
  {
    label: "Séance 1 — samedi 2 janvier 2027, 10 h–12 h",
    url: "https://meet.google.com/tee-hpjx-wfp",
  },
  {
    label: "Séance 2 — dimanche 3 janvier 2027, 10 h–12 h",
    url: "https://meet.google.com/mow-zhpr-xaa",
  },
] as const;

export const STAGE_WORKSHEET_PATH = "/stage/fiche-eleve-stage-bac-blanc-2027-01.pdf";

export function getStageWorksheetUrl(siteUrl?: string): string {
  if (siteUrl && siteUrl.trim()) {
    return `${siteUrl.trim().replace(/\/+$/, "")}${STAGE_WORKSHEET_PATH}`;
  }
  return absoluteUrl(STAGE_WORKSHEET_PATH);
}
