export const BRAND_NAME = "SprintMaths";

export const SITE_NAME = BRAND_NAME;
export const ORGANIZATION_NAME = BRAND_NAME;
export const CONTACT_EMAIL = "contact@sprintmaths.com";

// Identité légale du vendeur et éditeur du site (source : annuaire officiel des
// entreprises, relevé du 11/12/2026). Un seul point de correction pour les
// mentions légales, les CGV et la politique de confidentialité.
export const LEGAL_ENTITY_NAME = "AMOKH ENTREPRISE";
export const LEGAL_ENTITY_FORM = "société à responsabilité limitée (SARL)";
export const LEGAL_ENTITY_CAPITAL = "1\u00a0000\u00a0€";
export const LEGAL_ENTITY_SIREN = "900\u00a0209\u00a0610";
export const LEGAL_ENTITY_SIRET = "900\u00a0209\u00a0610\u00a000022";
export const LEGAL_ENTITY_ADDRESS = "64\u00a0B rue Robinet, 95520 Osny, France";
// Immatriculation : greffe du tribunal de commerce de Pontoise (siège à Osny, Val-d’Oise).
export const LEGAL_ENTITY_RCS = "RCS Pontoise 900\u00a0209\u00a0610";
// Décision du fondateur du 16/12/2026 : société en franchise en base de TVA.
export const LEGAL_ENTITY_VAT_NOTE = "TVA non applicable, article 293\u00a0B du Code général des impôts";
export const PUBLICATION_DIRECTOR_NAME = "Amokrane Harrache";
export const DEFAULT_TITLE = `${SITE_NAME} | Réviser le brevet et le bac de maths`;
export const DEFAULT_DESCRIPTION =
  "Des exercices guidés, un plan clair et une progression visible pour réviser efficacement les maths du Brevet au Bac.";
export const SITE_TAGLINE = "Le programme de révision maths du Brevet au Bac";
export const TERMINALE_CONVERSION_TAGLINE = "Réviser le bac de maths sans s'éparpiller";

export const DEFAULT_SITE_URL = "https://www.sprintmaths.com";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL
).replace(/\/$/, "");

export const siteConfig = {
  brandName: BRAND_NAME,
  siteName: SITE_NAME,
  organizationName: ORGANIZATION_NAME,
  defaultTitle: DEFAULT_TITLE,
  defaultDescription: DEFAULT_DESCRIPTION,
  contactEmail: CONTACT_EMAIL,
  siteUrl,
} as const;

export function absoluteUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${normalizedPath === "/" ? "" : normalizedPath}`;
}

export const publicSeoRoutes = [
  "/",
  "/diagnostic",
  "/planning-revision-bac-maths",
  "/formules-bac-maths-terminale",
  "/redaction-bac-maths-terminale",
  "/preparer-entree-terminale-specialite-maths",
  "/demonstrations-bac-maths-terminale",
  "/python-bac-maths-terminale",
  "/equations-differentielles-terminale",
  "/quiz-maths-terminale-specialite",
  "/denombrement-terminale-specialite-maths",
  "/primitives-terminale-specialite-maths",
  "/bac-maths-2027",
  "/alternative-cours-particulier-maths-terminale",
  "/coefficient-specialite-maths-bac-2027",
  "/calculatrice-bac-maths-2027",
  "/grand-oral-maths-2027",
  "/sujets-grand-oral-maths",
  "/questions-jury-grand-oral-maths",
  "/sujets-type-bac-maths-terminale",
  "/bac-blanc-maths-terminale-sujet-corrige",
  "/exercices-type-bac-maths-terminale",
  "/annales-bac-maths-terminale",
  "/annales-bac-maths-par-chapitre",
  "/sujet-bac-maths-2024-corrige",
  "/sujet-bac-maths-2025-corrige",
  "/sujet-bac-maths-2026-corrige",
  "/bac-terminale-maths",
  "/bac-premiere-maths",
  "/epreuve-anticipee-maths-premiere",
  "/sujets-zero-maths-premiere",
  "/automatismes-maths-premiere",
  "/automatismes-maths-premiere-technologique",
  "/formules-maths-premiere-specialite",
  "/quiz-maths-premiere-specialite",
  "/exercices-epreuve-anticipee-maths-premiere",
  "/sujet-epreuve-anticipee-maths-2026-corrige",
  "/sujet-epreuve-anticipee-maths-premiere-2026-centres-etrangers-corrige",
  "/annales-epreuve-anticipee-maths-premiere",
  "/sujet-blanc-epreuve-anticipee-maths-premiere-2027",
  "/pack-epreuve-anticipee-maths-premiere",
  "/stage-bac-blanc-maths-terminale",
  "/copie-corrigee-professeur-maths",
  "/maitrise-langue-epreuve-anticipee-maths-premiere",
  "/brevet-maths",
  "/programme-maths-terminale",
  "/programme-maths-terminale/suites",
  "/programme-maths-terminale/limites",
  "/programme-maths-terminale/derivation-convexite",
  "/programme-maths-terminale/fonction-logarithme",
  "/programme-maths-terminale/integrales",
  "/programme-maths-terminale/probabilites",
  "/programme-maths-terminale/geometrie-espace",
  "/programme-maths-premiere",
  "/programme-maths-brevet",
  "/methodes-maths-terminale",
  "/methodes-maths-terminale/etudier-une-suite",
  "/methodes-maths-terminale/calculer-une-limite",
  "/methodes-maths-terminale/tableau-variation",
  "/methodes-maths-terminale/logarithme",
  "/methodes-maths-terminale/probabilites-conditionnelles",
  "/methodes-maths-terminale/integrales",
  "/methodes-maths-terminale/geometrie-espace",
  "/exercices-maths-terminale",
  "/exercices-maths-terminale/suites",
  "/exercices-maths-terminale/limites",
  "/exercices-maths-terminale/derivation",
  "/exercices-maths-terminale/logarithme",
  "/exercices-maths-terminale/integrales",
  "/exercices-maths-terminale/probabilites",
  "/exercices-maths-terminale/geometrie-espace",
  "/articles",
] as const;

export type PublicSeoRoute = (typeof publicSeoRoutes)[number];

export const legalRoutes = [
  "/mentions-legales",
  "/cgv",
  "/politique-confidentialite",
  "/preferences-confidentialite",
  "/remboursement",
] as const;

export const privateNoindexPaths = [
  "/app",
  "/app/",
  "/app/*",
  "/merci",
  "/connexion",
  "/acces",
  "/diagnostic/resultat",
] as const;

export const robotsDisallowPaths = [
  "/app",
  "/app/*",
  "/admin",
  "/admin/*",
  "/api",
  "/api/*",
] as const;

export const sharedNoindexRobots = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
} as const;
