import type { AnnaleExercise } from "@/components/marketing/AnnaleSubject";

/**
 * Sujet 26-MATSPEGEG11 — baccalauréat général, session 2026, épreuve anticipée de mathématiques,
 * candidats avec enseignement de spécialité mathématiques, centres étrangers.
 * Énoncé lu dans le PDF officiel (voir docs/revenus/annales-premiere-2026/sources/SOURCES.md).
 * Chaque résultat est recalculé par docs/revenus/annales-premiere-2026/verif/verif_centres_etrangers.py.
 */
export const centresEtrangers2026Pdf =
  "https://www.education.gouv.fr/sites/default/files/document/baccalaur-at-g-n-ral-2026-math-matiques---preuve-anticip-e-pour-les-candidats-avec-enseignements-de-sp-cialit-math-matiques--517088.pdf";

export const centresEtrangers2026Exercises: readonly AnnaleExercise[] = [
  {
    id: "partie-1",
    title: "Première partie : automatismes, QCM (6 points)",
    points: "6 points · 8 questions",
    context: [
      "Consigne officielle : aucune justification n’est demandée et une seule réponse est possible par question. Une réponse fausse ou l’absence de réponse n’enlève aucun point.",
    ],
    questions: [
      {
        id: "q1",
        label: "Question 1",
        statement: "Soient A et B deux événements. On donne l’arbre de probabilités de la figure. On peut alors affirmer que P(Ā ∩ B) est égale à :",
        figure:
          "un arbre pondéré. Premier niveau : A avec 0,4 et Ā avec 0,6. Depuis A : B avec 0,2 et B̄ avec 0,8. Depuis Ā : B avec 0,7 et B̄ avec 0,3.",
        choices: ["a. 1,3", "b. 0,42", "c. 0,7", "d. 0,18"],
        answer: "b. 0,42",
        steps: [
          "Ā ∩ B correspond au chemin de l’arbre qui passe par Ā puis par B.",
          "On multiplie les probabilités le long de ce chemin : P(Ā ∩ B) = P(Ā) × P_Ā(B) = 0,6 × 0,7.",
          "0,6 × 0,7 = 0,42.",
        ],
        conclusion: "P(Ā ∩ B) = 0,42 : réponse b.",
        commonError:
          "Retenir 0,7, qui est la probabilité conditionnelle P_Ā(B) et non celle de l’intersection ; ou 0,18 = 0,6 × 0,3, qui est P(Ā ∩ B̄). Une probabilité ne peut pas valoir 1,3 : elle est toujours comprise entre 0 et 1.",
      },
      {
        id: "q2",
        label: "Question 2",
        statement:
          "Dans un lycée, 150 élèves de première générale suivent la spécialité Mathématiques, ce qui représente 3/5 de l’ensemble des élèves de première générale. Le nombre d’élèves en première générale dans ce lycée est :",
        choices: ["a. 90", "b. 200", "c. 250", "d. 300"],
        answer: "c. 250",
        steps: [
          "Soit N le nombre d’élèves de première générale. Les 150 élèves de spécialité représentent 3/5 de N : (3/5) × N = 150.",
          "On en déduit N = 150 ÷ (3/5) = 150 × 5/3 = 750/3 = 250.",
          "Contrôle : 1/5 de 250 vaut 50, donc 3/5 de 250 valent 150.",
        ],
        conclusion: "Le lycée compte 250 élèves de première générale : réponse c.",
        commonError: "Calculer 3/5 de 150 (on trouve 90) au lieu de chercher le total dont 150 représente les 3/5.",
      },
      {
        id: "q3",
        label: "Question 3",
        statement: "On considère les nombres A = 1/3 et B = 5/6. Le nombre A/B + 1 est égal à :",
        choices: ["a. 7/5", "b. 3/5", "c. 23/18", "d. 7/3"],
        answer: "a. 7/5",
        steps: [
          "Diviser par une fraction revient à multiplier par son inverse : A/B = (1/3) ÷ (5/6) = (1/3) × (6/5).",
          "(1/3) × (6/5) = 6/15 = 2/5 (on simplifie par 3).",
          "Puis A/B + 1 = 2/5 + 1 = 2/5 + 5/5 = 7/5.",
        ],
        conclusion: "A/B + 1 = 7/5 : réponse a.",
        commonError:
          "Multiplier par B au lieu de multiplier par son inverse : on trouve (1/3) × (5/6) = 5/18, puis 5/18 + 1 = 23/18 (réponse c, fausse).",
      },
      {
        id: "q4",
        label: "Question 4",
        statement:
          "Dans un repère orthonormé (O ; i⃗, j⃗), la droite d d’équation réduite y = (1/3)x + 1 est représentée par :",
        figure:
          "quatre représentations a, b, c, d, chacune dans son propre repère (O ; i⃗, j⃗) avec les vecteurs i⃗ et j⃗ dessinés. Sur a, la droite est croissante et coupe l’axe des ordonnées bien au-dessus de j⃗ (à 3 unités environ), avec une pente proche de 1. Sur b et d, la droite coupe l’axe des ordonnées à l’extrémité de j⃗ et monte très vite. Sur c, elle coupe l’axe des ordonnées à l’extrémité de j⃗ et monte lentement.",
        choices: ["a. figure a", "b. figure b", "c. figure c", "d. figure d"],
        answer: "c. figure c",
        steps: [
          "L’équation y = (1/3)x + 1 a pour ordonnée à l’origine 1 : la droite passe par le point (0 ; 1), c’est-à-dire l’extrémité du vecteur j⃗ sur l’axe des ordonnées.",
          "Son coefficient directeur est 1/3 : quand on avance de 3 unités vers la droite, on monte de 1 unité. La droite est donc croissante, mais lentement. Elle passe par (0 ; 1) et (3 ; 2).",
          "Sur la figure a, la droite coupe l’axe des ordonnées bien plus haut que j⃗ : ce n’est pas (0 ; 1). Sur les figures b et d, la droite monte de plusieurs unités quand on avance d’une unité : la pente est nettement plus grande que 1/3.",
          "Seule la figure c réunit les deux conditions : ordonnée à l’origine 1 et pente faible.",
        ],
        conclusion: "La droite d est représentée par la figure c : réponse c.",
        commonError:
          "Ne regarder que le point d’intersection avec l’axe des ordonnées : plusieurs figures passent par (0 ; 1), il faut aussi vérifier la pente.",
      },
      {
        id: "q5",
        label: "Question 5",
        statement: "La forme développée de (x³ − 1)² est :",
        choices: ["a. x⁶ − 1", "b. x⁶ − 2x³ + 1", "c. x⁵ − 2x³ + 1", "d. x⁶ + 2x³ − 1"],
        answer: "b. x⁶ − 2x³ + 1",
        steps: [
          "On utilise l’identité remarquable (a − b)² = a² − 2ab + b² avec a = x³ et b = 1.",
          "a² = (x³)² = x^(3×2) = x⁶.",
          "2ab = 2 × x³ × 1 = 2x³, donc le terme du milieu est −2x³.",
          "b² = 1² = 1.",
          "Donc (x³ − 1)² = x⁶ − 2x³ + 1.",
        ],
        conclusion: "(x³ − 1)² = x⁶ − 2x³ + 1 : réponse b.",
        commonError:
          "Oublier le double produit (réponse a), ou écrire (x³)² = x⁵ en additionnant les exposants au lieu de les multiplier (réponse c).",
      },
      {
        id: "q6",
        label: "Question 6",
        statement: "L’évolution globale correspondant à une hausse de 20 % puis une baisse de 50 % est une baisse de :",
        choices: ["a. 10 %", "b. 30 %", "c. 40 %", "d. 60 %"],
        answer: "c. 40 %",
        steps: [
          "Une hausse de 20 % correspond au coefficient multiplicateur 1 + 20/100 = 1,2.",
          "Une baisse de 50 % correspond au coefficient 1 − 50/100 = 0,5.",
          "Le coefficient global est le produit : 1,2 × 0,5 = 0,6.",
          "Multiplier par 0,6, c’est diminuer de 1 − 0,6 = 0,4, soit 40 %.",
          "Contrôle avec une valeur de départ de 100 : après la hausse, 120 ; après la baisse de moitié, 60. On est passé de 100 à 60 : baisse de 40 %.",
        ],
        conclusion: "L’évolution globale est une baisse de 40 % : réponse c.",
        commonError: "Additionner les pourcentages (+20 − 50 = −30) : les taux d’évolution successifs ne s’additionnent pas, on multiplie les coefficients.",
      },
      {
        id: "q7",
        label: "Question 7",
        statement:
          "Ce tableau donne les résultats partiels d’un sondage dans une classe de première comptant 25 élèves. On interroge un élève de cette classe au hasard. La probabilité que ce soit un élève qui suive la spécialité Mathématiques sachant qu’il est âgé de plus de 16 ans est :",
        figure:
          "un tableau à deux lignes et deux colonnes. Colonne « 16 ans ou moins » : 8 élèves suivent la spécialité Mathématiques, 7 ne la suivent pas. Colonne « Plus de 16 ans » : la case de la spécialité Mathématiques est vide, 4 élèves ne suivent pas la spécialité.",
        choices: ["a. 3/7", "b. 6/25", "c. 6", "d. 3/5"],
        answer: "d. 3/5",
        steps: [
          "La classe compte 25 élèves. On complète la case vide : 25 − 8 − 7 − 4 = 6 élèves de plus de 16 ans suivent la spécialité Mathématiques.",
          "Il y a donc 6 + 4 = 10 élèves de plus de 16 ans.",
          "On cherche la probabilité de « suivre la spécialité » sachant « plus de 16 ans » : on se restreint aux 10 élèves de plus de 16 ans, dont 6 suivent la spécialité.",
          "La probabilité cherchée est donc 6/10 = 3/5.",
        ],
        conclusion: "La probabilité cherchée est 3/5 : réponse d.",
        commonError:
          "Donner 6/25, qui est la probabilité de « suivre la spécialité et avoir plus de 16 ans » : pour une probabilité conditionnelle, on divise par l’effectif de la condition (10 élèves), pas par l’effectif total (25).",
      },
      {
        id: "q8",
        label: "Question 8",
        statement:
          "Soient x et y deux réels strictement positifs tels que x = 5/(2 + y). On peut affirmer que :",
        choices: ["a. y = 10/(2x − 5)", "b. y = 5/(2 + x)", "c. y = 5 − 2x", "d. y = 5/x − 2"],
        answer: "d. y = 5/x − 2",
        steps: [
          "On part de x = 5/(2 + y). Comme y > 0, le dénominateur 2 + y est strictement positif, donc on peut raisonner sans risque de division par zéro.",
          "On multiplie les deux membres par 2 + y : x(2 + y) = 5.",
          "Comme x > 0, on divise par x : 2 + y = 5/x.",
          "On isole y en soustrayant 2 : y = 5/x − 2.",
          "Contrôle avec y = 3 : x = 5/5 = 1, puis 5/x − 2 = 5 − 2 = 3.",
        ],
        conclusion: "y = 5/x − 2 : réponse d.",
        commonError:
          "Faire passer 2 + y de l’autre côté en « renversant » sans méthode (par exemple y = 5/(2 + x)) ; on teste toujours le résultat sur une valeur simple.",
      },
    ],
  },
  {
    id: "exercice-1",
    title: "Exercice 1 : les mûriers platanes",
    points: "5 points · suites, algorithmique",
    context: [
      "Un maire souhaite végétaliser sa ville. Pour cela, il décide de planter des mûriers platanes dans les différents parcs. Ces arbres sont réputés pour leurs qualités d’ombrage et de résistance à la sécheresse.",
      "Partie A. Au moment de la plantation, un mûrier platane mesure 1 mètre. On suppose que chaque année la hauteur de l’arbre augmente de 40 cm. Pour tout entier naturel n, on note uₙ la hauteur de l’arbre, en mètres, n années après sa plantation. Ainsi u₀ = 1.",
    ],
    questions: [
      {
        id: "e1a1a",
        label: "Partie A · 1) a.",
        statement: "Calculer u₁.",
        answer: "u₁ = 1,4",
        steps: [
          "Chaque année, la hauteur augmente de 40 cm, soit 0,4 m : on convertit pour travailler en mètres.",
          "u₁ = u₀ + 0,4 = 1 + 0,4 = 1,4.",
        ],
        conclusion: "u₁ = 1,4 : un an après la plantation, l’arbre mesure 1,4 m.",
        commonError: "Ajouter 40 à 1 sans convertir : les hauteurs sont en mètres, 40 cm = 0,4 m.",
      },
      {
        id: "e1a1b",
        label: "Partie A · 1) b.",
        statement: "Quelle sera la hauteur de l’arbre deux années après sa plantation ?",
        answer: "u₂ = 1,8 m",
        steps: ["Deux ans après la plantation, la hauteur est u₂ = u₁ + 0,4 = 1,4 + 0,4 = 1,8."],
        conclusion: "Deux ans après sa plantation, l’arbre mesurera 1,8 m.",
        commonError: "Calculer 1 + 2 × 40 = 81 : il faut convertir 40 cm en 0,4 m avant d’ajouter.",
      },
      {
        id: "e1a2",
        label: "Partie A · 2)",
        statement: "Quelle est la nature de la suite (uₙ) ? Justifier.",
        answer: "(uₙ) est arithmétique de raison 0,4",
        steps: [
          "Chaque année, la hauteur augmente de 0,4 m : pour tout entier naturel n, uₙ₊₁ = uₙ + 0,4.",
          "On passe d’un terme au suivant en ajoutant toujours le même nombre 0,4.",
        ],
        conclusion: "La suite (uₙ) est arithmétique de raison r = 0,4 et de premier terme u₀ = 1.",
        commonError: "Parler de suite géométrique : on ajoute une même quantité (0,4 m), on ne multiplie pas par un même coefficient.",
      },
      {
        id: "e1a3",
        label: "Partie A · 3)",
        statement: "Pour tout entier naturel n, exprimer uₙ en fonction de n.",
        answer: "uₙ = 1 + 0,4n",
        steps: [
          "Pour une suite arithmétique de premier terme u₀ et de raison r, on a uₙ = u₀ + n × r.",
          "Ici u₀ = 1 et r = 0,4, donc uₙ = 1 + 0,4n.",
          "Contrôle : u₁ = 1 + 0,4 = 1,4 et u₂ = 1 + 0,8 = 1,8, comme aux questions précédentes.",
        ],
        conclusion: "Pour tout entier naturel n, uₙ = 1 + 0,4n.",
        commonError: "Écrire uₙ = 0,4 + n ou uₙ = 1 × 0,4n en confondant le terme initial, la raison et la forme d’une suite arithmétique.",
      },
      {
        id: "e1a4",
        label: "Partie A · 4)",
        statement: "Au bout de combien d’années le mûrier atteindra-t-il 9 mètres de haut ?",
        answer: "20 ans",
        steps: [
          "On cherche l’entier n tel que uₙ = 9, soit 1 + 0,4n = 9.",
          "On soustrait 1 aux deux membres : 0,4n = 8.",
          "On divise par 0,4 : n = 8 / 0,4 = 20.",
          "Contrôle : u₂₀ = 1 + 0,4 × 20 = 9.",
        ],
        conclusion: "Le mûrier atteindra 9 mètres 20 ans après sa plantation.",
        commonError: "Écrire 0,4n = 9 en oubliant de retrancher la hauteur initiale 1.",
      },
      {
        id: "e1b-intro",
        label: "Partie B · 1)",
        statement:
          "Au moment de la plantation, l’arbre possède un tronc et deux branches. Un an après la plantation, on observe 4 nouvelles branches ; deux ans après, 8 nouvelles branches. Chaque année, le nombre de nouvelles branches double. Pour tout entier naturel n, on note vₙ le nombre de nouvelles branches n années après la plantation ; à la plantation l’arbre possède 2 branches, ainsi v₀ = 2. Quelle est la nature de la suite (vₙ) ? Justifier.",
        figure: "un schéma d’arbre à l’année 0 (un tronc et 2 branches), à l’année 1 (4 nouvelles branches) et à l’année 2 (8 nouvelles branches), le nombre de nouvelles branches doublant chaque année.",
        answer: "(vₙ) est géométrique de raison 2",
        steps: [
          "v₀ = 2, v₁ = 4, v₂ = 8 : chaque année, le nombre de nouvelles branches double.",
          "Pour tout entier naturel n, vₙ₊₁ = 2 × vₙ : on passe d’un terme au suivant en multipliant toujours par le même nombre 2.",
        ],
        conclusion: "La suite (vₙ) est géométrique de raison q = 2 et de premier terme v₀ = 2 (donc vₙ = 2 × 2ⁿ).",
        commonError: "Conclure qu’elle est arithmétique parce que 4 − 2 = 2 : mais 8 − 4 = 4, la différence n’est pas constante.",
      },
      {
        id: "e1b2a",
        label: "Partie B · 2) a.",
        statement:
          "Un an après la plantation, l’arbre a produit 4 nouvelles branches ; il possède alors un nombre total de branches égal à 6. Montrer que, trois ans après sa plantation, l’arbre possède un nombre total de branches égal à 30.",
        answer: "2 + 4 + 8 + 16 = 30",
        steps: [
          "Le nombre total de branches n années après la plantation est la somme du nombre initial de branches (v₀ = 2) et de toutes les nouvelles branches apparues depuis : v₀ + v₁ + … + vₙ (pour n = 1 : 2 + 4 = 6, comme dans l’énoncé).",
          "On calcule les termes manquants : v₂ = 8 et v₃ = 2 × v₂ = 16.",
          "Trois ans après : total = v₀ + v₁ + v₂ + v₃ = 2 + 4 + 8 + 16 = 30.",
        ],
        conclusion: "Trois ans après la plantation, l’arbre possède 2 + 4 + 8 + 16 = 30 branches.",
        commonError: "Oublier les 2 branches initiales, ou s’arrêter à v₂ (total 14) : trois ans après la plantation correspond à v₃.",
      },
      {
        id: "e1b2b",
        label: "Partie B · 2) b.",
        statement:
          "On donne le programme Python suivant : v = 2 ; total = 2 ; for i in range(10) : v = 2 * v, total = total + v ; print(total). Rappel : for i in range(n) permet de répéter n fois un ensemble d’instructions. La valeur affichée par ce programme est 4 094. Dans le contexte de l’exercice, que représente la valeur 4 094 affichée par ce programme ?",
        figure:
          "le programme Python : v = 2 ; total = 2 ; for i in range(10): (corps de la boucle indenté) v = 2 * v puis total = total + v ; enfin print(total).",
        answer: "Le nombre total de branches 10 ans après la plantation",
        steps: [
          "Avant la boucle : v = 2 représente v₀ et total = 2 représente le nombre de branches à la plantation.",
          "À chaque passage dans la boucle, v est multiplié par 2 : v prend la valeur v₁, puis v₂, etc. ; puis on ajoute cette valeur à total.",
          "La boucle est répétée 10 fois : à la fin, v = v₁₀ et total = v₀ + v₁ + … + v₁₀.",
          "total est donc le nombre total de branches 10 ans après la plantation. Vérification : 2 + 4 + 8 + … + 2 048 = 2 × (2¹¹ − 1) = 4 094.",
        ],
        conclusion: "La valeur 4 094 est le nombre total de branches de l’arbre dix ans après sa plantation.",
        commonError: "Répondre « le nombre de nouvelles branches la dixième année » : cette valeur serait v₁₀ = 2 048, alors que total additionne toutes les années depuis le début.",
      },
    ],
  },
  {
    id: "exercice-2",
    title: "Exercice 2 : produit scalaire et angle",
    points: "3 points · géométrie repérée",
    context: [
      "On se place dans le plan muni d’un repère orthonormé. On considère les points A(−1 ; 5), B(3 ; 5) et C(4 ; 0). L’énoncé fournit une aide aux calculs : 1/√2 = √2/2 et 5/√50 = √2/2.",
    ],
    questions: [
      {
        id: "e2q1a",
        label: "1) a.",
        statement: "Calculer les coordonnées des vecteurs AB et AC.",
        answer: "AB (4 ; 0) et AC (5 ; −5)",
        steps: [
          "Les coordonnées de AB sont (x_B − x_A ; y_B − y_A) = (3 − (−1) ; 5 − 5) = (4 ; 0).",
          "Celles de AC sont (x_C − x_A ; y_C − y_A) = (4 − (−1) ; 0 − 5) = (5 ; −5).",
        ],
        conclusion: "AB a pour coordonnées (4 ; 0) et AC a pour coordonnées (5 ; −5).",
        commonError: "Faire 3 − 1 = 2 au lieu de 3 − (−1) = 4 : attention au signe de l’abscisse de A.",
      },
      {
        id: "e2q1b",
        label: "1) b.",
        statement: "En déduire la valeur du produit scalaire AB · AC.",
        answer: "AB · AC = 20",
        steps: [
          "Dans un repère orthonormé, le produit scalaire de deux vecteurs (a ; b) et (c ; d) est ac + bd.",
          "AB · AC = 4 × 5 + 0 × (−5) = 20 + 0 = 20.",
        ],
        conclusion: "AB · AC = 20.",
        commonError: "Oublier le signe de −5 dans le produit : ici il est sans effet car la seconde coordonnée de AB est nulle.",
      },
      {
        id: "e2q2a",
        label: "2) a.",
        statement: "Montrer que AC = 5√2.",
        answer: "AC = √50 = 5√2",
        steps: [
          "Dans un repère orthonormé, AC = √(5² + (−5)²) = √(25 + 25) = √50.",
          "On factorise : √50 = √(25 × 2) = √25 × √2 = 5√2.",
        ],
        conclusion: "AC = 5√2.",
        commonError: "Écrire √50 = 25√2 ou oublier de mettre au carré la coordonnée −5.",
      },
      {
        id: "e2q2b",
        label: "2) b.",
        statement:
          "On admet que AB = 4. Écrire l’expression permettant de calculer le produit scalaire AB · AC en fonction de l’angle BAC.",
        answer: "AB · AC = AB × AC × cos(BAC) = 20√2 cos(BAC)",
        steps: [
          "Pour deux vecteurs de même origine A, AB · AC = AB × AC × cos(BAC).",
          "Avec AB = 4 et AC = 5√2 : AB · AC = 4 × 5√2 × cos(BAC) = 20√2 × cos(BAC).",
        ],
        conclusion: "AB · AC = 20√2 cos(BAC).",
        commonError: "Oublier le facteur cos(BAC) et écrire seulement le produit des longueurs.",
      },
      {
        id: "e2q2c",
        label: "2) c.",
        statement: "En déduire une mesure, en radian, de l’angle BAC.",
        answer: "BAC = π/4",
        steps: [
          "D’après les questions 1) b. et 2) b., 20√2 × cos(BAC) = 20.",
          "Donc cos(BAC) = 20 / (20√2) = 1/√2.",
          "L’aide aux calculs donne 1/√2 = √2/2, donc cos(BAC) = √2/2.",
          "On reconnaît une valeur remarquable : cos(π/4) = √2/2.",
          "L’angle géométrique BAC est compris entre 0 et π, intervalle sur lequel le cosinus prend chaque valeur une seule fois : BAC = π/4.",
        ],
        conclusion: "Une mesure de l’angle BAC est π/4 radians (soit 45°).",
        commonError: "Se tromper entre valeurs remarquables : cos(π/3) = 1/2 et cos(π/6) = √3/2 ; ici √2/2 correspond à π/4.",
      },
    ],
  },
  {
    id: "exercice-3",
    title: "Exercice 3 : étude d’une fonction et tangente",
    points: "6 points · dérivation",
    context: [
      "Soit f une fonction définie sur ]0 ; +∞[. On a tracé dans un repère la courbe représentative C_f de la fonction f et la droite T_A tangente à C_f au point A de coordonnées (1 ; 20). La droite T_A passe par le point B de coordonnées (3 ; 10).",
    ],
    figure:
      "un repère où l’axe des abscisses est gradué de 0 à 7 et l’axe des ordonnées de 0 à 50 par pas de 10. La courbe C_f descend très vite depuis le haut à gauche, passe par A(1 ; 20), atteint un minimum d’ordonnée voisine de 19 vers l’abscisse 1,5, puis remonte lentement. La droite T_A est décroissante, passe par A(1 ; 20) et B(3 ; 10) et coupe l’axe des abscisses en 5.",
    questions: [
      {
        id: "e3q1a",
        label: "1) a.",
        statement: "Donner f(1).",
        answer: "f(1) = 20",
        steps: ["Le point A(1 ; 20) appartient à la courbe C_f, donc f(1) est l’ordonnée de A : f(1) = 20."],
        conclusion: "f(1) = 20.",
        commonError: "Lire l’abscisse à la place de l’ordonnée.",
      },
      {
        id: "e3q1b",
        label: "1) b.",
        statement: "Déterminer la valeur de f′(1).",
        answer: "f′(1) = −5",
        steps: [
          "f′(1) est le coefficient directeur de la tangente T_A à C_f au point d’abscisse 1.",
          "T_A passe par A(1 ; 20) et B(3 ; 10) : son coefficient directeur est (y_B − y_A) / (x_B − x_A) = (10 − 20) / (3 − 1) = −10/2 = −5.",
        ],
        conclusion: "f′(1) = −5.",
        commonError: "Calculer (x_B − x_A) / (y_B − y_A) : le coefficient directeur est la variation des ordonnées divisée par la variation des abscisses.",
      },
      {
        id: "e3q1c",
        label: "1) c.",
        statement: "Justifier que l’équation réduite de la tangente T_A à C_f au point A est y = −5x + 25.",
        answer: "y = −5(x − 1) + 20 = −5x + 25",
        steps: [
          "L’équation de la tangente en a = 1 est y = f′(1)(x − 1) + f(1).",
          "Avec f(1) = 20 et f′(1) = −5 : y = −5(x − 1) + 20.",
          "On développe : y = −5x + 5 + 20 = −5x + 25.",
          "Contrôle : pour x = 3, y = −15 + 25 = 10, et la droite passe bien par B(3 ; 10).",
        ],
        conclusion: "La tangente T_A a pour équation réduite y = −5x + 25.",
        commonError: "Écrire y = −5(x − 1) sans ajouter f(1) = 20, ou oublier de développer −5 × (−1) = +5.",
      },
      {
        id: "e3q2a",
        label: "2) a.",
        statement:
          "Pour la suite, la fonction f est définie sur ]0 ; +∞[ par f(x) = (4x² + 7x + 9)/x ; on admet que f est dérivable sur cet intervalle. Démontrer que pour tout x ∈ ]0 ; +∞[, f′(x) = (2x − 3)(2x + 3)/x².",
        answer: "f′(x) = (4x² − 9)/x² = (2x − 3)(2x + 3)/x²",
        steps: [
          "f est un quotient u/v avec u(x) = 4x² + 7x + 9 et v(x) = x ; on a u′(x) = 8x + 7 et v′(x) = 1.",
          "La formule de dérivation d’un quotient donne f′ = (u′v − uv′)/v², soit f′(x) = ((8x + 7) × x − (4x² + 7x + 9) × 1)/x².",
          "Numérateur : (8x + 7)x − (4x² + 7x + 9) = 8x² + 7x − 4x² − 7x − 9 = 4x² − 9.",
          "Donc f′(x) = (4x² − 9)/x².",
          "Or (2x − 3)(2x + 3) = (2x)² − 3² = 4x² − 9 (identité remarquable (a − b)(a + b) = a² − b²).",
        ],
        conclusion: "Pour tout x ∈ ]0 ; +∞[, f′(x) = (2x − 3)(2x + 3)/x².",
        commonError:
          "Dériver le numérateur et le dénominateur séparément, ou oublier les parenthèses autour de 4x² + 7x + 9 dans u′v − uv′ (ce qui change les signes).",
      },
      {
        id: "e3q2b",
        label: "2) b.",
        statement: "Étudier le signe de f′(x) sur ]0 ; +∞[.",
        answer: "f′(x) < 0 sur ]0 ; 3/2[, f′(3/2) = 0, f′(x) > 0 sur ]3/2 ; +∞[",
        steps: [
          "Sur ]0 ; +∞[, x² > 0 : le signe de f′(x) est celui du numérateur (2x − 3)(2x + 3).",
          "Pour x > 0, 2x + 3 > 0.",
          "2x − 3 > 0 équivaut à x > 3/2 ; 2x − 3 = 0 pour x = 3/2 ; 2x − 3 < 0 pour x < 3/2.",
          "Le signe de f′(x) est donc celui de 2x − 3 : négatif sur ]0 ; 3/2[, nul en 3/2, positif sur ]3/2 ; +∞[.",
        ],
        conclusion: "f′(x) est strictement négative sur ]0 ; 3/2[, nulle en 3/2 et strictement positive sur ]3/2 ; +∞[.",
        commonError: "Garder −3/2 comme valeur d’annulation de 2x + 3 : cette valeur est hors de l’intervalle ]0 ; +∞[.",
      },
      {
        id: "e3q2c",
        label: "2) c.",
        statement: "En déduire les variations de la fonction f sur ]0 ; +∞[.",
        answer: "f décroissante sur ]0 ; 3/2], croissante sur [3/2 ; +∞[, minimum f(3/2) = 19",
        steps: [
          "Une fonction dont la dérivée est strictement négative sur un intervalle est strictement décroissante sur cet intervalle ; strictement croissante si la dérivée est strictement positive.",
          "f est donc strictement décroissante sur ]0 ; 3/2] et strictement croissante sur [3/2 ; +∞[.",
          "Elle admet un minimum en x = 3/2 : f(3/2) = (4 × 9/4 + 7 × 3/2 + 9)/(3/2) = (9 + 21/2 + 9)/(3/2) = (57/2) × (2/3) = 19.",
          "Cela est cohérent avec la courbe : f(1) = 20, puis un minimum voisin de 19, puis la courbe remonte (f(3) = 22).",
        ],
        conclusion:
          "La fonction f est strictement décroissante sur ]0 ; 3/2] puis strictement croissante sur [3/2 ; +∞[ ; son minimum est f(3/2) = 19.",
        commonError: "Confondre le signe de f′ et celui de f : ici f est toujours positive, c’est le signe de f′ qui donne le sens de variation.",
      },
      {
        id: "e3q3",
        label: "3)",
        statement: "Existe-t-il une tangente à C_f parallèle à la droite d’équation y = 3x + 5 ? Justifier votre réponse.",
        answer: "Oui, la tangente au point d’abscisse 3 (y = 3x + 13)",
        steps: [
          "La droite y = 3x + 5 a pour coefficient directeur 3. Une tangente à C_f au point d’abscisse a est parallèle à cette droite si et seulement si f′(a) = 3.",
          "On résout f′(a) = 3 avec a > 0 : (4a² − 9)/a² = 3, soit 4a² − 9 = 3a² (on multiplie par a² > 0), donc a² = 9.",
          "Comme a > 0, la seule solution est a = 3.",
          "La tangente au point d’abscisse 3 a donc pour coefficient directeur 3. Comme f(3) = (36 + 21 + 9)/3 = 22, son équation est y = 3(x − 3) + 22 = 3x + 13.",
          "Cette tangente (ordonnée à l’origine 13) est parallèle à la droite y = 3x + 5 (ordonnée à l’origine 5) sans lui être confondue.",
        ],
        conclusion:
          "Oui : la tangente à C_f au point d’abscisse 3 a pour équation y = 3x + 13 ; elle est parallèle à la droite d’équation y = 3x + 5.",
        commonError: "Résoudre a² = 9 et garder aussi a = −3 : cette valeur n’appartient pas à l’ensemble de définition ]0 ; +∞[.",
      },
    ],
  },
];
