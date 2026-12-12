-- NULL représente un code sans offre attribuée. Les lignes existantes et
-- les insertions qui n’indiquent pas d’offre conservent ce fonctionnement.
ALTER TABLE public.access_codes
  ADD COLUMN IF NOT EXISTS offer_id text
    CONSTRAINT access_codes_offer_id_check
    CHECK (offer_id IN ('pack_revision_express_bac_2027', 'pack_premiere_maths_2027'));
