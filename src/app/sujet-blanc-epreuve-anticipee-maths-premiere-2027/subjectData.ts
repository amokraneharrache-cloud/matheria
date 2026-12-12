export type MockAutomationQuestion = {
  id: string;
  number: number;
  points: string;
  block: string;
  statement: string;
  expectedAnswer: string;
  calculations: readonly string[];
  explanation: string;
  commonError: string;
};

export type MockExerciseSubQuestion = {
  id: string;
  label: string;
  points: string;
  statement: string;
  codeBlock?: string;
  redaction: readonly string[];
  calculations: readonly string[];
  result: string;
  commonError: string;
  table?: {
    caption: string;
    headers: readonly string[];
    rows: readonly (readonly string[])[];
  };
};

export type MockExercise = {
  id: string;
  number: number;
  title: string;
  points: string;
  chapters: string;
  context: readonly string[];
  questions: readonly MockExerciseSubQuestion[];
};

export const mockPart1Questions: readonly MockAutomationQuestion[] = [
  {
    id: "sb1-p1-q01",
    number: 1,
    points: "0,5 pt",
    block: "Calcul numérique — fractions",
    statement: "Calculer 7/10 − 2/15 et donner le résultat sous forme de fraction irréductible.",
    expectedAnswer: "17/30",
    calculations: [
      "Le plus petit dénominateur commun à 10 et 15 est 30.",
      "7/10 = 21/30 et 2/15 = 4/30.",
      "7/10 − 2/15 = 21/30 − 4/30 = 17/30.",
    ],
    explanation: "17 est premier et ne divise pas 30, donc 17/30 est irréductible.",
    commonError: "Soustraire numérateurs et dénominateurs séparément (5/−5) ou oublier de multiplier le numérateur en changeant de dénominateur.",
  },
  {
    id: "sb1-p1-q02",
    number: 2,
    points: "0,5 pt",
    block: "Calcul numérique — puissances",
    statement: "Écrire sous la forme d’un nombre entier : A = (10⁴ × (10⁻²)³) / 10⁻³.",
    expectedAnswer: "10",
    calculations: [
      "(10⁻²)³ = 10^(−2 × 3) = 10⁻⁶.",
      "Numérateur : 10⁴ × 10⁻⁶ = 10^(4 − 6) = 10⁻².",
      "Quotient : A = 10⁻² / 10⁻³ = 10^(−2 − (−3)) = 10¹ = 10.",
    ],
    explanation: "On applique successivement (10ᵃ)ᵇ = 10ᵃᵇ, 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ et 10ᵃ / 10ᵇ = 10ᵃ⁻ᵇ.",
    commonError: "Écrire −2 − 3 = −5 au lieu de −2 − (−3) = +1 lors de la division par 10⁻³.",
  },
  {
    id: "sb1-p1-q03",
    number: 3,
    points: "0,5 pt",
    block: "Conversions d’unités et vitesse",
    statement: "Une cycliste parcourt 18 km en 45 min à vitesse constante. Quelle est sa vitesse moyenne en km/h ?",
    expectedAnswer: "24 km/h",
    calculations: [
      "45 min = 45/60 h = 3/4 h = 0,75 h.",
      "v = d / t = 18 / (3/4) = 18 × (4/3) = 6 × 4 = 24 km/h.",
    ],
    explanation: "En 15 min (un quart d’heure), elle parcourt 18 ÷ 3 = 6 km, donc en 1 h elle parcourt 6 × 4 = 24 km.",
    commonError: "Convertir 45 min en 0,45 h au lieu de 0,75 h.",
  },
  {
    id: "sb1-p1-q04",
    number: 4,
    points: "0,5 pt",
    block: "Proportions et pourcentages",
    statement: "Dans un lycée, 35 % des élèves sont demi-pensionnaires, ce qui représente 210 élèves. Quel est l’effectif total de ce lycée ?",
    expectedAnswer: "600 élèves",
    calculations: [
      "On cherche l’effectif total N tel que 0,35 × N = 210.",
      "N = 210 / 0,35 = 21 000 / 35 = 3 000 / 5 = 600.",
    ],
    explanation: "On peut aussi diviser par 7 : 5 % correspond à 210 ÷ 7 = 30 élèves, donc 100 % correspond à 30 × 20 = 600 élèves.",
    commonError: "Calculer 35 % de 210 (73,5) au lieu de retrouver le tout connaissant une partie.",
  },
  {
    id: "sb1-p1-q05",
    number: 5,
    points: "0,5 pt",
    block: "Évolutions successives",
    statement: "Un article subit une hausse de 25 %, suivie d’une baisse de 20 %. Quel est le taux d’évolution global en pourcentage ?",
    expectedAnswer: "0 %",
    calculations: [
      "Coefficient de la hausse de 25 % : c₁ = 1 + 0,25 = 1,25 = 5/4.",
      "Coefficient de la baisse de 20 % : c₂ = 1 − 0,20 = 0,80 = 4/5.",
      "Coefficient global : c = (5/4) × (4/5) = 1, soit un taux d’évolution de 0 %.",
    ],
    explanation: "Les deux évolutions sont réciproques l’une de l’autre : le prix revient exactement à sa valeur de départ.",
    commonError: "Additionner les taux (+25 % − 20 % = +5 %) au lieu de multiplier les coefficients multiplicateurs.",
  },
  {
    id: "sb1-p1-q06",
    number: 6,
    points: "0,5 pt",
    block: "Calcul algébrique — développement",
    statement: "Développer et réduire l’expression (2x − 5)² − (2x − 5)(x + 1).",
    expectedAnswer: "2x² − 17x + 30",
    calculations: [
      "(2x − 5)² = 4x² − 20x + 25.",
      "(2x − 5)(x + 1) = 2x² + 2x − 5x − 5 = 2x² − 3x − 5.",
      "Différence : (4x² − 20x + 25) − (2x² − 3x − 5) = 4x² − 20x + 25 − 2x² + 3x + 5 = 2x² − 17x + 30.",
    ],
    explanation: "On peut aussi vérifier en factorisant d’abord : (2x − 5)[(2x − 5) − (x + 1)] = (2x − 5)(x − 6) = 2x² − 17x + 30.",
    commonError: "Oublier les parenthèses autour du second produit développé et écrire −3x − 5 au lieu de +3x + 5.",
  },
  {
    id: "sb1-p1-q07",
    number: 7,
    points: "0,5 pt",
    block: "Calcul algébrique — isolement d’une variable",
    statement: "On considère la relation v = d/t + v₀ (avec t > 0 et v ≠ v₀). Exprimer t en fonction de d, v et v₀.",
    expectedAnswer: "t = d / (v − v₀)",
    calculations: [
      "v − v₀ = d / t.",
      "En multipliant par t > 0 : t(v − v₀) = d.",
      "Comme v ≠ v₀, on divise par (v − v₀) : t = d / (v − v₀).",
    ],
    explanation: "On isole d’abord le quotient d/t en soustrayant v₀, puis on échange t et (v − v₀).",
    commonError: "Écrire t = (d / v) − v₀ en divisant avant d’avoir déplacé le terme +v₀.",
  },
  {
    id: "sb1-p1-q08",
    number: 8,
    points: "0,5 pt",
    block: "Calcul algébrique — signe d’un produit",
    statement: "Donner, sous forme d’intervalle, l’ensemble des réels x tels que (−2x + 6)(x + 1) ≥ 0.",
    expectedAnswer: "[−1 ; 3]",
    calculations: [
      "Racines : −2x + 6 = 0 ⇔ x = 3 et x + 1 = 0 ⇔ x = −1.",
      "En développant, le terme de degré 2 est −2x² (coefficient négatif).",
      "Le produit est donc positif ou nul entre les deux racines, soit pour x ∈ [−1 ; 3].",
    ],
    explanation: "Contrôle rapide en x = 0 : (−2 × 0 + 6)(0 + 1) = 6 ≥ 0, donc 0 appartient bien à l’ensemble solution.",
    commonError: "Supposer le signe « + à l’extérieur des racines » sans vérifier le signe du coefficient de x² (ici −2 < 0).",
  },
  {
    id: "sb1-p1-q09",
    number: 9,
    points: "0,5 pt",
    block: "Fonctions et représentations — droite",
    statement: "Déterminer l’équation réduite de la droite passant par les points A(−2 ; 7) et B(4 ; −5).",
    expectedAnswer: "y = −2x + 3",
    calculations: [
      "Coefficient directeur : m = (−5 − 7) / (4 − (−2)) = −12 / 6 = −2.",
      "Équation de la forme y = −2x + p. Comme A(−2 ; 7) appartient à la droite : 7 = −2 × (−2) + p = 4 + p, d’où p = 3.",
      "Vérification avec B(4 ; −5) : −2 × 4 + 3 = −8 + 3 = −5.",
    ],
    explanation: "La vérification avec le second point B garantit l’absence d’erreur de signe.",
    commonError: "Calculer 4 − 2 = 2 au dénominateur au lieu de 4 − (−2) = 6.",
  },
  {
    id: "sb1-p1-q10",
    number: 10,
    points: "0,5 pt",
    block: "Géométrie — théorème de Pythagore",
    statement: "Un triangle EFG est rectangle en E, avec EF = 5 cm et FG = 13 cm. Calculer la longueur EG (en cm).",
    expectedAnswer: "12 cm",
    calculations: [
      "Le triangle EFG étant rectangle en E, son hypoténuse est [FG].",
      "D’après le théorème de Pythagore : FG² = EF² + EG².",
      "EG² = 13² − 5² = 169 − 25 = 144, donc EG = √144 = 12 cm.",
    ],
    explanation: "On reconnaît le triplet pythagoricien classique (5 ; 12 ; 13).",
    commonError: "Additionner 13² + 5² = 194 en traitant [EG] comme l’hypoténuse au lieu de repérer l’angle droit en E.",
  },
  {
    id: "sb1-p1-q11",
    number: 11,
    points: "0,5 pt",
    block: "Statistiques — médiane",
    statement: "Quelle est la médiane de la série ordonnée de 8 valeurs : 4 ; 6 ; 7 ; 9 ; 11 ; 13 ; 15 ; 20 ?",
    expectedAnswer: "10",
    calculations: [
      "L’effectif total est pair (N = 8 = 2 × 4).",
      "La médiane est la demi-somme de la 4e valeur (9) et de la 5e valeur (11).",
      "Médiane = (9 + 11) / 2 = 10.",
    ],
    explanation: "La valeur 10 partage la série en deux groupes de 4 valeurs (4 ; 6 ; 7 ; 9 d’un côté et 11 ; 13 ; 15 ; 20 de l’autre).",
    commonError: "Donner la 4e valeur (9) ou calculer la moyenne (85/8 = 10,625).",
  },
  {
    id: "sb1-p1-q12",
    number: 12,
    points: "0,5 pt",
    block: "Probabilités conditionnelles",
    statement: "Dans une entreprise de 200 salariés, 120 utilisent les transports en commun, dont 45 travaillent à temps partiel. Parmi les autres salariés, 20 travaillent à temps partiel. On choisit un salarié au hasard. On note T l’évènement « utilise les transports en commun » et P l’évènement « travaille à temps partiel ». Calculer la probabilité de P sachant T (fraction irréductible ou nombre décimal).",
    expectedAnswer: "3/8 (soit 0,375)",
    calculations: [
      "On se place dans la sous-population des salariés réalisant T : ils sont 120.",
      "Parmi eux, 45 réalisent aussi P.",
      "Probabilité de P sachant T = 45 / 120 = 3 / 8 = 0,375.",
    ],
    explanation: "On simplifie 45/120 par 15 : 45 = 15 × 3 et 120 = 15 × 8.",
    commonError: "Diviser 45 par l’effectif total 200 (qui donne P(T ∩ P) = 0,225) ou par 65 (qui donne la probabilité de T sachant P).",
  },
];

export const mockPart2Exercises: readonly MockExercise[] = [
  {
    id: "sb1-ex1",
    number: 1,
    title: "Probabilités conditionnelles, indépendance et variable aléatoire",
    points: "4,25 points",
    chapters: "Probabilités conditionnelles · Formule des probabilités totales · Indépendance · Variable aléatoire réelle",
    context: [
      "Un atelier fabrique des capteurs thermiques sur deux lignes de production : la ligne A assure 60 % de la production journalière et la ligne B assure les 40 % restants.",
      "Un contrôle qualité montre que 5 % des capteurs issus de la ligne A présentent un défaut, contre 10 % pour les capteurs issus de la ligne B.",
      "On prélève un capteur au hasard dans la production d’une journée. On note A l’évènement « le capteur provient de la ligne A » et D l’évènement « le capteur présente un défaut ».",
    ],
    questions: [
      {
        id: "sb1-ex1-q1",
        label: "Question 1",
        points: "0,75 pt",
        statement: "Représenter la situation par un arbre pondéré complet.",
        redaction: [
          "L’évènement contraire Ā correspond à « le capteur provient de la ligne B » et D̄ à « le capteur ne présente pas de défaut ».",
          "D’après l’énoncé, P(A) = 0,6, donc P(Ā) = 1 − 0,6 = 0,4.",
          "Sur les branches secondaires : la probabilité de D sachant A vaut 0,05 (donc celle de D̄ sachant A vaut 1 − 0,05 = 0,95) et la probabilité de D sachant Ā vaut 0,10 (donc celle de D̄ sachant Ā vaut 1 − 0,10 = 0,90).",
        ],
        calculations: [
          "Racine ──(0,6)── A ──(0,05)── D",
          "                 └──(0,95)── D̄",
          "       ──(0,4)── Ā ──(0,10)── D",
          "                 └──(0,90)── D̄",
        ],
        result: "L’arbre pondéré comporte les poids 0,6 et 0,4 au premier niveau, puis (0,05 ; 0,95) sous A et (0,10 ; 0,90) sous Ā.",
        commonError: "Placer 0,5 au lieu de 0,05 pour 5 %, ou oublier que la somme des poids issus d’un même nœud vaut toujours 1.",
      },
      {
        id: "sb1-ex1-q2",
        label: "Question 2",
        points: "1 pt",
        statement: "Calculer P(A ∩ D), puis montrer que P(D) = 0,07.",
        redaction: [
          "Par définition de la probabilité conditionnelle, on multiplie les poids le long du chemin menant à A puis D : P(A ∩ D) = 0,6 × 0,05 = 0,03.",
          "Les évènements A et Ā forment une partition de l’univers. D’après la formule des probabilités totales, P(D) = P(A ∩ D) + P(Ā ∩ D).",
          "Or P(Ā ∩ D) = 0,4 × 0,10 = 0,04, d’où P(D) = 0,03 + 0,04 = 0,07.",
        ],
        calculations: [
          "P(A ∩ D) = 0,6 × 0,05 = 0,03",
          "P(Ā ∩ D) = 0,4 × 0,10 = 0,04",
          "P(D) = P(A ∩ D) + P(Ā ∩ D) = 0,03 + 0,04 = 0,07",
        ],
        result: "P(A ∩ D) = 0,03 et P(D) = 0,07.",
        commonError: "Additionner directement 0,05 + 0,10 = 0,15 sans pondérer par les proportions 0,6 et 0,4 des deux lignes, ou omettre de citer la formule des probabilités totales.",
      },
      {
        id: "sb1-ex1-q3",
        label: "Question 3",
        points: "0,75 pt",
        statement: "Un capteur prélevé au hasard présente un défaut. Calculer la probabilité exacte (sous forme de fraction irréductible) qu’il provienne de la ligne A. Les évènements A et D sont-ils indépendants ? Justifier.",
        redaction: [
          "On cherche la probabilité de A sachant D. Comme P(D) = 0,07 ≠ 0, elle est égale au quotient P(A ∩ D) / P(D) = 0,03 / 0,07 = 3/7.",
          "Pour tester l’indépendance, on compare P(A ∩ D) et P(A) × P(D) : P(A) × P(D) = 0,6 × 0,07 = 0,042 ≠ 0,03 = P(A ∩ D) (on peut aussi remarquer que la probabilité de D sachant A vaut 0,05 ≠ 0,07 = P(D)).",
          "Ainsi, les évènements A et D ne sont pas indépendants.",
        ],
        calculations: [
          "P_D(A) = P(A ∩ D) / P(D) = 0,03 / 0,07 = 3/7",
          "P(A) × P(D) = 0,6 × 0,07 = 0,042 ≠ 0,03 = P(A ∩ D)",
        ],
        result: "La probabilité demandée est 3/7. Les évènements A et D ne sont pas indépendants.",
        commonError: "Répondre 0,03 (qui est P(A ∩ D) et non la probabilité conditionnelle) ou confondre indépendance et incompatibilité.",
      },
      {
        id: "sb1-ex1-q4",
        label: "Question 4",
        points: "1,75 pt",
        statement: "Chaque capteur sans défaut rapporte un bénéfice net de 10 €. Un capteur défectueux issu de la ligne A est réparé, ce qui engendre une perte nette de 20 € (résultat égal à −20 €). Un capteur défectueux issu de la ligne B est mis au rebut, ce qui engendre une perte nette de 30 € (résultat égal à −30 €). On note X la variable aléatoire égale au résultat financier (en euros) associé à un capteur choisi au hasard. a) Déterminer la loi de probabilité de X. b) Calculer l’espérance E(X) et interpréter ce résultat.",
        redaction: [
          "a) La variable aléatoire X prend trois valeurs : −30 (évènement Ā ∩ D), −20 (évènement A ∩ D) et 10 (évènement D̄).",
          "On a P(X = −30) = P(Ā ∩ D) = 0,04, P(X = −20) = P(A ∩ D) = 0,03 et P(X = 10) = P(D̄) = 1 − P(D) = 1 − 0,07 = 0,93. On vérifie que la somme des probabilités vaut 0,04 + 0,03 + 0,93 = 1.",
          "b) L’espérance vaut E(X) = (−30) × 0,04 + (−20) × 0,03 + 10 × 0,93 = −1,2 − 0,6 + 9,3 = 7,5.",
          "Interprétation : sur un très grand nombre de capteurs produits, l’atelier dégage en moyenne un bénéfice net de 7,50 € par capteur.",
        ],
        calculations: [
          "P(X = −30) = 0,04 ; P(X = −20) = 0,03 ; P(X = 10) = 0,93",
          "E(X) = (−30) × 0,04 + (−20) × 0,03 + 10 × 0,93 = −1,2 − 0,6 + 9,3 = 7,5",
        ],
        table: {
          caption: "Loi de probabilité de la variable aléatoire X",
          headers: ["xᵢ (en €)", "−30", "−20", "10", "Total"],
          rows: [["P(X = xᵢ)", "0,04", "0,03", "0,93", "1"]],
        },
        result: "E(X) = 7,5 € : en moyenne, l’atelier réalise un bénéfice net de 7,50 € par capteur sur un grand nombre de pièces.",
        commonError: "Oublier le signe négatif pour les pertes (−20 et −30), ou confondre l’espérance avec un gain garanti sur un unique capteur.",
      },
    ],
  },
  {
    id: "sb1-ex2",
    number: 2,
    title: "Étude de fonction : dérivation, exponentielle, second degré et tangente",
    points: "4,25 points",
    chapters: "Fonction exponentielle · Dérivation d’un produit · Second degré · Variations · Tangente et approximation linéaire",
    context: [
      "On considère la fonction f définie sur l’intervalle [−2 ; 4] par :",
      "f(x) = (x² − 4x + 1)eˣ.",
      "On note C la courbe représentative de f dans un repère orthogonal du plan.",
    ],
    questions: [
      {
        id: "sb1-ex2-q1",
        label: "Question 1",
        points: "0,75 pt",
        statement: "Justifier que f est dérivable sur [−2 ; 4] et montrer que, pour tout x ∈ [−2 ; 4], f′(x) = (x² − 2x − 3)eˣ.",
        redaction: [
          "La fonction f est le produit de la fonction polynôme u(x) = x² − 4x + 1 et de la fonction exponentielle v(x) = eˣ, toutes deux dérivables sur ℝ donc sur [−2 ; 4]. Par produit, f est dérivable sur [−2 ; 4].",
          "Pour tout x ∈ [−2 ; 4], on a u′(x) = 2x − 4 et v′(x) = eˣ.",
          "En appliquant la formule de dérivation d’un produit (uv)′ = u′v + uv′, on obtient f′(x) = (2x − 4)eˣ + (x² − 4x + 1)eˣ, puis en factorisant par eˣ : f′(x) = (x² − 2x − 3)eˣ.",
        ],
        calculations: [
          "u(x) = x² − 4x + 1  ⇒  u′(x) = 2x − 4",
          "v(x) = eˣ            ⇒  v′(x) = eˣ",
          "f′(x) = (2x − 4)eˣ + (x² − 4x + 1)eˣ = (x² − 2x − 3)eˣ",
        ],
        result: "Pour tout x ∈ [−2 ; 4], f′(x) = (x² − 2x − 3)eˣ.",
        commonError: "Dériver séparément les deux facteurs et écrire f′(x) = (2x − 4)eˣ en oubliant la formule du produit.",
      },
      {
        id: "sb1-ex2-q2",
        label: "Question 2",
        points: "1,25 pt",
        statement: "Étudier le signe de f′(x) sur [−2 ; 4], puis dresser le tableau de variations complet de f sur [−2 ; 4] (donner les valeurs exactes des extremums et des bornes).",
        redaction: [
          "Pour tout réel x, on sait que eˣ > 0. Le signe de f′(x) sur [−2 ; 4] est donc identique à celui du polynôme du second degré P(x) = x² − 2x − 3.",
          "Son discriminant vaut Δ = (−2)² − 4 × 1 × (−3) = 4 + 12 = 16 > 0, avec √16 = 4. Les deux racines sont x₁ = (2 − 4)/2 = −1 et x₂ = (2 + 4)/2 = 3 (toutes deux dans [−2 ; 4]).",
          "Comme le coefficient de x² est 1 > 0, P(x) est strictement positif sur [−2 ; −1[ ∪ ]3 ; 4], nul en −1 et en 3, et strictement négatif sur ]−1 ; 3[.",
          "On en déduit que f est strictement croissante sur [−2 ; −1], strictement décroissante sur [−1 ; 3] et strictement croissante sur [3 ; 4]. On calcule enfin les valeurs exactes aux bornes et aux extremums.",
        ],
        calculations: [
          "Δ = (−2)² − 4 × 1 × (−3) = 16  ⇒  x₁ = −1 et x₂ = 3",
          "f(−2) = (4 + 8 + 1)e⁻² = 13e⁻²",
          "f(−1) = (1 + 4 + 1)e⁻¹ = 6e⁻¹ (maximum local en x = −1)",
          "f(3) = (9 − 12 + 1)e³ = −2e³ (minimum local en x = 3)",
          "f(4) = (16 − 16 + 1)e⁴ = e⁴",
        ],
        table: {
          caption: "Tableau de variations de f sur [−2 ; 4]",
          headers: ["x", "−2", "]−2 ; −1[", "−1", "]−1 ; 3[", "3", "]3 ; 4[", "4"],
          rows: [
            ["Signe de f′(x)", "", "+", "0", "−", "0", "+", ""],
            ["Variations de f", "13e⁻²", "↗", "6e⁻¹", "↘", "−2e³", "↗", "e⁴"],
          ],
        },
        result: "f croît de 13e⁻² à 6e⁻¹ sur [−2 ; −1], décroît jusqu’à −2e³ sur [−1 ; 3], puis croît jusqu’à e⁴ sur [3 ; 4].",
        commonError: "Oublier de justifier que eˣ > 0 avant de ramener le signe de f′(x) à celui de x² − 2x − 3, ou faire une erreur de signe dans (−1)² − 4(−1) + 1.",
      },
      {
        id: "sb1-ex2-q3",
        label: "Question 3",
        points: "1 pt",
        statement: "Déterminer l’équation réduite de la tangente T à la courbe C au point d’abscisse 0. À l’aide de l’approximation linéaire de f au voisinage de 0, en déduire une valeur approchée de f(0,02).",
        redaction: [
          "L’équation réduite de la tangente T au point d’abscisse 0 est y = f(0) + f′(0)(x − 0).",
          "On calcule f(0) = (0 − 0 + 1)e⁰ = 1 et f′(0) = (0 − 0 − 3)e⁰ = −3 (car e⁰ = 1).",
          "La tangente T a donc pour équation réduite y = −3x + 1.",
          "Par approximation linéaire au voisinage de 0, pour h proche de 0, f(h) ≈ f(0) + f′(0)h. Avec h = 0,02, on obtient f(0,02) ≈ 1 − 3 × 0,02 = 1 − 0,06 = 0,94.",
        ],
        calculations: [
          "f(0) = 1 × e⁰ = 1  et  f′(0) = −3 × e⁰ = −3",
          "T : y = f(0) + f′(0)(x − 0) = −3x + 1",
          "f(0,02) ≈ −3 × 0,02 + 1 = 0,94",
        ],
        result: "T : y = −3x + 1 et f(0,02) ≈ 0,94.",
        commonError: "Écrire e⁰ = 0 au lieu de e⁰ = 1, ou remplacer x par 0 dans f′(x) sans l’appliquer au facteur (x − 0).",
      },
      {
        id: "sb1-ex2-q4",
        label: "Question 4",
        points: "1,25 pt",
        statement: "Résoudre dans [−2 ; 4] l’équation f(x) = 0 (donner les valeurs exactes simplifiées), puis en déduire le signe de f(x) sur [−2 ; 4].",
        redaction: [
          "Comme eˣ > 0 pour tout réel x, un produit s’annule si et seulement si l’autre facteur est nul : f(x) = 0 ⇔ x² − 4x + 1 = 0.",
          "Le discriminant vaut Δ = (−4)² − 4 × 1 × 1 = 16 − 4 = 12 > 0. Or √12 = √(4 × 3) = 2√3.",
          "Les deux solutions réelles sont x₁ = (4 − 2√3)/2 = 2 − √3 et x₂ = (4 + 2√3)/2 = 2 + √3.",
          "Comme 1 < √3 < 2 (car 1 < 3 < 4), on a 0 < 2 − √3 < 1 et 3 < 2 + √3 < 4 : les deux racines appartiennent bien à [−2 ; 4].",
          "Enfin, puisque eˣ > 0 et que le coefficient de x² dans x² − 4x + 1 vaut 1 > 0, f(x) est strictement positif sur [−2 ; 2 − √3[ ∪ ]2 + √3 ; 4], nul en 2 − √3 et 2 + √3, et strictement négatif sur ]2 − √3 ; 2 + √3[.",
        ],
        calculations: [
          "x² − 4x + 1 = 0  ⇒  Δ = 16 − 4 = 12,  √12 = 2√3",
          "x₁ = (4 − 2√3)/2 = 2 − √3  et  x₂ = (4 + 2√3)/2 = 2 + √3",
          "1 < √3 < 2  ⇒  2 − √3 ∈ ]0 ; 1[ ⊂ [−2 ; 4]  et  2 + √3 ∈ ]3 ; 4[ ⊂ [−2 ; 4]",
        ],
        result: "S = {2 − √3 ; 2 + √3}. f(x) > 0 sur [−2 ; 2 − √3[ ∪ ]2 + √3 ; 4] et f(x) < 0 sur ]2 − √3 ; 2 + √3[.",
        commonError: "Simplifier (4 − 2√3)/2 en 2 − 2√3 en oubliant de diviser le second terme par 2, ou oublier de vérifier que les racines appartiennent bien à [−2 ; 4].",
      },
    ],
  },
  {
    id: "sb1-ex3",
    number: 3,
    title: "Suites numériques et algorithme Python",
    points: "3,5 points",
    chapters: "Suites arithmético-géométriques · Suite géométrique · Sens de variation · Conjecture de limite · Algorithme de seuil en Python",
    context: [
      "Au 1er janvier 2027, une bibliothèque municipale dispose d’un fonds de 4 000 ouvrages.",
      "Chaque année, elle retire de ses rayons 25 % des ouvrages usagés présents au début de l’année, puis achète 1 500 nouveaux ouvrages.",
      "Pour tout entier naturel n, on modélise le nombre d’ouvrages au 1er janvier de l’année 2027 + n par la suite (uₙ) définie par u₀ = 4 000 et uₙ₊₁ = 0,75 uₙ + 1 500.",
    ],
    questions: [
      {
        id: "sb1-ex3-q1",
        label: "Question 1",
        points: "0,5 pt",
        statement: "Expliquer pourquoi le modèle conduit au coefficient 0,75 dans la relation uₙ₊₁ = 0,75 uₙ + 1 500, puis calculer u₁ et u₂.",
        redaction: [
          "Retirer 25 % du stock revient à diminuer de 25 %, donc à multiplier par le coefficient multiplicateur 1 − 25/100 = 0,75. L’achat de 1 500 nouveaux ouvrages ajoute ensuite 1 500, d’où uₙ₊₁ = 0,75 uₙ + 1 500.",
          "Pour n = 0 : u₁ = 0,75 × 4 000 + 1 500 = 3 000 + 1 500 = 4 500 ouvrages au 1er janvier 2028.",
          "Pour n = 1 : u₂ = 0,75 × 4 500 + 1 500 = (3/4) × 4 500 + 1 500 = 3 375 + 1 500 = 4 875 ouvrages au 1er janvier 2029.",
        ],
        calculations: [
          "1 − 25/100 = 0,75 = 3/4",
          "u₁ = (3/4) × 4 000 + 1 500 = 3 000 + 1 500 = 4 500",
          "u₂ = (3/4) × 4 500 + 1 500 = 3 × 1 125 + 1 500 = 3 375 + 1 500 = 4 875",
        ],
        result: "u₁ = 4 500 et u₂ = 4 875.",
        commonError: "Multiplier par 0,25 au lieu de 0,75 (en oubliant que l’on garde 75 % des ouvrages).",
      },
      {
        id: "sb1-ex3-q2",
        label: "Question 2",
        points: "1 pt",
        statement: "On définit la suite (vₙ) pour tout entier naturel n par vₙ = uₙ − 6 000. a) Calculer v₀ et montrer que la suite (vₙ) est géométrique de raison q = 0,75. b) Exprimer vₙ, puis uₙ, en fonction de n.",
        redaction: [
          "a) On a v₀ = u₀ − 6 000 = 4 000 − 6 000 = −2 000.",
          "Pour tout entier naturel n, vₙ₊₁ = uₙ₊₁ − 6 000 = 0,75 uₙ + 1 500 − 6 000 = 0,75 uₙ − 4 500.",
          "En factorisant par 0,75 (puisque 0,75 × 6 000 = 4 500), on obtient vₙ₊₁ = 0,75(uₙ − 6 000) = 0,75 vₙ.",
          "La suite (vₙ) est donc géométrique de premier terme v₀ = −2 000 et de raison q = 0,75.",
          "b) Pour tout entier naturel n, vₙ = v₀ × qⁿ = −2 000 × 0,75ⁿ. Comme uₙ = vₙ + 6 000, on en déduit uₙ = 6 000 − 2 000 × 0,75ⁿ.",
        ],
        calculations: [
          "v₀ = 4 000 − 6 000 = −2 000",
          "vₙ₊₁ = 0,75 uₙ − 4 500 = 0,75(uₙ − 6 000) = 0,75 vₙ",
          "vₙ = −2 000 × 0,75ⁿ  ⇒  uₙ = 6 000 − 2 000 × 0,75ⁿ",
        ],
        result: "(vₙ) est géométrique de raison 0,75 et v₀ = −2 000 ; pour tout n ∈ ℕ, uₙ = 6 000 − 2 000 × 0,75ⁿ.",
        commonError: "Vérifier seulement v₁/v₀ = 0,75 sur deux termes au lieu de démontrer vₙ₊₁ = 0,75 vₙ pour tout entier naturel n, ou se tromper de signe en passant de vₙ = uₙ − 6 000 à uₙ = vₙ + 6 000.",
      },
      {
        id: "sb1-ex3-q3",
        label: "Question 3",
        points: "1 pt",
        statement: "Étudier le sens de variation de la suite (uₙ), puis conjecturer l’évolution du nombre d’ouvrages lorsque n devient très grand.",
        redaction: [
          "Pour tout entier naturel n, on calcule la différence uₙ₊₁ − uₙ = (6 000 − 2 000 × 0,75ⁿ⁺¹) − (6 000 − 2 000 × 0,75ⁿ).",
          "En factorisant par 2 000 × 0,75ⁿ, il vient uₙ₊₁ − uₙ = 2 000 × 0,75ⁿ × (1 − 0,75) = 500 × 0,75ⁿ.",
          "Comme 500 > 0 et 0,75ⁿ > 0 pour tout entier naturel n, on a uₙ₊₁ − uₙ > 0 : la suite (uₙ) est strictement croissante.",
          "Lorsque n devient très grand, les puissances 0,75ⁿ se rapprochent de 0 (car 0 < 0,75 < 1). On conjecture donc que le nombre d’ouvrages augmente tout en se stabilisant à l’approche de 6 000 ouvrages (sans jamais atteindre 6 000).",
        ],
        calculations: [
          "uₙ₊₁ − uₙ = 2 000 × 0,75ⁿ × (1 − 0,75) = 500 × 0,75ⁿ > 0",
          "0 < 0,75 < 1  ⇒  0,75ⁿ proche de 0 pour n grand  ⇒  uₙ proche de 6 000",
        ],
        result: "La suite (uₙ) est strictement croissante et semble tendre vers 6 000.",
        commonError: "Conclure que (uₙ) est décroissante parce que la raison 0,75 est comprise entre 0 et 1, en oubliant le signe négatif devant −2 000.",
      },
      {
        id: "sb1-ex3-q4",
        label: "Question 4",
        points: "1 pt",
        statement: "On considère la fonction Python ci-dessous. a) Quelle valeur renvoie seuil() ? Justifier par le calcul sans calculatrice. b) Interpréter ce résultat dans le contexte de l’exercice (en précisant l’année).",
        codeBlock: `def seuil():
    n = 0
    u = 4000
    while u <= 5200:
        u = 0.75 * u + 1500
        n = n + 1
    return n`,
        redaction: [
          "a) La boucle while s’exécute tant que uₙ ≤ 5 200 et s’arrête dès que uₙ > 5 200. La fonction renvoie donc le plus petit entier naturel n tel que uₙ > 5 200.",
          "À l’aide de la formule explicite (avec 0,75 = 3/4), uₙ > 5 200 ⇔ 6 000 − 2 000 × (3/4)ⁿ > 5 200 ⇔ 2 000 × (3/4)ⁿ < 800 ⇔ (3/4)ⁿ < 800/2 000 = 2/5.",
          "On teste les puissances successives de 3/4 : pour n = 3, (3/4)³ = 27/64 ; or 27 × 5 = 135 > 128 = 64 × 2, donc 27/64 > 2/5 et u₃ = 5 156,25 ≤ 5 200.",
          "Pour n = 4, (3/4)⁴ = 81/256 ; or 81 × 5 = 405 < 512 = 256 × 2, donc 81/256 < 2/5 et u₄ = 5 367,1875 > 5 200. La fonction seuil() renvoie donc 4.",
          "b) La bibliothèque dépassera strictement 5 200 ouvrages pour la première fois au 1er janvier de l’année 2027 + 4 = 2031.",
        ],
        calculations: [
          "uₙ > 5 200  ⇔  (3/4)ⁿ < 800/2 000 = 2/5",
          "n = 3 : 27/64 > 2/5 (car 135 > 128)  ⇒  u₃ = 5 156,25 ≤ 5 200",
          "n = 4 : 81/256 < 2/5 (car 405 < 512) ⇒  u₄ = 5 367,1875 > 5 200",
          "Année : 2027 + 4 = 2031",
        ],
        result: "La fonction seuil() renvoie 4 ; le seuil de 5 200 ouvrages est dépassé pour la première fois au 1er janvier 2031.",
        commonError: "Inverser le sens de l’inégalité en multipliant ou divisant par −2 000, ou répondre 2030 au lieu de 2031 en décalant d’un rang l’indice n.",
      },
    ],
  },
];
