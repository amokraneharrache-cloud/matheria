import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_PRICE,
  REFUND_WINDOW_DAYS,
} from "@/lib/offers";
import {
  buildShareParentEmailSubject,
  buildShareParentLinks,
  buildShareParentMessage,
  getShareParentOfferUrl,
} from "@/lib/shareParent";
import { refreshAudienceConsent, saveAudienceConsent } from "@/lib/audienceConsent";
import { trackEvent } from "@/lib/tracking";

test("share-parent: message uses offer constants, canonical URL, and no hardcoded legacy price", () => {
  const message = buildShareParentMessage();
  const offerUrl = getShareParentOfferUrl();

  assert.equal(offerUrl, "https://www.sprintmaths.com/bac-maths-2027#offre");
  assert.ok(message.includes(PACK_REVISION_EXPRESS_LABEL));
  assert.ok(message.includes("Terminale"));
  assert.ok(message.includes("professeur de mathématiques"));
  assert.ok(message.includes(`${PACK_REVISION_EXPRESS_PRICE} €`));
  assert.ok(message.includes("sans abonnement"));
  assert.ok(message.includes("fin des épreuves du bac 2027"));
  assert.ok(message.includes(`${REFUND_WINDOW_DAYS} jours`));
  assert.ok(message.includes("/bac-maths-2027#offre"));
  assert.ok(message.includes(offerUrl));
  assert.equal(message.includes("39 €"), false);
  assert.equal(message.includes("39€"), false);
});

test("share-parent: channel links encode message and subject cleanly", () => {
  const { message, subject, whatsappHref, smsHref, emailHref } = buildShareParentLinks();

  assert.equal(subject, buildShareParentEmailSubject());
  assert.ok(whatsappHref.startsWith("https://wa.me/?text="));
  assert.equal(decodeURIComponent(whatsappHref.slice("https://wa.me/?text=".length)), message);

  assert.ok(smsHref.startsWith("sms:?&body="));
  assert.equal(decodeURIComponent(smsHref.slice("sms:?&body=".length)), message);

  assert.ok(emailHref.startsWith("mailto:?subject="));
  const emailUrl = new URL(emailHref);
  assert.equal(emailUrl.searchParams.get("subject"), subject);
  assert.equal(emailUrl.searchParams.get("body"), message);
});

test("share-parent: source files contain no hardcoded prices and integrate ShareWithParent", async () => {
  const helperSrc = await readFile("src/lib/shareParent.ts", "utf8");
  const componentSrc = await readFile("src/components/marketing/ShareWithParent.tsx", "utf8");
  const terminaleOfferSrc = await readFile("src/components/marketing/TerminaleOffer.tsx", "utf8");
  const bac2027Src = await readFile("src/app/bac-maths-2027/page.tsx", "utf8");

  for (const src of [helperSrc, componentSrc]) {
    assert.equal(src.includes("39 €"), false);
    assert.equal(src.includes("19 €"), false);
  }

  assert.ok(componentSrc.includes("aria-expanded"));
  assert.ok(componentSrc.includes("aria-controls"));
  assert.ok(componentSrc.includes("click_share_parent"));
  assert.ok(terminaleOfferSrc.includes("<ShareWithParent"));
  assert.ok(bac2027Src.includes("<ShareWithParent"));
  assert.ok(bac2027Src.indexOf("{offerCardCheckoutLabel}") < bac2027Src.indexOf("<ShareWithParent"));
});

test("share-parent: click_share_parent event matches click_* filter with non-PII params", (t) => {
  const store = new Map();
  const storage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  };
  globalThis.window = {
    localStorage: storage,
    sessionStorage: storage,
    location: { search: "", pathname: "/bac-maths-2027" },
    dataLayer: [],
  };
  process.env.NEXT_PUBLIC_TRACKING_MODE = "internal";
  t.after(() => {
    window.localStorage.removeItem("sprintmaths_cookie_consent");
    refreshAudienceConsent();
  });

  // Sans accord préalable : aucun événement poussé.
  assert.equal(
    trackEvent("click_share_parent", {
      source_page: "/bac-maths-2027",
      cta_location: "bac2027_offer_card_share_parent",
      intent: "whatsapp",
    }),
    false,
  );
  assert.equal(window.dataLayer.length, 0);

  assert.equal(saveAudienceConsent("granted"), true);
  assert.equal(
    trackEvent("click_share_parent", {
      source_page: "/bac-maths-2027",
      cta_location: "bac2027_offer_card_share_parent",
      intent: "whatsapp",
    }),
    true,
  );

  assert.equal(window.dataLayer.length, 1);
  const entry = window.dataLayer[0];
  assert.equal(entry.event, "click_share_parent");
  assert.equal(entry.source_page, "/bac-maths-2027");
  assert.equal(entry.cta_location, "bac2027_offer_card_share_parent");
  assert.equal(entry.intent, "whatsapp");
});
