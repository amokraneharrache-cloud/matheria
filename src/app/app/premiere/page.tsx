import { redirect } from "next/navigation";

// Point d'entrée /app/premiere : aucun contenu ici, la page cible porte la garde serveur.
export default function PremiereHomeRedirectPage() {
  redirect("/app/premiere/entrainement");
}
