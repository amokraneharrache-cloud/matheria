-- FACULTATIVE (performances seulement) — à appliquer à la main dans l'éditeur SQL Supabase, jamais appliquée par le dépôt.
-- Les remboursements Stripe retrouvent le code d'accès par `stripe_payment_intent_id`
-- (src/lib/refunds.ts). La table est petite : sans cet index tout fonctionne, la recherche est
-- simplement séquentielle. Idempotent, sans effet sur les données ni sur les droits.
CREATE INDEX IF NOT EXISTS access_codes_stripe_payment_intent_id_idx
  ON access_codes (stripe_payment_intent_id)
  WHERE stripe_payment_intent_id IS NOT NULL;
