-- Migration additive dédiée à l'activation transactionnelle d'un code d'accès.
-- Ne modifie aucune table ni colonne du schéma général : ajoute uniquement la
-- fonction RPC public.activate_access_code exécutable par service_role.
-- Prérequis : migration 2026-12-12-access-codes-offer-id.sql déjà appliquée.
-- Sûreté par défaut : p_allow_session_required_offers vaut false, donc un appel qui
-- omet l'argument ne peut jamais activer un code Première (échec fermé). Le serveur
-- Next.js le passe à true seulement quand APP_SESSION_SECRET est exploitable.
-- Ré-exécutable : CREATE OR REPLACE ; si une version antérieure avec DEFAULT true a
-- été appliquée, cette migration la remplace (même signature).

CREATE OR REPLACE FUNCTION public.activate_access_code(
  p_access_code text,
  p_parent_email text,
  p_student_pseudo text,
  p_current_level text,
  p_requested_exam_goal text DEFAULT NULL,
  p_allow_session_required_offers boolean DEFAULT false
)
RETURNS TABLE (
  outcome text,
  beta_access_id uuid,
  access_code_id uuid,
  offer_id text,
  resolved_exam_goal text
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
#variable_conflict use_column
DECLARE
  v_code text := upper(btrim(coalesce(p_access_code, '')));
  v_email text := lower(btrim(coalesce(p_parent_email, '')));
  v_pseudo text := btrim(coalesce(p_student_pseudo, ''));
  v_level text := btrim(coalesce(p_current_level, ''));
  v_req_goal text := nullif(btrim(coalesce(p_requested_exam_goal, '')), '');
  v_row public.access_codes%ROWTYPE;
  v_goal text;
  v_beta_id uuid;
BEGIN
  IF v_code = '' OR v_email = '' OR v_pseudo = '' OR v_level = '' THEN
    RETURN QUERY
      SELECT 'invalid_input'::text, NULL::uuid, NULL::uuid, NULL::text, NULL::text;
    RETURN;
  END IF;

  -- Verrou exclusif ligne par ligne : deux activations concurrentes du même code
  -- se sérialisent sans jamais créer de ligne beta_access orpheline.
  SELECT ac.*
    INTO v_row
    FROM public.access_codes AS ac
   WHERE ac.code = v_code
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY
      SELECT 'not_found'::text, NULL::uuid, NULL::uuid, NULL::text, NULL::text;
    RETURN;
  END IF;

  IF v_row.status = 'used' THEN
    RETURN QUERY
      SELECT 'already_used'::text, v_row.beta_access_id, v_row.id, v_row.offer_id, NULL::text;
    RETURN;
  END IF;

  IF v_row.status = 'revoked' THEN
    RETURN QUERY
      SELECT 'revoked'::text, NULL::uuid, v_row.id, v_row.offer_id, NULL::text;
    RETURN;
  END IF;

  IF v_row.status <> 'unused' THEN
    RETURN QUERY
      SELECT 'invalid_status'::text, NULL::uuid, v_row.id, v_row.offer_id, NULL::text;
    RETURN;
  END IF;

  IF NULLIF(btrim(v_row.parent_email), '') IS NOT NULL AND lower(btrim(v_row.parent_email)) <> v_email THEN
    RETURN QUERY
      SELECT 'email_mismatch'::text, NULL::uuid, v_row.id, v_row.offer_id, NULL::text;
    RETURN;
  END IF;

  -- Résolution autoritaire de l'objectif côté serveur :
  --  - offer_id IS NULL : ancien code sans offre explicite -> objectif legacy validé.
  --  - offer_id explicite : objectif imposé par l'offre, rejet si contradiction.
  IF v_row.offer_id IS NULL THEN
    IF v_req_goal IS NULL OR v_req_goal NOT IN ('brevet', 'bac-premiere', 'terminale') THEN
      RETURN QUERY
        SELECT 'missing_legacy_goal'::text, NULL::uuid, v_row.id, NULL::text, NULL::text;
      RETURN;
    END IF;
    v_goal := v_req_goal;
  ELSIF v_row.offer_id = 'pack_revision_express_bac_2027' THEN
    v_goal := 'terminale';
    IF v_req_goal IS NOT NULL AND v_req_goal <> v_goal THEN
      RETURN QUERY
        SELECT 'goal_mismatch'::text, NULL::uuid, v_row.id, v_row.offer_id, v_goal;
      RETURN;
    END IF;
  ELSIF v_row.offer_id = 'pack_premiere_maths_2027' THEN
    IF NOT coalesce(p_allow_session_required_offers, false) THEN
      RETURN QUERY
        SELECT 'session_not_configured'::text, NULL::uuid, v_row.id, v_row.offer_id, 'bac-premiere'::text;
      RETURN;
    END IF;
    v_goal := 'bac-premiere';
    IF v_req_goal IS NOT NULL AND v_req_goal <> v_goal THEN
      RETURN QUERY
        SELECT 'goal_mismatch'::text, NULL::uuid, v_row.id, v_row.offer_id, v_goal;
      RETURN;
    END IF;
  ELSE
    RETURN QUERY
      SELECT 'unknown_offer'::text, NULL::uuid, v_row.id, v_row.offer_id, NULL::text;
    RETURN;
  END IF;

  INSERT INTO public.beta_access (
    parent_email,
    student_pseudo,
    exam_goal,
    current_level,
    access_code
  )
  VALUES (
    v_email,
    v_pseudo,
    v_goal,
    v_level,
    v_code
  )
  RETURNING id INTO v_beta_id;

  UPDATE public.access_codes AS ac
     SET parent_email = COALESCE(NULLIF(btrim(ac.parent_email), ''), v_email),
         status = 'used',
         used_at = now(),
         beta_access_id = v_beta_id
   WHERE ac.id = v_row.id
     AND ac.status = 'unused';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'access_code_concurrent_state_error';
  END IF;

  RETURN QUERY
    SELECT 'activated'::text, v_beta_id, v_row.id, v_row.offer_id, v_goal;
END;
$$;

REVOKE ALL ON FUNCTION public.activate_access_code(text, text, text, text, text, boolean) FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON FUNCTION public.activate_access_code(text, text, text, text, text, boolean) FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON FUNCTION public.activate_access_code(text, text, text, text, text, boolean) FROM authenticated;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT EXECUTE ON FUNCTION public.activate_access_code(text, text, text, text, text, boolean) TO service_role;
  END IF;
END;
$$;
