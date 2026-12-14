export const PREMIERE_WAITLIST = "liste_pack_premiere_2027";
export const PREMIERE_WAITLIST_EXAM_GOAL = "epreuve_anticipee_maths_2027";
export const PREMIERE_WAITLIST_CONSENT_VERSION = "2026-12-premiere-v1";
export const PREMIERE_WAITLIST_CONSENT_LABEL =
  "J’accepte de recevoir un e-mail de SprintMaths si le Pack Première sort. Je peux retirer mon accord à tout moment.";

export const premiereWaitlistLocations = {
  "/automatismes-maths-premiere": "automatismes_premiere_liste",
  "/epreuve-anticipee-maths-premiere": "epreuve_anticipee_premiere_liste",
  "/exercices-epreuve-anticipee-maths-premiere": "exercices_epreuve_premiere_liste",
  "/quiz-maths-premiere-specialite": "quiz_premiere_liste",
  "/pack-epreuve-anticipee-maths-premiere": "pack_premiere_page_liste",
  "/sujet-blanc-epreuve-anticipee-maths-premiere-2027": "sujet_blanc_premiere_2027_liste",
  "/maitrise-langue-epreuve-anticipee-maths-premiere": "maitrise_langue_premiere_liste",
  "/bac-premiere-maths": "bac_premiere_maths_liste",
  "/programme-maths-premiere": "programme_premiere_liste",
  "/formules-maths-premiere-specialite": "formules_premiere_liste",
  "/sujet-epreuve-anticipee-maths-2026-corrige": "sujet_anticipee_2026_liste",
  "/sujets-zero-maths-premiere": "sujets_zero_premiere_liste",
  "/annales-epreuve-anticipee-maths-premiere": "annales_epreuve_premiere_liste",
  "/sujet-epreuve-anticipee-maths-premiere-2026-centres-etrangers-corrige": "sujet_anticipee_2026_centres_etrangers_liste",
} as const;

export type PremiereWaitlistSource = keyof typeof premiereWaitlistLocations;

export function isPremiereWaitlistSource(value: string): value is PremiereWaitlistSource {
  return Object.hasOwn(premiereWaitlistLocations, value);
}
