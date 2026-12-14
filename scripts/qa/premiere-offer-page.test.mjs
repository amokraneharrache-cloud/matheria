// Page de vente du Pack Première : vente ouverte le 13/12/2026 (d192), lien Stripe
// Live à 19 € et JSON-LD Product émis uniquement via la garde isPremiereSaleOpen(),
// aucun prix ni durée en dur, aucun « 39 € ».
// Lancer : npm run test:premiere-offer
// Contrôle HTML optionnel d’un serveur déjà lancé :
//   PACK_PREMIERE_BASE_URL=http://localhost:3000 npm run test:premiere-offer
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { REFUND_WINDOW_DAYS } from "@/lib/offers";
import {
  isPremiereSaleOpen,
  PACK_PREMIERE_LABEL,
  PACK_PREMIERE_OFFER_ID,
  PACK_PREMIERE_PATH,
  PACK_PREMIERE_PAYMENT_LINK,
  PACK_PREMIERE_PRICE,
  PACK_PREMIERE_PUBLIC_ACTIVE,
  premiereProductJsonLd,
} from "@/lib/premiereOffer";
import {
  buildShareParentLinks,
  buildShareParentMessage,
  getShareParentOfferUrl,
} from "@/lib/shareParent";
import { premiereWaitlistLocations } from "@/lib/premiereWaitlist";
import { publicSeoRoutes } from "@/lib/site";

const PAGE = "src/app/pack-epreuve-anticipee-maths-premiere/page.tsx";

const LIVE_LINK = "https://buy.stripe.com/28E7sMd1EbtD4182vf6J202";
const TERMINALE_LINK = "https://buy.stripe.com/7sY28s7Hk1T30OW5Hr6J201";

test("pack-premiere: constantes publiques et vente ouverte (lien Live Première)", () => {
  assert.equal(PACK_PREMIERE_PRICE, 19);
  assert.equal(PACK_PREMIERE_LABEL, "Pack Première — Épreuve anticipée Maths 2027");
  assert.equal(PACK_PREMIERE_PATH, "/pack-epreuve-anticipee-maths-premiere");
  assert.equal(REFUND_WINDOW_DAYS, 14);
  assert.equal(PACK_PREMIERE_PUBLIC_ACTIVE, true);
  assert.equal(PACK_PREMIERE_PAYMENT_LINK, LIVE_LINK);
  assert.notEqual(PACK_PREMIERE_PAYMENT_LINK, TERMINALE_LINK);
  assert.equal(isPremiereSaleOpen(), true);
});

test("pack-premiere: lien Stripe et Product ne vivent que derrière la garde « vente ouverte »", async () => {
  const src = await readFile(PAGE, "utf8");

  // Aucun lien de paiement en dur : seul PACK_PREMIERE_PAYMENT_LINK peut l’alimenter.
  assert.equal(src.includes("buy.stripe.com"), false);
  assert.equal(/https?:\/\/[^"'`\s]*stripe/i.test(src), false);
  assert.ok(src.includes("PACK_PREMIERE_PAYMENT_LINK"));

  // Le bouton de paiement et le Product sont derrière la garde « vente ouverte ».
  assert.ok(src.includes("isPremiereSaleOpen()"));
  assert.ok(src.includes("...(saleOpen ? [premiereProductJsonLd()] : [])"), "le Product JSON-LD doit être conditionnel");
  assert.ok(src.includes("{saleOpen ? ("), "le bouton de paiement doit être conditionnel");
  assert.ok(src.includes("href={PACK_PREMIERE_PAYMENT_LINK}"), "le bouton d’achat pointe sur la constante");
  assert.ok(src.includes("{!saleOpen && ("), "la liste d’alerte n’est affichée que vente fermée");

  // Le lien Live n’existe qu’une fois dans le code source, dans premiereOffer.ts.
  const offerSrc = await readFile("src/lib/premiereOffer.ts", "utf8");
  assert.ok(offerSrc.includes(`"${LIVE_LINK}"`));
  assert.equal(offerSrc.includes(TERMINALE_LINK), false, "jamais le lien Terminale dans premiereOffer.ts");
});

test("pack-premiere: serverOffers lit le lien et l’ouverture dans premiereOffer.ts et garde 4 identifiants Live cohérents", async () => {
  const serverSrc = await readFile("src/lib/serverOffers.ts", "utf8");
  assert.ok(serverSrc.includes('from "@/lib/premiereOffer"'));
  assert.ok(serverSrc.includes("paymentLinkUrl: PACK_PREMIERE_PAYMENT_LINK"));
  assert.ok(serverSrc.includes("publicActive: isPremiereSaleOpen()"));
  assert.equal(serverSrc.includes("buy.stripe.com"), false, "aucun second lien en dur côté serveur");
  for (const id of [
    "plink_1Um7DnJEQ8e94pSZieVpfgdd",
    "price_1Um7CJJEQ8e94pSZb3Hrk5Eh",
    "prod_Vnid94KT4TzPfb",
    // Terminale : inchangés.
    "plink_1Ul7jGJEQ8e94pSZpbnFfhQI",
    "price_1Ul7hMJEQ8e94pSZWKaP9YSo",
    "prod_UPl8z5rVXSZCUM",
    "plink_1TQw1TJEQ8e94pSZr5s4uIsH",
    "price_1TQvc9JEQ8e94pSZi0z12dEU",
  ]) {
    assert.equal(serverSrc.split(id).length - 1, 1, `${id} apparaît une fois`);
  }
  assert.ok(serverSrc.includes('TERMINALE_STRIPE_PRODUCT_ID = "prod_UPl8z5rVXSZCUM"'));
});

test("pack-premiere: la page utilise les constantes, sans prix ni durée en dur", async () => {
  const src = await readFile(PAGE, "utf8");
  const offerSrc = await readFile("src/lib/premiereOffer.ts", "utf8");
  const shareSrc = await readFile("src/lib/shareParent.ts", "utf8");
  const shareComponentSrc = await readFile("src/components/marketing/ShareWithParent.tsx", "utf8");

  for (const [name, text] of [
    ["page", src],
    ["premiereOffer", offerSrc],
    ["shareParent", shareSrc],
    ["ShareWithParent", shareComponentSrc],
  ]) {
    assert.equal(/\b39\s?€|\b39\s?euros/i.test(text), false, `${name} : prix 39 € interdit`);
    assert.equal(/\b19\s?€/.test(text), false, `${name} : prix 19 € en dur interdit (utiliser PACK_PREMIERE_PRICE)`);
    assert.equal(/\b14 jours/.test(text), false, `${name} : durée 14 jours en dur interdite (utiliser REFUND_WINDOW_DAYS)`);
  }

  assert.ok(src.includes("PACK_PREMIERE_PRICE"));
  assert.ok(src.includes("REFUND_WINDOW_DAYS"));
  assert.ok(src.includes('from "@/lib/offers"'));
  assert.ok(src.includes("Ouverture imminente"), "mode fermé conservé pour une refermeture éventuelle");
  assert.ok(src.includes("<PremiereWaitlist"));
  assert.ok(src.includes(`href={automatismesPath}`) && src.includes(`href={sujetBlancPath}`));
  assert.ok(src.includes('offer="premiere"') && src.includes("<ShareWithParent"));
  assert.ok(/<GuaranteeNote[^>]*offer="premiere"/s.test(src), "GuaranteeNote offer=\"premiere\" présent");
  assert.ok(src.includes("/automatismes-maths-premiere"));
  assert.ok(src.includes("/sujet-blanc-epreuve-anticipee-maths-premiere-2027"));
});

test("pack-premiere: contenu fidèle, aucune fausse promesse", async () => {
  const src = await readFile(PAGE, "utf8");

  for (const required of [
    "6 exercices guidés",
    "30 étapes",
    "2 indices progressifs",
    "rédaction modèle",
    "Sujet blanc n° 2",
    "5 pages A4",
    "6 (réponses courtes) + 12 (exercices) + 2 (maîtrise de la langue)",
    "21 juin 2027",
    "sans abonnement",
    "Aucune garantie de note",
    "voie technologique",
    "mathématiques intégrées",
    "50 automatismes",
    "sujet blanc n° 1",
  ]) {
    assert.ok(src.includes(required), `mention attendue absente : ${required}`);
  }

  // Pas d’avis, de témoignage ni de preuve sociale inventés, pas de garantie de résultat.
  assert.equal(/avis (clients?|vérifiés?)|témoignage|étoiles|★|⭐|\d+\s?000\s+élèves/i.test(src), false);
  assert.equal(/garantie (de )?(réussite|note|résultat)(?! :)/i.test(src.replace(/Aucune garantie de note|pas une garantie de note/g, "")), false);
  assert.equal(/\b(assuré|garanti)e? (de )?(réussir|d[’']avoir)/i.test(src), false);
});

test("pack-premiere: Product JSON-LD n’existe que via la garde, avec le prix de la constante", () => {
  const product = premiereProductJsonLd();
  assert.equal(product["@type"], "Product");
  assert.equal(product.offers.price, String(PACK_PREMIERE_PRICE));
  assert.ok(product.offers.url.endsWith(PACK_PREMIERE_PATH));
});

test("pack-premiere: partage parent adapté à la page, Terminale inchangé", () => {
  const message = buildShareParentMessage("premiere");
  assert.equal(getShareParentOfferUrl("premiere"), `https://www.sprintmaths.com${PACK_PREMIERE_PATH}`);
  assert.ok(message.includes(PACK_PREMIERE_LABEL));
  assert.ok(message.includes(getShareParentOfferUrl("premiere")));
  assert.ok(message.includes(`${PACK_PREMIERE_PRICE} €`));
  assert.ok(message.includes(`${REFUND_WINDOW_DAYS} jours`));
  assert.equal(message.includes("Prix prévu"), false, "vente ouverte : le prix n’est plus « prévu »");
  assert.ok(message.includes(`Prix : ${PACK_PREMIERE_PRICE} €`));
  assert.equal(message.includes("39 €"), false);

  const links = buildShareParentLinks("premiere");
  assert.equal(decodeURIComponent(links.whatsappHref.slice("https://wa.me/?text=".length)), links.message);
  assert.equal(new URL(links.emailHref).searchParams.get("body"), links.message);

  // Le message par défaut (Terminale) ne change pas.
  assert.equal(buildShareParentMessage(), buildShareParentMessage("terminale"));
  assert.ok(buildShareParentMessage().includes("/bac-maths-2027#offre"));
  assert.equal(buildShareParentMessage().includes(PACK_PREMIERE_LABEL), false);
});

test("pack-premiere: route dans le sitemap et la liste d’alerte, lien depuis les pages Première", async () => {
  assert.ok(publicSeoRoutes.includes(PACK_PREMIERE_PATH));
  assert.ok(Object.hasOwn(premiereWaitlistLocations, PACK_PREMIERE_PATH));

  const sitemapSrc = await readFile("src/app/sitemap.ts", "utf8");
  assert.ok(sitemapSrc.includes(`"${PACK_PREMIERE_PATH}", new Date("2026-12-14T00:00:00.000Z")`));

  // Le lien vers le pack vit dans PremiereWaitlist, présent sur les pages Première.
  const waitlistSrc = await readFile("src/components/marketing/PremiereWaitlist.tsx", "utf8");
  assert.ok(waitlistSrc.includes("PACK_PREMIERE_PATH"));
  for (const page of [
    "automatismes-maths-premiere",
    "epreuve-anticipee-maths-premiere",
    "sujet-blanc-epreuve-anticipee-maths-premiere-2027",
    "quiz-maths-premiere-specialite",
  ]) {
    const pageSrc = await readFile(`src/app/${page}/page.tsx`, "utf8");
    assert.ok(pageSrc.includes("<PremiereWaitlist"), `${page} doit porter PremiereWaitlist`);
  }
});

test("pack-premiere: PremiereWaitlist devient un encart d’achat quand la vente est ouverte", async () => {
  const waitlistSrc = await readFile("src/components/marketing/PremiereWaitlist.tsx", "utf8");
  assert.ok(waitlistSrc.includes("isPremiereSaleOpen()"));
  assert.ok(waitlistSrc.includes("Le Pack Première 2027 est ouvert"));
  assert.ok(waitlistSrc.includes("PACK_PREMIERE_PRICE"));
  // L’API de la liste d’alerte reste appelée par le formulaire (mode fermé) : compatibilité conservée.
  assert.ok(waitlistSrc.includes('"/api/leads/planning"'));
  assert.ok(waitlistSrc.includes("leadMagnet: PREMIERE_WAITLIST"));
});

test("pack-premiere: identifiant d’offre unique, partagé entre affichage public et serveur", async () => {
  assert.equal(PACK_PREMIERE_OFFER_ID, "pack_premiere_maths_2027");
  const serverSrc = await readFile("src/lib/serverOffers.ts", "utf8");
  assert.ok(serverSrc.includes("PACK_PREMIERE_OFFER_ID,") && serverSrc.includes('from "@/lib/premiereOffer"'));
  assert.equal(/const PACK_PREMIERE_OFFER_ID\b/.test(serverSrc), false, "pas de second point de vérité");
  const nav = await readFile("src/lib/accessNavigation.ts", "utf8");
  assert.ok(nav.includes(`"${PACK_PREMIERE_OFFER_ID}"`));
  for (const file of ["src/lib/premiereOffer.ts", "src/lib/serverOffers.ts", "src/app/page.tsx"]) {
    assert.equal((await readFile(file, "utf8")).includes("pack_premiere_epreuve_anticipee_2027"), false, file);
  }
});

test("pack-premiere: les 5 pages Première restantes portent l’encart et sont dans la liste et le sitemap", async () => {
  const pages = [
    "/bac-premiere-maths",
    "/programme-maths-premiere",
    "/formules-maths-premiere-specialite",
    "/sujet-epreuve-anticipee-maths-2026-corrige",
    "/sujets-zero-maths-premiere",
  ];
  const sitemapSrc = await readFile("src/app/sitemap.ts", "utf8");
  for (const route of pages) {
    assert.ok(Object.hasOwn(premiereWaitlistLocations, route), `${route} dans premiereWaitlistLocations`);
    assert.ok(publicSeoRoutes.includes(route), `${route} dans le sitemap`);
    // Annales 2026 enrichies le 14/12 (lot annales) : lastmod 14/12 pour cette page, 13/12 pour les autres.
    const expectedLastmod = route === "/sujet-epreuve-anticipee-maths-2026-corrige" ? "2026-12-14" : "2026-12-13";
    assert.ok(sitemapSrc.includes(`["${route}", new Date("${expectedLastmod}T00:00:00.000Z")]`), `${route} lastmod ${expectedLastmod}`);
    const file = route === "/programme-maths-premiere"
      ? "src/components/marketing/ProgramSeoPage.tsx"
      : `src/app${route}/page.tsx`;
    const src = await readFile(file, "utf8");
    assert.ok(src.includes("<PremiereWaitlist sourcePage="), `${route} doit porter PremiereWaitlist`);
  }
  assert.ok(sitemapSrc.includes('["/", new Date("2026-12-14T00:00:00.000Z")]'));
});

test("accueil: les deux packs sont exposés avec leurs liens Stripe séparés et gardés", async () => {
  const home = await readFile("src/app/page.tsx", "utf8");
  assert.equal(home.includes("buy.stripe.com"), false, "aucun lien de paiement en dur");
  assert.ok(home.includes("PACK_REVISION_EXPRESS_PAYMENT_LINK"));
  assert.ok(home.includes("href={PACK_PREMIERE_PAYMENT_LINK}"));
  assert.ok(home.includes("{premiereSaleOpen && ("), "le bouton Stripe Première est derrière isPremiereSaleOpen()");
  assert.ok(home.includes("isPremiereSaleOpen()"));
  assert.ok(home.includes("PACK_PREMIERE_PATH"));
  assert.equal(home.includes("ni la Première"), false, "plus de phrase niant un pack Première");
  assert.equal(/\b19 ?€/.test(home), false, "aucun prix en dur");
  assert.equal(/39\s?€/.test(home), false);
  const footer = await readFile("src/components/marketing/PackFooterLinks.tsx", "utf8");
  assert.ok(footer.includes("PACK_PREMIERE_PATH"));
  assert.ok((await readFile("src/components/marketing/SeoPageLayout.tsx", "utf8")).includes("<PackFooterLinks"));
});

const baseUrl = process.env.PACK_PREMIERE_BASE_URL;
test("pack-premiere: HTML servi avec lien Live, Product à 19 € et sans 39 € (si PACK_PREMIERE_BASE_URL)", { skip: !baseUrl }, async () => {
  const response = await fetch(`${baseUrl}${PACK_PREMIERE_PATH}`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes(LIVE_LINK));
  assert.equal(html.includes(TERMINALE_LINK), false, "jamais le lien Terminale sur la page Première");
  assert.ok(/"@type":"Product"/.test(html));
  assert.ok(html.includes('"price":"19"'));
  assert.ok(html.includes("https://schema.org/InStock"));
  assert.ok(html.includes('"@type":"FAQPage"'));
  assert.ok(html.includes("la fin de l’épreuve anticipée du 21 juin 2027"), "GuaranteeNote Première");
  assert.equal(html.includes("Ouverture imminente"), false);
  assert.equal(/39\s?(€|&euro;)/.test(html), false);
  assert.equal(html.includes("googletagmanager.com"), false);
  assert.ok(html.includes("rel=\"canonical\"") || html.includes("rel=canonical"));
});
