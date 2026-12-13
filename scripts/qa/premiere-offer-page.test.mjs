// Page de vente du Pack Première : tant que la vente n’est pas ouverte, aucun
// lien Stripe actif, aucun JSON-LD Product, aucun prix en dur.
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

test("pack-premiere: constantes publiques et vente fermée par défaut", () => {
  assert.equal(PACK_PREMIERE_PRICE, 19);
  assert.equal(PACK_PREMIERE_LABEL, "Pack Première — Épreuve anticipée Maths 2027");
  assert.equal(PACK_PREMIERE_PATH, "/pack-epreuve-anticipee-maths-premiere");
  assert.equal(REFUND_WINDOW_DAYS, 14);
  assert.equal(PACK_PREMIERE_PUBLIC_ACTIVE, false);
  assert.equal(PACK_PREMIERE_PAYMENT_LINK, "");
  assert.equal(isPremiereSaleOpen(), false);
});

test("pack-premiere: la page n’émet aucun lien Stripe ni Product tant que la vente est fermée", async () => {
  const src = await readFile(PAGE, "utf8");

  // Aucun lien de paiement en dur : seul PACK_PREMIERE_PAYMENT_LINK peut l’alimenter.
  assert.equal(src.includes("buy.stripe.com"), false);
  assert.equal(/https?:\/\/[^"'`\s]*stripe/i.test(src), false);
  assert.ok(src.includes("PACK_PREMIERE_PAYMENT_LINK"));

  // Le bouton de paiement et le Product sont derrière la garde « vente ouverte ».
  assert.ok(src.includes("isPremiereSaleOpen()"));
  assert.ok(src.includes("...(saleOpen ? [premiereProductJsonLd()] : [])"), "le Product JSON-LD doit être conditionnel");
  assert.ok(src.includes("{saleOpen ? ("), "le bouton de paiement doit être conditionnel");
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
  assert.ok(src.includes("Ouverture imminente"));
  assert.ok(src.includes("<PremiereWaitlist"));
  assert.ok(src.includes(`href={automatismesPath}`) && src.includes(`href={sujetBlancPath}`));
  assert.ok(src.includes('offer="premiere"') && src.includes("<ShareWithParent"));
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
  assert.ok(message.includes("Prix prévu"), "vente fermée : le prix est annoncé comme prévu");
  assert.equal(message.includes("39 €"), false);

  const links = buildShareParentLinks("premiere");
  assert.equal(decodeURIComponent(links.whatsappHref.slice("https://wa.me/?text=".length)), links.message);
  assert.equal(new URL(links.emailHref).searchParams.get("body"), links.message);

  // Le message par défaut (Terminale) ne change pas.
  assert.equal(buildShareParentMessage(), buildShareParentMessage("terminale"));
  assert.ok(buildShareParentMessage().includes("/bac-maths-2027#offre"));
  assert.equal(buildShareParentMessage().includes(PACK_PREMIERE_LABEL), false);
});

test("pack-premiere: route dans le sitemap et la liste d’alerte, lien depuis les 4 pages Première", async () => {
  assert.ok(publicSeoRoutes.includes(PACK_PREMIERE_PATH));
  assert.ok(Object.hasOwn(premiereWaitlistLocations, PACK_PREMIERE_PATH));

  const sitemapSrc = await readFile("src/app/sitemap.ts", "utf8");
  assert.ok(sitemapSrc.includes(`"${PACK_PREMIERE_PATH}", new Date("2026-12-13T00:00:00.000Z")`));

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

const baseUrl = process.env.PACK_PREMIERE_BASE_URL;
test("pack-premiere: HTML servi sans lien Stripe ni Product (si PACK_PREMIERE_BASE_URL)", { skip: !baseUrl }, async () => {
  const response = await fetch(`${baseUrl}${PACK_PREMIERE_PATH}`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.equal(html.includes("buy.stripe.com"), false);
  assert.equal(/"@type":"Product"/.test(html), false);
  assert.ok(html.includes('"@type":"FAQPage"'));
  assert.ok(html.includes("Ouverture imminente"));
  assert.equal(/39\s?(€|&euro;)/.test(html), false);
  assert.ok(html.includes("rel=\"canonical\"") || html.includes("rel=canonical"));
});
