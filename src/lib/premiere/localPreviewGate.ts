export const PREMIERE_GUIDES_LOCAL_ENV_KEY = "SPRINTMATHS_LOCAL_PREMIERE_GUIDES";

/**
 * Aperçu de recette locale du parcours Première (`/app/premiere/entrainement*`).
 *
 * Il ne remplace JAMAIS la garde serveur d'accès payant : les pages l'utilisent
 * seulement pour ouvrir le contenu sans session quand tout ceci est vrai :
 * - `NODE_ENV` n'est pas `production` (build et `next start` compris) ;
 * - `VERCEL_ENV` n'est pas `production` (ni `preview`) ;
 * - `SPRINTMATHS_LOCAL_PREMIERE_GUIDES` vaut exactement `1`.
 *
 * Toute exécution de production, même avec la variable présente, retourne `false`
 * et seule une session Pack Première vérifiée en base (`requirePackPremiereAccess`)
 * ouvre le contenu.
 */
export function isPremiereGuidesLocalPreviewEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  if (env.NODE_ENV === "production") {
    return false;
  }
  if (env.VERCEL_ENV === "production" || env.VERCEL_ENV === "preview") {
    return false;
  }
  return env[PREMIERE_GUIDES_LOCAL_ENV_KEY] === "1";
}
