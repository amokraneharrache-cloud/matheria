// Offres « avec un professeur » : deux états du paiement (lien vide → e-mail,
// lien Stripe → bouton de paiement), JSON-LD, sitemap, aucune fuite Stripe.
// Lancer : npm run test:teacher-offers
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  COPIE_PAYMENT_LINK,
  STAGE_PAYMENT_LINK,
  PAYMENT_PENDING_NOTE,
  resolveTeacherOfferCta,
  stageJsonLd,
  copieJsonLd,
  buildTeacherShareMessage,
} from "@/lib/teacherOffers";
import { publicSeoRoutes, CONTACT_EMAIL } from "@/lib/site";

test("liens Stripe vides tant que rien n’est branché", () => {
  assert.equal(STAGE_PAYMENT_LINK, "");
  assert.equal(COPIE_PAYMENT_LINK, "");
});

test("état sans lien : e-mail prérempli, aucune URL Stripe", () => {
  for (const key of ["stage", "copie"]) {
    const cta = resolveTeacherOfferCta(key);
    assert.equal(cta.mode, "email");
    assert.ok(cta.href.startsWith(`mailto:${CONTACT_EMAIL}?subject=`));
    assert.ok(!cta.href.includes("stripe"));
    assert.equal(cta.note, PAYMENT_PENDING_NOTE);
  }
  assert.equal(resolveTeacherOfferCta("stage").label, "Réserver ma place par e-mail");
  assert.equal(resolveTeacherOfferCta("copie").label, "Demander une correction par e-mail");
  const body = decodeURIComponent(resolveTeacherOfferCta("stage").href.split("body=")[1]);
  assert.match(body, /Prénom de l’élève/);
  assert.match(body, /Classe/);
  assert.match(body, /samedi 2 et le dimanche 3 janvier 2027/);
});

test("état avec lien Stripe : bouton de paiement et événement propre", () => {
  const link = "https://buy.stripe.com/test_lien";
  const stage = resolveTeacherOfferCta("stage", link);
  assert.equal(stage.mode, "stripe");
  assert.equal(stage.href, link);
  assert.equal(stage.label, "Réserver ma place — 59 €");
  assert.equal(stage.eventName, "click_teacher_stage_stripe");
  const copie = resolveTeacherOfferCta("copie", link);
  assert.equal(copie.label, "Faire corriger ma copie — 19 €");
  assert.equal(copie.eventName, "click_teacher_copie_stripe");
  // un lien non Stripe est refusé
  assert.equal(resolveTeacherOfferCta("stage", "https://example.com/x").mode, "email");
});

test("JSON-LD : Event en ligne 59 € et Service 19 €, sans avis ni note", () => {
  const e = stageJsonLd();
  assert.equal(e["@type"], "Event");
  assert.equal(e.startDate, "2027-01-02T10:00:00+01:00");
  assert.equal(e.offers.price, "59");
  assert.equal(e.eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode");
  const s = copieJsonLd();
  assert.equal(s.offers.price, "19");
  for (const o of [e, s]) {
    assert.ok(!("aggregateRating" in o) && !("review" in o));
  }
});

test("messages de partage et sitemap", () => {
  assert.match(buildTeacherShareMessage("stage"), /59 €/);
  assert.match(buildTeacherShareMessage("copie"), /19 €/);
  assert.ok(publicSeoRoutes.includes("/stage-bac-blanc-maths-terminale"));
  assert.ok(publicSeoRoutes.includes("/copie-corrigee-professeur-maths"));
});

test("pages : aucun lien buy.stripe.com en dur, aucune promesse interdite", async () => {
  for (const p of [
    "src/app/stage-bac-blanc-maths-terminale/page.tsx",
    "src/app/copie-corrigee-professeur-maths/page.tsx",
    "src/components/marketing/TeacherOffersBlock.tsx",
  ]) {
    const src = await readFile(p, "utf8");
    assert.ok(!src.includes("buy.stripe.com"), p);
    assert.ok(!/places? restantes?|compte à rebours|garanti[et]? ?(?:une )?note/i.test(src.replace(/Aucune? (promesse|garantie)[^.]*\./gi, "")), p);
  }
});
