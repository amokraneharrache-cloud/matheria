import assert from "node:assert/strict";
import { test } from "node:test";

import {
  PACK_REVISION_EXPRESS_LABEL,
  PACK_REVISION_EXPRESS_OFFER_ID as TERMINALE,
  PACK_REVISION_EXPRESS_PAYMENT_LINK,
  PACK_REVISION_EXPRESS_PRICE,
} from "@/lib/offers";
import {
  isPremiereSaleOpen,
  PACK_PREMIERE_PAYMENT_LINK,
  PACK_PREMIERE_PRICE,
} from "@/lib/premiereOffer";
import { OFFERS } from "@/lib/serverOffers";
import {
  getStripeOfferMode,
  getStripeTestOfferIdentities,
  isStripeProductionEnv,
  resolveOfferFromStripeSession,
} from "@/lib/stripeOffers";

const PREMIERE = "pack_premiere_maths_2027";
const live = { mode: "live" };

// Faits relevés dans le journal Stripe du projet, indépendants du catalogue testé.
const terminaleLive = {
  paymentLinkId: "plink_1Ul7jGJEQ8e94pSZpbnFfhQI",
  priceId: "price_1Ul7hMJEQ8e94pSZWKaP9YSo",
  productId: "prod_UPl8z5rVXSZCUM",
};
const terminaleHistorical = {
  paymentLinkId: "plink_1TQw1TJEQ8e94pSZr5s4uIsH",
  priceId: "price_1TQvc9JEQ8e94pSZi0z12dEU",
  productId: "prod_UPl8z5rVXSZCUM",
};
const premiereLive = {
  paymentLinkId: "plink_1Um7DnJEQ8e94pSZieVpfgdd",
  priceId: "price_1Um7CJJEQ8e94pSZb3Hrk5Eh",
  productId: "prod_Vnid94KT4TzPfb",
};
const terminaleTest = {
  offerId: TERMINALE,
  paymentLinkId: "plink_QaTerminale",
  priceId: "price_QaTerminale",
  productId: "prod_QaTerminale",
};
const premiereTest = {
  offerId: PREMIERE,
  paymentLinkId: "plink_QaPremiere",
  priceId: "price_QaPremiere",
  productId: "prod_QaPremiere",
};
const sandbox = { mode: "test", testIdentities: [terminaleTest, premiereTest] };

function checkout(identity, overrides = {}) {
  return {
    livemode: true,
    mode: "payment",
    status: "complete",
    payment_status: "paid",
    amount_total: 1900,
    currency: "eur",
    payment_link: identity.paymentLinkId,
    line_items: {
      has_more: false,
      data: [{ quantity: 1, price: { id: identity.priceId, product: identity.productId } }],
    },
    ...overrides,
  };
}

function assertRejected(session, config, reason) {
  assert.deepEqual(resolveOfferFromStripeSession(session, config), { ok: false, reason });
}

test("les exports publics alimentent le catalogue : Terminale et Première ouvertes, liens synchronisés", () => {
  assert.deepEqual(
    [OFFERS[TERMINALE].label, OFFERS[TERMINALE].priceEur, OFFERS[TERMINALE].paymentLinkUrl],
    [PACK_REVISION_EXPRESS_LABEL, PACK_REVISION_EXPRESS_PRICE, PACK_REVISION_EXPRESS_PAYMENT_LINK],
  );
  // Un seul point de vérité : premiereOffer.ts alimente le catalogue serveur.
  assert.equal(PACK_PREMIERE_PAYMENT_LINK, "https://buy.stripe.com/28E7sMd1EbtD4182vf6J202");
  assert.equal(isPremiereSaleOpen(), true);
  assert.equal(OFFERS[PREMIERE].publicActive, true);
  assert.equal(OFFERS[PREMIERE].paymentLinkUrl, PACK_PREMIERE_PAYMENT_LINK);
  assert.equal(OFFERS[PREMIERE].priceEur, PACK_PREMIERE_PRICE);
  assert.equal(OFFERS[PREMIERE].priceEur, 19);
  assert.equal(OFFERS[TERMINALE].priceEur, 19);
  assert.notEqual(OFFERS[PREMIERE].paymentLinkUrl, OFFERS[TERMINALE].paymentLinkUrl);
  assert.deepEqual(OFFERS[PREMIERE].stripeLive, [premiereLive]);
  // Les identifiants Terminale restent exactement ceux de la bascule 19 € (et l’historique 39 €).
  assert.deepEqual(OFFERS[TERMINALE].stripeLive, [terminaleLive, terminaleHistorical]);
  // Aucun identifiant n’est partagé entre les deux offres.
  const all = [...OFFERS[TERMINALE].stripeLive, ...OFFERS[PREMIERE].stripeLive];
  for (const field of ["paymentLinkId", "priceId"]) {
    assert.equal(new Set(all.map((entry) => entry[field])).size, all.length, field);
  }
  assert.notEqual(premiereLive.productId, terminaleLive.productId);
  // Une identité de test Première reste inconnue en live.
  assertRejected(checkout(premiereTest), live, "unrecognized_offer");
});

test("Première live : le lien, le prix et le produit Première sont reconnus, distincts de Terminale", () => {
  assert.deepEqual(resolveOfferFromStripeSession(checkout(premiereLive), live), {
    ok: true,
    offerId: PREMIERE,
    ...premiereLive,
  });
  assert.deepEqual(resolveOfferFromStripeSession(checkout(terminaleLive), live), {
    ok: true,
    offerId: TERMINALE,
    ...terminaleLive,
  });
  // Session sans Payment Link : le couple prix + produit suffit.
  assert.deepEqual(resolveOfferFromStripeSession(checkout(premiereLive, { payment_link: null }), live), {
    ok: true,
    offerId: PREMIERE,
    ...premiereLive,
    paymentLinkId: null,
  });
  // Lien d’objet expansé.
  assert.equal(
    resolveOfferFromStripeSession(
      checkout(premiereLive, { payment_link: { id: premiereLive.paymentLinkId, active: true } }),
      live,
    ).offerId,
    PREMIERE,
  );
  // Un paiement live Première est rejeté en mode test (wrong_mode), et inversement.
  assertRejected(checkout(premiereLive), sandbox, "wrong_mode");
  assertRejected(checkout(premiereLive, { livemode: false }), sandbox, "unrecognized_offer");
});

test("Première live : toute contradiction lien / prix / produit avec Terminale est rejetée", () => {
  const mixes = [
    // Lien Première + prix Terminale (cas cité par la mission).
    { ...premiereLive, priceId: terminaleLive.priceId },
    // Lien Première + produit Terminale.
    { ...premiereLive, productId: terminaleLive.productId },
    // Prix Première + lien Terminale.
    { ...premiereLive, paymentLinkId: terminaleLive.paymentLinkId },
    // Produit Première + prix et lien Terminale.
    { ...terminaleLive, productId: premiereLive.productId },
    // Lien Terminale + prix Première.
    { ...terminaleLive, priceId: premiereLive.priceId },
    // Lien Terminale + prix et produit Première.
    { ...premiereLive, paymentLinkId: terminaleLive.paymentLinkId, priceId: premiereLive.priceId },
    // Lien historique 39 € + prix Première.
    { ...terminaleHistorical, priceId: premiereLive.priceId },
  ];
  for (const identity of mixes) {
    assertRejected(checkout(identity), live, "offer_mismatch");
  }
  // Un identifiant inconnu sur l’un des trois champs reste « non reconnu ».
  for (const field of ["paymentLinkId", "priceId", "productId"]) {
    assertRejected(checkout({ ...premiereLive, [field]: "x_unknown" }), live, "unrecognized_offer");
  }
});

test("Terminale live accepte le lien actuel et le lien historique", () => {
  assert.deepEqual(resolveOfferFromStripeSession(checkout(terminaleLive), live), {
    ok: true,
    offerId: TERMINALE,
    ...terminaleLive,
  });
  assert.deepEqual(resolveOfferFromStripeSession(checkout(terminaleHistorical, {
    amount_total: 3900,
    payment_link: { id: terminaleHistorical.paymentLinkId, active: false },
    line_items: {
      has_more: false,
      data: [{ quantity: 1, price: {
        id: terminaleHistorical.priceId,
        product: { id: terminaleHistorical.productId },
      } }],
    },
  }), live), { ok: true, offerId: TERMINALE, ...terminaleHistorical });
});

test("deux achats à 19 € se distinguent par leurs identifiants en test", () => {
  for (const identity of [terminaleTest, premiereTest]) {
    const session = checkout(identity, { livemode: false });
    assert.equal(session.amount_total, 1900);
    assert.deepEqual(resolveOfferFromStripeSession(session, sandbox), { ok: true, ...identity });
  }
  assert.equal(
    resolveOfferFromStripeSession(checkout(terminaleLive, { amount_total: 1500 }), live).offerId,
    TERMINALE,
  );
});

test("test et live sont isolés dans les deux sens et ont des catalogues distincts", () => {
  assertRejected(checkout(terminaleTest, { livemode: false }), live, "wrong_mode");
  assertRejected(checkout(terminaleLive), sandbox, "wrong_mode");
  assertRejected(checkout(terminaleLive, { livemode: false }), sandbox, "unrecognized_offer");
  assertRejected(checkout(terminaleTest, { livemode: false }), {
    mode: "test", testIdentities: [],
  }, "unrecognized_offer");
});

test("les identifiants inconnus bloquent l’attribution même avec un montant ou des métadonnées connus", () => {
  const unknown = {
    paymentLinkId: "plink_QaUnknown",
    priceId: "price_QaUnknown",
    productId: "prod_QaUnknown",
  };
  assertRejected(checkout(unknown, {
    metadata: { offer_id: TERMINALE },
  }), live, "unrecognized_offer");
  for (const [field, value] of Object.entries(unknown)) {
    assertRejected(checkout({ ...terminaleLive, [field]: value }), live, "unrecognized_offer");
  }
  assertRejected(checkout(terminaleLive, {
    payment_link: { url: PACK_REVISION_EXPRESS_PAYMENT_LINK },
  }), live, "unrecognized_offer");
});

test("les contradictions entre offres, entre tarifs Terminale et dans le catalogue sont refusées", () => {
  for (const field of ["paymentLinkId", "priceId", "productId"]) {
    assertRejected(checkout({ ...terminaleTest, [field]: premiereTest[field] }, {
      livemode: false,
    }), sandbox, "offer_mismatch");
  }
  assertRejected(checkout({ ...terminaleLive, priceId: terminaleHistorical.priceId }), live, "offer_mismatch");
  assertRejected(checkout(terminaleTest, { livemode: false }), {
    mode: "test", testIdentities: [terminaleTest, { ...premiereTest, productId: terminaleTest.productId }],
  }, "offer_mismatch");
});

test("une session sans Payment Link peut être identifiée par le couple prix et produit", () => {
  assert.deepEqual(resolveOfferFromStripeSession(checkout(terminaleLive, { payment_link: null }), live), {
    ok: true, offerId: TERMINALE, ...terminaleLive, paymentLinkId: null,
  });
});

test("une session doit être terminée, payée en euros et avoir un montant positif", () => {
  for (const overrides of [
    { mode: "subscription" }, { status: "open" }, { payment_status: "unpaid" },
    { payment_status: "no_payment_required" }, { currency: "usd" }, { amount_total: null },
    { amount_total: 0 }, { amount_total: -100 }, { amount_total: 1.5 },
  ]) {
    assertRejected(checkout(terminaleLive, overrides), live, "invalid_payment");
  }
});

test("une seule unité sur une liste de lignes complète est acceptée", () => {
  const [line] = checkout(terminaleLive).line_items.data;
  for (const line_items of [
    undefined,
    { has_more: false, data: [] },
    { has_more: false, data: [line, line] },
    { has_more: true, data: [line] },
    { has_more: false, data: [{ ...line, quantity: 2 }] },
    { has_more: false, data: [{ ...line, price: null }] },
  ]) {
    assertRejected(checkout(terminaleLive, { line_items }), live, "invalid_line_items");
  }
});

test("la configuration serveur verrouille la production en live et charge le catalogue de test hors prod", () => {
  const fullTestEnv = {
    VERCEL_ENV: "preview",
    STRIPE_SECRET_KEY: "sk_test_dummy",
    STRIPE_TEST_TERMINALE_PAYMENT_LINK_ID: terminaleTest.paymentLinkId,
    STRIPE_TEST_TERMINALE_PRICE_ID: terminaleTest.priceId,
    STRIPE_TEST_TERMINALE_PRODUCT_ID: terminaleTest.productId,
    STRIPE_TEST_PREMIERE_PAYMENT_LINK_ID: premiereTest.paymentLinkId,
    STRIPE_TEST_PREMIERE_PRICE_ID: premiereTest.priceId,
    STRIPE_TEST_PREMIERE_PRODUCT_ID: premiereTest.productId,
  };

  assert.equal(isStripeProductionEnv({ VERCEL_ENV: "production", NODE_ENV: "development" }), true);
  assert.equal(isStripeProductionEnv({ NODE_ENV: "production" }), true);
  assert.equal(isStripeProductionEnv({ VERCEL_ENV: "preview", NODE_ENV: "production" }), false);

  // En production, même avec une clé ou des variables de test, le mode reste strictement live.
  assert.deepEqual(
    getStripeOfferMode({ ...fullTestEnv, VERCEL_ENV: "production" }),
    { mode: "live" },
  );
  assert.deepEqual(
    getStripeTestOfferIdentities({ ...fullTestEnv, VERCEL_ENV: "production" }),
    [],
  );

  // Hors production avec clé test : charge les identités complètes uniquement.
  assert.deepEqual(getStripeOfferMode(fullTestEnv), {
    mode: "test",
    testIdentities: [terminaleTest, premiereTest],
  });
  assert.deepEqual(
    getStripeOfferMode({ ...fullTestEnv, STRIPE_TEST_PREMIERE_PRODUCT_ID: "   " }),
    { mode: "test", testIdentities: [terminaleTest] },
  );

  // Hors production avec clé live : bascule sur le catalogue live.
  assert.deepEqual(
    getStripeOfferMode({ ...fullTestEnv, STRIPE_SECRET_KEY: "sk_live_dummy" }),
    { mode: "live" },
  );
});
