"use server";

import { redirect } from "next/navigation";
import { buildConnexionRedirectUrl, PACK_PREMIERE_OFFER_ID } from "@/lib/accessNavigation";
import { clearAppSessionCookie } from "@/lib/appSession";

/**
 * Déconnexion de l'espace Pack Première : efface le cookie serveur signé
 * (`sm_access_session`) puis renvoie vers /connexion. Ne touche à aucune donnée
 * en base ; le code d'accès reste utilisable pour se reconnecter.
 */
export async function signOutPremiereSpace(): Promise<void> {
  await clearAppSessionCookie();
  redirect(
    buildConnexionRedirectUrl({
      returnTo: "/app/premiere/entrainement",
      pack: PACK_PREMIERE_OFFER_ID,
    }),
  );
}
