// Pages légales : /cgv et /remboursement couvrent les deux packs via les
// constantes, sans prix ni délai en dur, et gardent le vendeur et les 14 jours.
// Lancer : npm run test:legal-packs
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PACK_REVISION_EXPRESS_PRICE, REFUND_WINDOW_DAYS } from "@/lib/offers";
import { isPremiereSaleOpen, PACK_PREMIERE_PRICE, PACK_PREMIERE_PUBLIC_ACTIVE } from "@/lib/premiereOffer";
import { LEGAL_ENTITY_NAME, LEGAL_ENTITY_SIREN } from "@/lib/site";

const CGV = "src/app/cgv/page.tsx";
const REMB = "src/app/remboursement/page.tsx";
const GN = "src/components/marketing/GuaranteeNote.tsx";

test("legal-packs: constantes attendues", () => {
  assert.equal(PACK_REVISION_EXPRESS_PRICE, 19);
  assert.equal(PACK_PREMIERE_PRICE, 19);
  assert.equal(REFUND_WINDOW_DAYS, 14);
  assert.equal(PACK_PREMIERE_PUBLIC_ACTIVE, true);
  assert.equal(LEGAL_ENTITY_NAME, "AMOKH ENTREPRISE");
  assert.equal(LEGAL_ENTITY_SIREN.replace(/\s/g, ""), "900209610");
});

for (const file of [CGV, REMB]) {
  test(`legal-packs: ${file} couvre les deux packs par constantes`, async () => {
    const src = await readFile(file, "utf8");
    for (const c of ["PACK_REVISION_EXPRESS_LABEL", "PACK_REVISION_EXPRESS_PRICE", "PACK_PREMIERE_LABEL", "PACK_PREMIERE_PRICE", "REFUND_WINDOW_DAYS", "CONTACT_EMAIL", "isPremiereSaleOpen"]) {
      assert.ok(src.includes(c), `${file} doit utiliser ${c}`);
    }
    assert.doesNotMatch(src, /39\s*(€|euros)/, "aucun 39 €");
    assert.doesNotMatch(src, /\b19\s*(€|euros)/, "aucun prix en dur");
    assert.doesNotMatch(src, /\b(7|14|30)\s+jours/, "aucun délai en dur");
    assert.ok(src.includes("deux packs"), "cas du parent ayant acheté les deux packs");
  });
}

test("legal-packs: CGV conserve vendeur, rétractation et codes distincts", async () => {
  const src = await readFile(CGV, "utf8");
  for (const c of ["LEGAL_ENTITY_NAME", "LEGAL_ENTITY_SIREN", "LEGAL_ENTITY_ADDRESS", "LEGAL_ENTITY_FORM", "droit de rétractation"]) {
    assert.ok(src.toLowerCase().includes(c.toLowerCase()), `CGV doit garder ${c}`);
  }
  assert.match(src, /deux codes distincts/);
  assert.match(src, /accès croisé/);
  assert.match(src, /ouverture à la vente/);
});

test("legal-packs: GuaranteeNote accepte offer terminale|premiere", async () => {
  const src = await readFile(GN, "utf8");
  assert.match(src, /offer\?: "terminale" \| "premiere"/);
  assert.match(src, /offer = "terminale"/);
  assert.match(src, /épreuve anticipée/);
  assert.match(src, /baccalauréat 2027/);
});

test("legal-packs: vente Première ouverte -> « disponible à la vente », jamais « ouverture prochaine »", async () => {
  assert.equal(isPremiereSaleOpen(), true);
  for (const file of [CGV, REMB]) {
    const src = await readFile(file, "utf8");
    // La phrase « disponible à la vente » est la branche prise quand isPremiereSaleOpen() est vrai.
    assert.match(src, /premiereOpen\s*\n?\s*\?\s*`Le \$\{PACK_PREMIERE_LABEL\} est disponible à la vente\.`/, `${file} : branche ouverte`);
  }
  const sitemap = await readFile("src/app/sitemap.ts", "utf8");
  assert.match(sitemap, /route === "\/cgv" \|\| route === "\/remboursement"\s*\?\s*new Date\("2026-12-13T00:00:00\.000Z"\)/);
});

const legalBase = process.env.PACK_PREMIERE_BASE_URL;
test("legal-packs: HTML servi /cgv et /remboursement (si PACK_PREMIERE_BASE_URL)", { skip: !legalBase }, async () => {
  for (const path of ["/cgv", "/remboursement"]) {
    const response = await fetch(`${legalBase}${path}`);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes("disponible à la vente"), `${path} : « disponible à la vente »`);
    assert.equal(html.includes("ouverture prochaine"), false, `${path} : plus d’« ouverture prochaine »`);
    assert.equal(/39\s?(€|&euro;)/.test(html), false, `${path} : aucun 39 €`);
  }
});
