import type { AnnaleExercise } from "@/components/marketing/AnnaleSubject";

/**
 * Sujet 26-MATSPEGEME1 — baccalauréat général, session 2026, épreuve anticipée de mathématiques,
 * candidats avec enseignement de spécialité mathématiques, Métropole–La Réunion–Mayotte, vendredi 12 juin 2026.
 * Énoncé lu dans le PDF officiel (voir docs/revenus/annales-premiere-2026/sources/SOURCES.md).
 * Chaque résultat est recalculé par docs/revenus/annales-premiere-2026/verif/verif_metropole.py.
 */
export const premiere2026Pdf =
  "https://www.education.gouv.fr/sites/default/files/document/baccalaureat-general-2026-mathematiques-epreuve-anticipee-pour-les-candidats-avec-enseignements-de.pdf";

export const premiere2026Exercises: readonly AnnaleExercise[] = [
  {
    id: "partie-1",
    title: "Première partie : automatismes, QCM (6 points)",
    points: "6 points · 8 questions",
    context: [
      "Consigne officielle : aucune justification n’est demandée et une seule réponse est possible par question. Reporte le numéro de chaque question et ta réponse sur ta copie. Une réponse fausse ou l’absence de réponse n’enlève aucun point.",
    ],
    questions: [
      {
        id: "q1",
        label: "Question 1",
        statement: "La forme développée de l’expression (3x − 2)² est :",
        choices: ["a. 9x² − 4", "b. 3x² − 12x + 4", "c. 9x² − 12x + 4", "d. 6x − 4"],
        answer: "c. 9x² − 12x + 4",
        steps: [
          "On reconnaît une identité remarquable : (a − b)² = a² − 2ab + b², avec a = 3x et b = 2.",
          "a² = (3x)² = 9x² (le coefficient 3 est lui aussi élevé au carré).",
          "2ab = 2 × 3x × 2 = 12x, donc le terme du milieu est −12x.",
          "b² = 2² = 4.",
          "Donc (3x − 2)² = 9x² − 12x + 4.",
          "Contrôle rapide pour x = 1 : (3 − 2)² = 1 et 9 − 12 + 4 = 1. Les autres propositions donnent 5 (a), −5 (b) et 2 (d) : elles sont fausses.",
        ],
        conclusion: "La forme développée de (3x − 2)² est 9x² − 12x + 4 : réponse c.",
        commonError:
          "Oublier le double produit et écrire 9x² − 4 (réponse a), ou écrire (3x)² = 3x² (réponse b) au lieu de 9x².",
      },
      {
        id: "q2",
        label: "Question 2",
        statement: "Dans le repère (O, I, J) de la figure, la droite (Δ) a pour équation :",
        figure:
          "la droite (Δ) est décroissante ; elle coupe l’axe des ordonnées au point d’ordonnée 2 et l’axe des abscisses au point d’abscisse 2 (elle passe donc aussi par le point de coordonnées (1 ; 1)).",
        choices: ["a. y = 2x + 2", "b. y = −2x + 2", "c. y = −x + 2", "d. y = x + 2"],
        answer: "c. y = −x + 2",
        steps: [
          "Une droite non verticale a une équation de la forme y = mx + p, où p est l’ordonnée à l’origine et m le coefficient directeur.",
          "Ordonnée à l’origine : la droite coupe l’axe des ordonnées en 2, donc p = 2. Les quatre propositions ont déjà p = 2 : il faut chercher m.",
          "Coefficient directeur : on lit deux points de la droite, (0 ; 2) et (2 ; 0). Alors m = (0 − 2) / (2 − 0) = −1.",
          "La droite est décroissante, ce qui élimine d’emblée les propositions a et d (coefficient directeur positif).",
          "Avec m = −1 et p = 2, on obtient y = −x + 2. Contrôle : pour x = 1, y = 1, et le point (1 ; 1) est bien sur la droite ; avec la proposition b, on aurait y = 0.",
        ],
        conclusion: "La droite (Δ) a pour équation y = −x + 2 : réponse c.",
        commonError:
          "Confondre « descend de 2 unités en tout » avec « descend de 2 unités quand x augmente de 1 » : le coefficient directeur se calcule pour un déplacement d’une unité vers la droite, ici on perd 1.",
      },
      {
        id: "q3",
        label: "Question 3",
        statement:
          "Dans une classe de première, 75 % des élèves étudient le grec. Les autres élèves étudient le latin : ils sont 9. Le nombre d’élèves de cette classe de première est égal à :",
        choices: ["a. 24", "b. 30", "c. 34", "d. 36"],
        answer: "d. 36",
        steps: [
          "Les élèves qui étudient le latin sont les « autres » : ils représentent 100 % − 75 % = 25 % de la classe.",
          "Si N désigne l’effectif de la classe, 25 % de N valent 9, soit 0,25 × N = 9.",
          "On en déduit N = 9 / 0,25 = 36 (car 25 % = 1/4 : la classe compte 4 fois 9 élèves).",
          "Contrôle : 75 % de 36 = 27 élèves en grec et 36 − 27 = 9 élèves en latin.",
        ],
        conclusion: "La classe compte 36 élèves : réponse d.",
        commonError:
          "Calculer 75 % de 9 ou 25 % de 9, au lieu de chercher le total dont 9 représente 25 %.",
      },
      {
        id: "q4",
        label: "Question 4",
        statement:
          "Le prix d’un article augmente de 15 %. Cela signifie que le prix de cet article a été multiplié par :",
        choices: ["a. 15/100", "b. 1,15", "c. 0,85", "d. 1,115"],
        answer: "b. 1,15",
        steps: [
          "Augmenter une valeur de t % revient à la multiplier par le coefficient multiplicateur 1 + t/100.",
          "Ici t = 15, donc le coefficient est 1 + 15/100 = 1 + 0,15 = 1,15.",
          "Contrôle avec un prix de 100 € : l’augmentation est de 15 €, le nouveau prix est 115 € = 100 × 1,15.",
        ],
        conclusion: "Le prix a été multiplié par 1,15 : réponse b.",
        commonError:
          "Pour calculer le montant de la hausse, on multiplie le prix initial par 0,15. Pour obtenir le nouveau prix, on le multiplie par 1,15. Le coefficient 0,85 correspond à une baisse de 15 %.",
      },
      {
        id: "q5",
        label: "Question 5",
        statement: "Parmi les réponses proposées, la valeur la plus proche de 150 000 / 3 200 est :",
        choices: ["a. 5", "b. 50", "c. 500", "d. 5 000"],
        answer: "b. 50",
        steps: [
          "On cherche un ordre de grandeur sans calculatrice : 3 200 est proche de 3 000.",
          "150 000 / 3 000 = 150 / 3 = 50.",
          "Valeur exacte, pour contrôle : 150 000 / 3 200 = 1 500 / 32 = 375 / 8 = 46,875, qui est bien voisin de 50.",
          "Les autres propositions sont trop éloignées : 3 200 × 5 = 16 000 et 3 200 × 500 = 1 600 000, alors qu’on cherche 150 000.",
        ],
        conclusion: "La valeur la plus proche de 150 000 / 3 200 est 50 : réponse b.",
        commonError: "Se tromper d’un zéro dans 150 000 ou 3 200 et retenir 5 ou 500.",
      },
      {
        id: "q6",
        label: "Question 6",
        statement:
          "Une vidéo, d’une durée de 1 minute et 40 secondes, contient 2 400 images. Le nombre d’images par seconde est égal à :",
        choices: ["a. 60 images/seconde", "b. 24 images/seconde", "c. 120 images/seconde", "d. 15 images/seconde"],
        answer: "b. 24 images/seconde",
        steps: [
          "On convertit la durée en secondes : 1 min 40 s = 60 s + 40 s = 100 s.",
          "Le nombre d’images par seconde est le nombre total d’images divisé par la durée en secondes : 2 400 / 100 = 24.",
          "Contrôle : 24 images/seconde × 100 secondes = 2 400 images.",
        ],
        conclusion: "La vidéo contient 24 images par seconde : réponse b.",
        commonError: "Convertir 1 min 40 s en 140 s (on ne passe pas de 1 minute à 100 secondes, mais de 1 minute à 60 secondes).",
      },
      {
        id: "q7",
        label: "Question 7",
        statement:
          "On considère une fonction f définie sur ℝ par f(x) = 0,5(x − 3)² + 10 et on note 𝒞 sa courbe représentative dans un repère. Un seul des quatre points ci-dessous appartient à la courbe 𝒞. Lequel ?",
        choices: ["a. A(−3 ; 10)", "b. B(3 ; 10,5)", "c. C(3 ; 10)", "d. D(0 ; 19,5)"],
        answer: "c. C(3 ; 10)",
        steps: [
          "Un point (a ; b) appartient à la courbe de f si et seulement si f(a) = b.",
          "Pour C(3 ; 10) : f(3) = 0,5 × (3 − 3)² + 10 = 0,5 × 0 + 10 = 10. L’ordonnée de C est bien 10 : C appartient à 𝒞.",
          "On peut vérifier que les autres points sont exclus : f(−3) = 0,5 × (−6)² + 10 = 0,5 × 36 + 10 = 28 ≠ 10 (point A) ; f(3) = 10 ≠ 10,5 (point B) ; f(0) = 0,5 × (−3)² + 10 = 4,5 + 10 = 14,5 ≠ 19,5 (point D).",
        ],
        conclusion: "Seul le point C(3 ; 10) appartient à la courbe 𝒞 : réponse c.",
        commonError:
          "Penser que le sommet est (3 ; 10,5) à cause du coefficient 0,5 : le carré (x − 3)² s’annule en x = 3, donc f(3) = 10.",
      },
      {
        id: "q8",
        label: "Question 8",
        statement: "On considère le nombre A = (10²⁰¹ × 10⁻⁴) / (10²)¹⁰⁰. On peut affirmer que :",
        choices: ["a. A = −0,001", "b. A = 0,0001", "c. A = 0,001", "d. A = 1 000"],
        answer: "c. A = 0,001",
        steps: [
          "Numérateur : on additionne les exposants dans un produit de puissances de même base, 10²⁰¹ × 10⁻⁴ = 10^(201 + (−4)) = 10¹⁹⁷.",
          "Dénominateur : on multiplie les exposants dans une puissance de puissance, (10²)¹⁰⁰ = 10^(2 × 100) = 10²⁰⁰.",
          "Quotient : on soustrait les exposants, A = 10¹⁹⁷ / 10²⁰⁰ = 10^(197 − 200) = 10⁻³.",
          "Enfin 10⁻³ = 1/1 000 = 0,001. Une puissance de 10 est toujours strictement positive, ce qui exclut la proposition a.",
        ],
        conclusion: "A = 10⁻³ = 0,001 : réponse c.",
        commonError:
          "Additionner les exposants au lieu de les multiplier dans (10²)¹⁰⁰ (on trouverait 10¹⁰², d’où un résultat faux).",
      },
    ],
  },
  {
    id: "exercice-1",
    title: "Exercice 1 : location de bicyclettes",
    points: "5 points · probabilités",
    context: [
      "Un loueur de bicyclettes propose deux types de bicyclettes : des bicyclettes traditionnelles et des bicyclettes électriques. Il incite ses clients à prendre une assurance. On dispose des informations suivantes : 60 % des clients ont loué une bicyclette traditionnelle, les autres ont loué une bicyclette électrique ; parmi ceux qui ont loué une bicyclette traditionnelle, 25 % ont pris une assurance ; 20 % de l’ensemble des clients ont pris une assurance.",
      "On choisit un client au hasard et on note les événements T : « le client a loué une bicyclette traditionnelle » et A : « le client a pris une assurance ». T̄ et Ā désignent les événements contraires.",
    ],
    figure:
      "un arbre pondéré à deux niveaux. Premier niveau : deux branches menant à T et à T̄, chacune avec un pointillé à compléter. Deuxième niveau : depuis T, deux branches menant à A et à Ā, chacune avec un pointillé à compléter ; depuis T̄, deux branches menant à A et à Ā, sans pointillé.",
    questions: [
      {
        id: "e1q1",
        label: "Question 1",
        statement: "Recopier l’arbre pondéré et compléter les pointillés.",
        answer: "P(T) = 0,6 ; P(T̄) = 0,4 ; P_T(A) = 0,25 ; P_T(Ā) = 0,75",
        steps: [
          "« 60 % des clients ont loué une bicyclette traditionnelle » : P(T) = 0,6 (branche menant à T).",
          "Les autres ont loué une bicyclette électrique : P(T̄) = 1 − 0,6 = 0,4 (branche menant à T̄).",
          "« Parmi ceux qui ont loué une bicyclette traditionnelle, 25 % ont pris une assurance » : P_T(A) = 0,25 (branche de T vers A).",
          "La somme des probabilités des branches issues d’un même nœud vaut 1 : P_T(Ā) = 1 − 0,25 = 0,75 (branche de T vers Ā).",
          "Les deux branches issues de T̄ n’ont pas de pointillé dans l’arbre du sujet : l’énoncé ne donne pas directement leurs valeurs à ce stade (on les trouvera en fin d’exercice : 1/8 et 7/8).",
        ],
        conclusion:
          "Sur l’arbre : T porte 0,6 et T̄ porte 0,4 ; de T partent A avec 0,25 et Ā avec 0,75.",
        commonError:
          "Écrire 0,2 (probabilité de A pour l’ensemble des clients) sur la branche de T vers A : cette branche porte une probabilité conditionnelle, 0,25.",
      },
      {
        id: "e1q2",
        label: "Question 2",
        statement: "Donner, par simple lecture de l’énoncé, la probabilité de l’événement A.",
        answer: "P(A) = 0,2",
        steps: [
          "L’énoncé indique que « 20 % de l’ensemble des clients ont pris une assurance ».",
          "On choisit un client au hasard parmi tous les clients : la probabilité de A est donc cette proportion, P(A) = 20 % = 0,2.",
        ],
        conclusion: "P(A) = 0,2.",
        commonError: "Confondre P(A) = 0,2 avec P_T(A) = 0,25, qui ne concerne que les clients ayant loué une bicyclette traditionnelle.",
      },
      {
        id: "e1q3",
        label: "Question 3",
        statement:
          "Montrer que la probabilité que le client ait loué une bicyclette traditionnelle et qu’il ait pris une assurance est égale à 0,15.",
        answer: "P(T ∩ A) = 0,15",
        steps: [
          "On cherche P(T ∩ A). Sur l’arbre, on multiplie les probabilités le long du chemin T puis A.",
          "P(T ∩ A) = P(T) × P_T(A) = 0,6 × 0,25.",
          "Comme 0,25 = 1/4, on calcule le quart de 0,6. On obtient 0,6 × 0,25 = 0,6 / 4 = 0,15.",
        ],
        conclusion: "La probabilité que le client ait loué une bicyclette traditionnelle et pris une assurance est P(T ∩ A) = 0,15.",
        commonError: "Écrire P(T ∩ A) = P(T) + P_T(A), ou oublier de citer la formule P(T ∩ A) = P(T) × P_T(A).",
      },
      {
        id: "e1q4",
        label: "Question 4",
        statement: "En déduire que la probabilité P(T̄ ∩ A) est égale à 0,05.",
        answer: "P(T̄ ∩ A) = 0,05",
        steps: [
          "Les événements T et T̄ forment une partition de l’ensemble des clients : A est la réunion des événements disjoints T ∩ A et T̄ ∩ A.",
          "D’après la formule des probabilités totales, P(A) = P(T ∩ A) + P(T̄ ∩ A).",
          "On remplace par les valeurs des questions 2 et 3 : 0,2 = 0,15 + P(T̄ ∩ A).",
          "Donc P(T̄ ∩ A) = 0,2 − 0,15 = 0,05.",
        ],
        conclusion: "P(T̄ ∩ A) = 0,05.",
        commonError:
          "Soustraire 0,15 à P(T̄) = 0,4 au lieu de le soustraire à P(A) = 0,2.",
      },
      {
        id: "e1q5",
        label: "Question 5",
        statement:
          "Déterminer la probabilité que le client ait pris une assurance sachant qu’il a loué une bicyclette électrique. On donnera le résultat sous la forme d’une fraction irréductible.",
        answer: "P_T̄(A) = 1/8",
        steps: [
          "Louer une bicyclette électrique, c’est l’événement T̄. On cherche donc P_T̄(A).",
          "Par définition, P_T̄(A) = P(T̄ ∩ A) / P(T̄).",
          "On a P(T̄ ∩ A) = 0,05 (question 4) et P(T̄) = 0,4 (question 1).",
          "P_T̄(A) = 0,05 / 0,4 = 5 / 40.",
          "On simplifie par 5 : 5 / 40 = 1 / 8. Cette fraction est irréductible car 1 n’a aucun diviseur commun avec 8 autre que 1.",
        ],
        conclusion:
          "Sachant que le client a loué une bicyclette électrique, la probabilité qu’il ait pris une assurance est 1/8 (soit 0,125).",
        commonError:
          "Donner 0,05, qui est la probabilité de T̄ ∩ A et non une probabilité conditionnelle ; ou diviser par P(A) au lieu de P(T̄).",
      },
    ],
  },
  {
    id: "exercice-2",
    title: "Exercice 2 : trois affirmations vrai ou faux",
    points: "5 points · second degré, suites, exponentielle",
    context: [
      "Pour chacune des affirmations suivantes, indiquer si elle est vraie ou fausse, en justifiant la réponse. Une réponse non justifiée n’est pas prise en compte. Les trois questions sont indépendantes.",
    ],
    questions: [
      {
        id: "e2q1",
        label: "Question 1",
        statement:
          "On considère un réel u et, sur ℝ, l’équation (E) : x² + x − u² = 0. Affirmation : quelle que soit la valeur du réel u, l’équation (E) possède deux solutions réelles distinctes.",
        answer: "Affirmation vraie",
        steps: [
          "(E) est une équation du second degré d’inconnue x, avec a = 1, b = 1 et c = −u².",
          "Le discriminant est Δ = b² − 4ac = 1² − 4 × 1 × (−u²) = 1 + 4u².",
          "Pour tout réel u, u² ≥ 0, donc 4u² ≥ 0 et Δ = 1 + 4u² ≥ 1 > 0.",
          "Un discriminant strictement positif signifie que l’équation a deux solutions réelles distinctes : x₁ = (−1 − √(1 + 4u²)) / 2 et x₂ = (−1 + √(1 + 4u²)) / 2.",
          "Ce raisonnement est valable pour tout réel u : on n’a pas testé seulement quelques valeurs.",
        ],
        conclusion:
          "Pour tout réel u, Δ = 1 + 4u² > 0 : l’équation (E) possède deux solutions réelles distinctes. L’affirmation est vraie.",
        commonError:
          "Tester une seule valeur de u (par exemple u = 0) : un exemple ne prouve pas une affirmation « quelle que soit la valeur ». Ou écrire Δ = 1 − 4u², en oubliant que −4 × (−u²) = +4u².",
      },
      {
        id: "e2q2",
        label: "Question 2",
        statement:
          "On considère la suite (uₙ) définie pour tout entier naturel n par uₙ = 2⁻ⁿ. Affirmation : la suite (uₙ) est une suite géométrique de raison 1/2.",
        answer: "Affirmation vraie",
        steps: [
          "Pour tout entier naturel n, uₙ₊₁ = 2^(−(n + 1)) = 2^(−n − 1) = 2^(−n) × 2^(−1).",
          "Comme 2^(−n) = uₙ et 2^(−1) = 1/2, on obtient uₙ₊₁ = (1/2) × uₙ.",
          "Cette égalité est vraie pour tout n : la suite (uₙ) est géométrique de raison q = 1/2.",
          "Son premier terme est u₀ = 2⁰ = 1. On peut aussi écrire uₙ = (1/2)ⁿ, ce qui confirme la raison 1/2.",
        ],
        conclusion:
          "Pour tout entier naturel n, uₙ₊₁ = (1/2) uₙ : la suite (uₙ) est géométrique de raison 1/2. L’affirmation est vraie.",
        commonError:
          "Lire l’exposant −n comme une raison négative, ou calculer seulement u₁/u₀ : il faut montrer que le rapport est constant pour tout n.",
      },
      {
        id: "e2q3",
        label: "Question 3",
        statement:
          "On considère la fonction f définie sur ℝ par f(x) = eˣ − 1. On note 𝒞 sa courbe représentative, T la tangente à 𝒞 au point d’abscisse 0 et A le point de coordonnées (3 ; 3). Affirmation : le point A appartient à la tangente T.",
        answer: "Affirmation vraie",
        steps: [
          "L’équation de la tangente à 𝒞 au point d’abscisse 0 est y = f(0) + f′(0)(x − 0).",
          "f(0) = e⁰ − 1 = 1 − 1 = 0.",
          "f est dérivable sur ℝ et f′(x) = eˣ (la dérivée de eˣ est eˣ et celle de la constante −1 est 0), donc f′(0) = e⁰ = 1.",
          "L’équation de T est donc y = 0 + 1 × (x − 0), soit y = x.",
          "Pour le point A(3 ; 3) : l’ordonnée 3 est égale à l’abscisse 3, donc les coordonnées de A vérifient y = x.",
        ],
        conclusion: "A(3 ; 3) vérifie l’équation y = x de la tangente T : A appartient à T. L’affirmation est vraie.",
        commonError:
          "Tester A sur la courbe 𝒞 (f(3) = e³ − 1, qui n’est pas égal à 3 puisque e³ > 8) au lieu de le tester sur la tangente.",
      },
    ],
  },
  {
    id: "exercice-3",
    title: "Exercice 3 : produit scalaire et angle",
    points: "4 points · géométrie repérée",
    context: [
      "Dans le plan muni d’un repère orthonormal, on considère les points P(4 ; 0) et K(1 ; 0). On considère un réel x et on note M le point de coordonnées (x ; 3).",
    ],
    figure:
      "un repère orthonormal avec les points K(1 ; 0) et P(4 ; 0) sur l’axe des abscisses et le point M, d’ordonnée 3, placé au-dessus de l’axe (abscisse x non précisée sur la figure).",
    questions: [
      {
        id: "e3q1",
        label: "Question 1",
        statement: "Donner les coordonnées du vecteur KP ainsi que sa norme.",
        answer: "KP (3 ; 0) et ‖KP‖ = 3",
        steps: [
          "Les coordonnées d’un vecteur AB sont (x_B − x_A ; y_B − y_A) : on retranche les coordonnées de l’origine K à celles de l’extrémité P.",
          "KP (4 − 1 ; 0 − 0) = (3 ; 0).",
          "Dans un repère orthonormal, ‖KP‖ = √(3² + 0²) = √9 = 3.",
        ],
        conclusion: "Le vecteur KP a pour coordonnées (3 ; 0) et sa norme est ‖KP‖ = 3.",
        commonError: "Soustraire dans l’ordre inverse (coordonnées de K moins coordonnées de P) et trouver (−3 ; 0).",
      },
      {
        id: "e3q2",
        label: "Question 2",
        statement: "Exprimer en fonction de x les coordonnées du vecteur KM ainsi que sa norme.",
        answer: "KM (x − 1 ; 3) et ‖KM‖ = √((x − 1)² + 9)",
        steps: [
          "KM (x − 1 ; 3 − 0) = (x − 1 ; 3).",
          "Dans un repère orthonormal, ‖KM‖ = √((x − 1)² + 3²) = √((x − 1)² + 9).",
        ],
        conclusion: "KM a pour coordonnées (x − 1 ; 3) et ‖KM‖ = √((x − 1)² + 9).",
        commonError: "Écrire √((x − 1)² + 3) : la seconde coordonnée, 3, doit être élevée au carré avant de sommer.",
      },
      {
        id: "e3q3",
        label: "Question 3",
        statement: "Montrer que le produit scalaire KP · KM est égal à 3x − 3.",
        answer: "KP · KM = 3x − 3",
        steps: [
          "Dans un repère orthonormal, le produit scalaire de deux vecteurs de coordonnées (a ; b) et (c ; d) est ac + bd.",
          "Avec KP (3 ; 0) et KM (x − 1 ; 3) : KP · KM = 3 × (x − 1) + 0 × 3.",
          "KP · KM = 3x − 3 + 0 = 3x − 3.",
        ],
        conclusion: "KP · KM = 3x − 3.",
        commonError: "Multiplier les deux normes : ce produit ne donne le produit scalaire qu’avec le facteur cos de l’angle.",
      },
      {
        id: "e3q4",
        label: "Question 4",
        statement:
          "Montrer que si l’angle PKM est égal à π/3, alors le réel x est solution de l’équation (E) : √((x − 1)² + 9) = 2x − 2.",
        answer: "3x − 3 = (3/2) √((x − 1)² + 9), donc √((x − 1)² + 9) = 2x − 2",
        steps: [
          "Les vecteurs KP et KM ont pour origine commune K : le produit scalaire s’écrit KP · KM = ‖KP‖ × ‖KM‖ × cos(PKM).",
          "Si l’angle PKM vaut π/3, alors cos(PKM) = cos(π/3) = 1/2.",
          "On obtient KP · KM = 3 × √((x − 1)² + 9) × 1/2 = (3/2) √((x − 1)² + 9).",
          "D’après la question 3, KP · KM = 3x − 3, donc 3x − 3 = (3/2) √((x − 1)² + 9).",
          "On multiplie chaque membre par 2/3 : (2/3)(3x − 3) = 2x − 2 et (2/3) × (3/2) √((x − 1)² + 9) = √((x − 1)² + 9).",
          "Ainsi √((x − 1)² + 9) = 2x − 2.",
        ],
        conclusion: "Si l’angle PKM est égal à π/3, alors x est solution de (E) : √((x − 1)² + 9) = 2x − 2.",
        commonError:
          "Inverser le sens du vecteur KM en prenant MK change le signe du produit scalaire. Les vecteurs KP et KM partent tous deux de K et forment l’angle PKM.",
      },
      {
        id: "e3q5",
        label: "Question 5",
        statement: "Vérifier que le réel 1 + √3 est solution de l’équation (E).",
        answer: "Les deux membres de (E) valent 2√3 pour x = 1 + √3",
        steps: [
          "On remplace x par 1 + √3 dans chaque membre de (E).",
          "Membre de gauche : x − 1 = √3, donc (x − 1)² = (√3)² = 3 et (x − 1)² + 9 = 12. Ainsi √((x − 1)² + 9) = √12 = √(4 × 3) = 2√3.",
          "Membre de droite : 2x − 2 = 2(1 + √3) − 2 = 2 + 2√3 − 2 = 2√3.",
          "Les deux membres sont égaux (à 2√3) et le membre de droite est positif, ce qui est cohérent avec une racine carrée au membre de gauche.",
        ],
        conclusion: "Pour x = 1 + √3, les deux membres de (E) valent 2√3 : 1 + √3 est solution de (E).",
        commonError: "Écrire √12 = 6 ou √12 = 4√3 : il faut factoriser 12 = 4 × 3, d’où √12 = 2√3.",
      },
    ],
  },
];
