import { absoluteUrl, SITE_NAME } from "@/lib/site";

// Constantes publiques du Pack Première — Épreuve anticipée de maths 2027.
// Ce module ne porte que l’affichage public : le produit Stripe, le webhook et
// les droits d’accès vivent dans `serverOffers.ts` / `stripeOffers.ts`
// (lot `lot/pack-premiere-v1`).
export const PACK_PREMIERE_PRICE = 19;
export const PACK_PREMIERE_LABEL = "Pack Première — Épreuve anticipée Maths 2027";
export const PACK_PREMIERE_PATH = "/pack-epreuve-anticipee-maths-premiere";
export const PACK_PREMIERE_OFFER_ID = "pack_premiere_maths_2027";
export const PACK_PREMIERE_EXAM_DATE_LABEL = "lundi 21 juin 2027";

// Ouverture des ventes (décision d192 du 13/12/2026) : lien de paiement Stripe
// Live à 19,00 € (`plink_1Um7DnJEQ8e94pSZieVpfgdd`, produit
// `prod_Vnid94KT4TzPfb`, prix `price_1Um7CJJEQ8e94pSZb3Hrk5Eh`) ET drapeau
// actif, dans un même commit. Pour refermer la vente, repasser le drapeau à
// false : la page revient en mode « liste d’alerte » (aucun bouton de paiement,
// aucun JSON-LD Product). `serverOffers.ts` lit ces deux valeurs : un seul
// point de vérité.
export const PACK_PREMIERE_PUBLIC_ACTIVE: boolean = true;
export const PACK_PREMIERE_PAYMENT_LINK: string = "https://buy.stripe.com/28E7sMd1EbtD4182vf6J202";

export function isPremiereSaleOpen(): boolean {
  return (
    PACK_PREMIERE_PUBLIC_ACTIVE &&
    PACK_PREMIERE_PAYMENT_LINK.startsWith("https://buy.stripe.com/")
  );
}

// Product n’est émis que lorsque la vente est réellement ouverte.
export function premiereProductJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: PACK_PREMIERE_LABEL,
    description:
      "Six exercices guidés pas à pas et deux sujets blancs complets inédits (n° 2 et n° 3) au format 2027 pour préparer l’épreuve anticipée de mathématiques de Première générale spécialité mathématiques.",
    // Champ exigé par Google pour les fiches marchand (alerte Search Console du 16/12/2026).
    image: absoluteUrl("/opengraph-image.png"),
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      price: String(PACK_PREMIERE_PRICE),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: absoluteUrl(PACK_PREMIERE_PATH),
    },
  };
}
