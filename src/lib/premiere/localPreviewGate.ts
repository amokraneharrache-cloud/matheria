export const PREMIERE_GUIDES_LOCAL_ENV_KEY = "SPRINTMATHS_LOCAL_PREMIERE_GUIDES";

/**
 * Verrou de recette locale pour le parcours guidé Première (`/app/premiere/entrainement`).
 *
 * - En build et exécution de production (`NODE_ENV === "production"`), retourne
 *   toujours `false`, même si la variable locale était présente dans l'environnement.
 * - En développement local, activé uniquement lorsque
 *   `SPRINTMATHS_LOCAL_PREMIERE_GUIDES=1`.
 *
 * Raccord ultérieur : remplacer ce contrôle par la vérification serveur du droit
 * d'accès payé (Pack Première) avant toute lecture des données d'exercices.
 */
export function isPremiereGuidesLocalPreviewEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  if (env.NODE_ENV === "production") {
    return false;
  }
  return env[PREMIERE_GUIDES_LOCAL_ENV_KEY] === "1";
}
