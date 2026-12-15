-- Plafond du nombre de renvois manuels d'e-mail (page /merci) par code d'accès.
-- Le code applicatif lit et incrémente cette colonne ; tant qu'elle n'existe pas, il ne
-- plafonne que par le délai de 2 minutes. Idempotent, sans effet sur les lignes existantes.
ALTER TABLE access_codes
  ADD COLUMN IF NOT EXISTS email_manual_resend_count integer NOT NULL DEFAULT 0;
