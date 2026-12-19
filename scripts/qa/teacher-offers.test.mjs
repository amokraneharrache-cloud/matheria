// Offres « avec un professeur » : deux états du paiement (lien vide → e-mail,
// lien Stripe → bouton de paiement), JSON-LD, sitemap, aucune fuite Stripe.
// Lancer : npm run test:teacher-offers
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  COPIE_PAYMENT_LINK,
  STAGE_CHECKOUT_PATH,
  STAGE_REGISTRATION_DEADLINE,
  areStageRegistrationsClosed,
  PAYMENT_PENDING_NOTE,
  isTeacherPaymentOpen,
  resolveTeacherOfferCta,
  stageJsonLd,
  copieJsonLd,
  buildTeacherShareMessage,
} from "@/lib/teacherOffers";
import { STAGE_PAYMENT_LINK } from "@/lib/stagePayment";
import { GET as stageCheckout } from "../../src/app/stage-bac-blanc-maths-terminale/inscription/route.ts";
import { PACK_REVISION_EXPRESS_PAYMENT_LINK } from "@/lib/offers";
import { PACK_PREMIERE_PAYMENT_LINK } from "@/lib/premiereOffer";
import { publicSeoRoutes, CONTACT_EMAIL } from "@/lib/site";

const EXPECTED_STAGE_LINK = "https://buy.stripe.com/6oU8wQ0eS2X7eFM8TD6J203";
const EXPECTED_COPIE_LINK = "https://buy.stripe.com/dRm8wQ9Ps8hr69g1rb6J204";

test("liens Stripe Live renseignés et distincts des deux packs", () => {
  assert.equal(STAGE_PAYMENT_LINK, EXPECTED_STAGE_LINK);
  assert.equal(COPIE_PAYMENT_LINK, EXPECTED_COPIE_LINK);
  assert.equal(isTeacherPaymentOpen("stage"), true);
  assert.equal(isTeacherPaymentOpen("copie"), true);
  // Les deux packs restent inchangés et aucun lien n'est partagé.
  assert.equal(PACK_REVISION_EXPRESS_PAYMENT_LINK, "https://buy.stripe.com/7sY28s7Hk1T30OW5Hr6J201");
  assert.equal(PACK_PREMIERE_PAYMENT_LINK, "https://buy.stripe.com/28E7sMd1EbtD4182vf6J202");
  const allLinks = [
    STAGE_PAYMENT_LINK,
    COPIE_PAYMENT_LINK,
    PACK_REVISION_EXPRESS_PAYMENT_LINK,
    PACK_PREMIERE_PAYMENT_LINK,
  ];
  assert.equal(new Set(allLinks).size, 4);
});

test("état ouvert : boutons de paiement Stripe et événements propres", () => {
  const stage = resolveTeacherOfferCta("stage");
  assert.equal(stage.mode, "stripe");
  assert.equal(stage.href, STAGE_CHECKOUT_PATH);
  assert.equal(stage.label, "Réserver ma place — 59 €");
  assert.equal(stage.eventName, "click_teacher_stage_stripe");

  const copie = resolveTeacherOfferCta("copie");
  assert.equal(copie.mode, "stripe");
  assert.equal(copie.href, EXPECTED_COPIE_LINK);
  assert.equal(copie.label, "Faire corriger ma copie — 19 €");
  assert.equal(copie.eventName, "click_teacher_copie_stripe");
});

test("repli sans lien : e-mail prérempli, aucune URL Stripe", () => {
  for (const key of ["stage", "copie"]) {
    const cta = resolveTeacherOfferCta(key, "");
    assert.equal(cta.mode, "email");
    assert.ok(cta.href.startsWith(`mailto:${CONTACT_EMAIL}?subject=`));
    assert.ok(!cta.href.includes("stripe"));
    assert.equal(cta.note, PAYMENT_PENDING_NOTE);
  }
  assert.equal(resolveTeacherOfferCta("stage", "").label, "Réserver ma place par e-mail");
  assert.equal(resolveTeacherOfferCta("copie", "").label, "Demander une correction par e-mail");
  const body = decodeURIComponent(resolveTeacherOfferCta("stage", "").href.split("body=")[1]);
  assert.match(body, /Prénom de l’élève/);
  assert.match(body, /Classe/);
  assert.match(body, /samedi 2 et le dimanche 3 janvier 2027/);
  // un lien non Stripe est refusé
  assert.equal(resolveTeacherOfferCta("stage", "https://example.com/x").mode, "email");
});

test("JSON-LD : Event en ligne 59 € et Service 19 € en InStock, sans avis ni note", () => {
  const e = stageJsonLd(false);
  assert.equal(e["@type"], "Event");
  assert.equal(e.startDate, "2027-01-02T10:00:00+01:00");
  assert.equal(e.offers.price, "59");
  assert.equal(e.offers.availability, "https://schema.org/InStock");
  assert.equal(e.eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode");
  const s = copieJsonLd();
  assert.equal(s.offers.price, "19");
  assert.equal(s.offers.availability, "https://schema.org/InStock");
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

test("clôture du stage : disponibilité et redirection juste avant, au seuil et après", (t) => {
  const cutoff = Date.parse(STAGE_REGISTRATION_DEADLINE.iso);
  assert.equal(new Date(cutoff).toISOString(), "2027-01-01T17:00:00.000Z");
  const now = t.mock.method(Date, "now");
  for (const [time, closed] of [[cutoff - 1, false], [cutoff, true], [cutoff + 1, true]]) {
    now.mock.mockImplementation(() => time);
    assert.equal(areStageRegistrationsClosed(), closed);
    assert.equal(stageJsonLd().offers?.availability, closed ? undefined : "https://schema.org/InStock");
    const response = stageCheckout();
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal(response.headers.get("location"), closed
      ? "/stage-bac-blanc-maths-terminale#offre"
      : EXPECTED_STAGE_LINK);
  }
});
