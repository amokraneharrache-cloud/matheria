import type { Metadata } from "next";
import { sharedNoindexRobots } from "@/lib/site";

/**
 * Métadonnées volontairement génériques pour `/app/premiere/entrainement*` :
 * aucun titre d'exercice ou de sujet n'est exposé, avec ou sans contrôle d'accès.
 */
export const PREMIERE_TRAINING_METADATA: Metadata = {
  title: "Espace Pack Première — SprintMaths",
  robots: sharedNoindexRobots,
};
