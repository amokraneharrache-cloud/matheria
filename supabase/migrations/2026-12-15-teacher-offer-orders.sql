-- Suivi des achats des offres « avec un professeur » (stage en visio et copie corrigée).
-- Migration additive et idempotente, à appliquer manuellement dans l'éditeur SQL Supabase
-- (jamais appliquée automatiquement par le dépôt).
--
-- Garantit l'idempotence des webhooks (e-mail de confirmation, alerte interne, alerte
-- de remboursement) au-delà de la fenêtre 24 h de Resend, ainsi que le comptage des
-- inscrits payés au stage. Tant que cette table n'est pas créée, le code applicatif
-- reste fonctionnel en s'appuyant sur les clés d'idempotence Resend (et omet le compteur).

CREATE TABLE IF NOT EXISTS public.teacher_offer_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  offer_id text NOT NULL
    CONSTRAINT teacher_offer_orders_offer_id_check
    CHECK (offer_id IN ('stage_bac_blanc_terminale_2027_01', 'copie_corrigee_maths')),
  stripe_session_id text NOT NULL UNIQUE,
  stripe_payment_intent_id text,
  customer_email text,
  custom_field_value text,
  amount_total integer,
  currency text,
  status text NOT NULL DEFAULT 'paid'
    CONSTRAINT teacher_offer_orders_status_check
    CHECK (status IN ('paid', 'refunded')),
  confirmation_email_sent_at timestamptz,
  confirmation_email_provider_id text,
  internal_alert_sent_at timestamptz,
  refund_alert_sent_at timestamptz
);

CREATE INDEX IF NOT EXISTS teacher_offer_orders_payment_intent_id_idx
  ON public.teacher_offer_orders (stripe_payment_intent_id)
  WHERE stripe_payment_intent_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS teacher_offer_orders_offer_status_idx
  ON public.teacher_offer_orders (offer_id, status);

ALTER TABLE public.teacher_offer_orders ENABLE ROW LEVEL SECURITY;

-- Aucune politique publique : la table n'est lue et écrite que côté serveur via la
-- Service Role Key (qui contourne RLS), comme access_codes et email_sequence_sends.

COMMENT ON TABLE public.teacher_offer_orders IS
  'Commandes payées des offres avec professeur (stage, copie corrigée). UNIQUE(stripe_session_id) garantit l''idempotence.';
