-- Une seule inscription à l’alerte par adresse, indépendamment des autres
-- demandes (planning et diagnostic) de la même personne.
CREATE UNIQUE INDEX IF NOT EXISTS leads_premiere_waitlist_email_key
  ON leads (parent_email)
  WHERE exam_goal = 'epreuve_anticipee_maths_2027';

-- La preuve de consentement de cette liste est validée par la route serveur.
-- Les autres insertions anonymes gardent leur politique existante.
DROP POLICY IF EXISTS "Waitlist inserts require the server" ON leads;
CREATE POLICY "Waitlist inserts require the server" ON leads
  AS RESTRICTIVE FOR INSERT TO anon, authenticated
  WITH CHECK (exam_goal <> 'epreuve_anticipee_maths_2027');
