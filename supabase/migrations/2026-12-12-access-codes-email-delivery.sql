-- Suivi minimal de livraison de l'e-mail contenant le code d'accès post-paiement.
-- Migration additive et idempotente, à appliquer après
-- 2026-12-12-access-codes-offer-id.sql et avant le déploiement du webhook.
--
-- NULL sur email_delivery_status représente un code historique ou manuel dont
-- le statut d'envoi n'est pas suivi (inconnu) : aucune rétro-écriture n'est
-- effectuée sur les lignes existantes.

ALTER TABLE public.access_codes
  ADD COLUMN IF NOT EXISTS email_delivery_status text
    CONSTRAINT access_codes_email_delivery_status_check
    CHECK (email_delivery_status IN ('pending', 'sent', 'failed'));

ALTER TABLE public.access_codes
  ADD COLUMN IF NOT EXISTS email_sent_at timestamptz;

ALTER TABLE public.access_codes
  ADD COLUMN IF NOT EXISTS email_provider_id text;

ALTER TABLE public.access_codes
  ADD COLUMN IF NOT EXISTS email_last_attempt_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'access_codes_email_sent_proof_check'
  ) THEN
    ALTER TABLE public.access_codes
      ADD CONSTRAINT access_codes_email_sent_proof_check
      CHECK (email_delivery_status IS DISTINCT FROM 'sent' OR email_sent_at IS NOT NULL);
  END IF;
END $$;
