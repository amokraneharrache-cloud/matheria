-- Trace de l'envoi de l'e-mail des liens de visio pour le stage Bac blanc (2 et 3 janvier 2027).
-- Migration additive et idempotente, à appliquer manuellement dans l'éditeur SQL Supabase.
--
-- Tant que cette colonne n'existe pas, le code applicatif reste fonctionnel en mode dégradé
-- en s'appuyant sur la clé d'idempotence Resend `stage-meet/<stripe_session_id>` (fenêtre 24 h).

ALTER TABLE public.teacher_offer_orders
  ADD COLUMN IF NOT EXISTS meet_links_sent_at timestamptz;

COMMENT ON COLUMN public.teacher_offer_orders.meet_links_sent_at IS
  'Horodatage d''envoi de l''e-mail des liens de visio du stage. Garantit un envoi unique par commande au-delà de la fenêtre 24 h de Resend.';
