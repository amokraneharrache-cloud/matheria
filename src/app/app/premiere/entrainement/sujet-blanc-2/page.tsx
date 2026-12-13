import { PremiereMockExamView } from "@/components/premiere/PremiereMockExamView";
import { requirePackPremiereAccess } from "@/lib/paidAccess";
import { isPremiereGuidesLocalPreviewEnabled } from "@/lib/premiere/localPreviewGate";
import { getPremiereSujetBlanc2 } from "@/lib/premiere/sujetBlanc2.server";
import { PREMIERE_TRAINING_METADATA } from "@/lib/premiere/trainingMetadata";

export const dynamic = "force-dynamic";

// Métadonnées génériques : jamais de titre du sujet avant le contrôle d'accès.
export const metadata = PREMIERE_TRAINING_METADATA;

export default async function PremiereSujetBlanc2Page() {
  // Garde serveur propre à la page, avant toute lecture du sujet.
  // L'aperçu local n'existe jamais en production (voir localPreviewGate).
  const localPreview = isPremiereGuidesLocalPreviewEnabled();
  if (!localPreview) {
    await requirePackPremiereAccess({
      returnTo: "/app/premiere/entrainement/sujet-blanc-2",
    });
  }

  const exam = getPremiereSujetBlanc2();

  return <PremiereMockExamView exam={exam} localPreview={localPreview} />;
}
