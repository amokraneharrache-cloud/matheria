export const automationThemeOrder = [
  "calcul",
  "algebre",
  "proportions",
  "fonctions",
  "geometrie",
  "statistiques",
  "probabilites",
] as const;

export type AutomationTheme = (typeof automationThemeOrder)[number];

export const automationThemeLabels: Record<AutomationTheme, string> = {
  calcul: "Calcul numérique",
  algebre: "Calcul algébrique",
  proportions: "Proportions et évolutions",
  fonctions: "Fonctions et représentations",
  geometrie: "Géométrie",
  statistiques: "Statistiques",
  probabilites: "Probabilités",
};

export type AutomationQuestion = {
  id: string;
  theme: AutomationTheme;
  chapter: string;
  prompt: string;
  expectedAnswer: string;
  acceptedAnswers: readonly string[];
  formatHint: string;
  placeholder: string;
  explanation: string;
  trap: string;
  unorderedPair?: boolean;
};

export function normalizeShortAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replaceAll("\u00a0", " ")
    .replaceAll("\u202f", " ")
    .replaceAll("−", "-")
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replaceAll("×", "*")
    .replaceAll("·", "*")
    .replaceAll("÷", "/")
    .replaceAll("≤", "<=")
    .replaceAll("⩽", "<=")
    .replaceAll("≥", ">=")
    .replaceAll("⩾", ">=")
    .replaceAll("²", "^2")
    .replaceAll("³", "^3")
    .replaceAll("⁴", "^4")
    .replaceAll("⁵", "^5")
    .replaceAll("⁻¹", "^-1")
    .replaceAll("⁻²", "^-2")
    .replaceAll("⁻³", "^-3")
    .replaceAll("√", "sqrt")
    .replaceAll("∞", "inf")
    .replaceAll(".", ",")
    .replace(/\s+/g, " ")
    .replace(/\s*([+\-*/=<>^;,()[\]{}])\s*/g, "$1")
    .replace(/\s*%/g, "%")
    .replace(/\s*€/g, "€")
    .trim();
}

function splitPair(normalized: string): [string, string] | null {
  const cleaned = normalized
    .replace(/^s=/, "")
    .replace(/^\{|\}$/g, "")
    .replace(/\bet\b/g, ";")
    .replace(/\bou\b/g, ";");
  const parts = cleaned
    .split(";")
    .map((part) => part.replace(/^x=/, "").trim())
    .filter(Boolean);
  if (parts.length !== 2) return null;
  return parts[0] <= parts[1] ? [parts[0], parts[1]] : [parts[1], parts[0]];
}

export function isShortAnswerCorrect(
  userInput: string,
  question: AutomationQuestion,
): boolean {
  const normalizedInput = normalizeShortAnswer(userInput);
  if (!normalizedInput) return false;

  const candidates = [question.expectedAnswer, ...question.acceptedAnswers].map(
    normalizeShortAnswer,
  );

  if (candidates.includes(normalizedInput)) {
    return true;
  }

  if (question.unorderedPair) {
    const userPair = splitPair(normalizedInput);
    if (!userPair) return false;
    return candidates.some((candidate) => {
      const expectedPair = splitPair(candidate);
      return (
        expectedPair !== null &&
        expectedPair[0] === userPair[0] &&
        expectedPair[1] === userPair[1]
      );
    });
  }

  return false;
}

export const automationQuestions: readonly AutomationQuestion[] = [
  {
    id: "calcul-01",
    theme: "calcul",
    chapter: "Fractions",
    prompt: "Calculer 3/4 + 1/6 et donner le résultat sous forme de fraction irréductible.",
    expectedAnswer: "11/12",
    acceptedAnswers: ["11/12"],
    formatHint: "Fraction irréductible (ex. 5/6)",
    placeholder: "Ex. 11/12",
    explanation: "Le dénominateur commun est 12 : 3/4 = 9/12 et 1/6 = 2/12, donc 3/4 + 1/6 = 11/12.",
    trap: "Additionner directement les numérateurs entre eux et les dénominateurs entre eux.",
  },
  {
    id: "calcul-02",
    theme: "calcul",
    chapter: "Fractions",
    prompt: "Calculer 5/6 − 1/4 et donner le résultat sous forme de fraction irréductible.",
    expectedAnswer: "7/12",
    acceptedAnswers: ["7/12"],
    formatHint: "Fraction irréductible",
    placeholder: "Ex. 7/12",
    explanation: "5/6 = 10/12 et 1/4 = 3/12, donc 5/6 − 1/4 = 7/12.",
    trap: "Soustraire les dénominateurs au lieu de réduire au même dénominateur.",
  },
  {
    id: "calcul-03",
    theme: "calcul",
    chapter: "Inverse",
    prompt: "Quel est l’inverse du double de 7 ? (Réponse sous forme de fraction irréductible.)",
    expectedAnswer: "1/14",
    acceptedAnswers: ["1/14"],
    formatHint: "Fraction irréductible",
    placeholder: "Ex. 1/14",
    explanation: "Le double de 7 vaut 14 ; son inverse est donc 1/14.",
    trap: "Calculer le double de l’inverse, qui vaut 2/7.",
  },
  {
    id: "calcul-04",
    theme: "calcul",
    chapter: "Puissances",
    prompt: "Calculer 2⁻³ (sous forme de fraction irréductible ou de nombre décimal).",
    expectedAnswer: "1/8",
    acceptedAnswers: ["1/8", "0,125"],
    formatHint: "Fraction irréductible ou nombre décimal",
    placeholder: "Ex. 1/8",
    explanation: "Un exposant négatif donne l’inverse : 2⁻³ = 1/2³ = 1/8 = 0,125.",
    trap: "Confondre exposant négatif et nombre négatif (répondre −8 ou −6).",
  },
  {
    id: "calcul-05",
    theme: "calcul",
    chapter: "Puissances",
    prompt: "Calculer (3² × 3⁴) / 3³ et donner le résultat sous forme d’entier.",
    expectedAnswer: "27",
    acceptedAnswers: ["27"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 27",
    explanation: "On additionne puis on soustrait les exposants : 2 + 4 − 3 = 3, d’où 3³ = 27.",
    trap: "Multiplier les exposants dans un produit au lieu de les additionner.",
  },
  {
    id: "calcul-06",
    theme: "calcul",
    chapter: "Racine carrée",
    prompt: "Quelle est la valeur de √81 ?",
    expectedAnswer: "9",
    acceptedAnswers: ["9"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 9",
    explanation: "Le symbole √ désigne l’unique réel positif dont le carré vaut 81 : √81 = 9.",
    trap: "Répondre −9 et 9 : ce sont les solutions de x² = 81, pas la valeur de √81.",
  },
  {
    id: "calcul-07",
    theme: "calcul",
    chapter: "Calcul décimal",
    prompt: "Calculer 4,8 ÷ 0,6.",
    expectedAnswer: "8",
    acceptedAnswers: ["8"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 8",
    explanation: "En multipliant numérateur et dénominateur par 10, on obtient 48 ÷ 6 = 8.",
    trap: "Décaler la virgule dans un seul des deux nombres et répondre 0,8.",
  },
  {
    id: "calcul-08",
    theme: "calcul",
    chapter: "Écriture scientifique",
    prompt: "Donner l’écriture scientifique de (6 × 10⁵) × (3 × 10⁻²).",
    expectedAnswer: "1,8 × 10⁴",
    acceptedAnswers: ["1,8 × 10⁴", "1,8 * 10^4", "1,8 x 10^4", "1,8x10^4", "1,8×10^4"],
    formatHint: "Écriture scientifique (ex. 1,8 × 10^4)",
    placeholder: "Ex. 1,8 × 10^4",
    explanation: "6 × 3 = 18 et 10⁵ × 10⁻² = 10³ ; ainsi 18 × 10³ = 1,8 × 10⁴.",
    trap: "Laisser 18 × 10³ sans ajuster la mantisse entre 1 et 10.",
  },
  {
    id: "calcul-09",
    theme: "calcul",
    chapter: "Conversions d’unités",
    prompt: "Un flux transfère 3 600 images en 2 min 30 s à cadence constante. Combien d’images sont transférées par seconde ?",
    expectedAnswer: "24",
    acceptedAnswers: ["24", "24 images/s", "24 images par seconde", "24 images/seconde"],
    formatHint: "Nombre entier (images/seconde)",
    placeholder: "Ex. 24",
    explanation: "2 min 30 s = 150 s, donc la cadence vaut 3 600 ÷ 150 = 360 ÷ 15 = 24 images par seconde.",
    trap: "Convertir 2 min 30 s en 230 s ou en 2,3 min au lieu de 150 s.",
  },
  {
    id: "calcul-10",
    theme: "calcul",
    chapter: "Quotient de fractions",
    prompt: "Calculer (2/3) ÷ (4/5) et donner le résultat sous forme de fraction irréductible.",
    expectedAnswer: "5/6",
    acceptedAnswers: ["5/6"],
    formatHint: "Fraction irréductible",
    placeholder: "Ex. 5/6",
    explanation: "Diviser par 4/5 revient à multiplier par son inverse 5/4 : (2/3) × (5/4) = 10/12 = 5/6.",
    trap: "Multiplier par 4/5 sans inverser la deuxième fraction.",
  },
  {
    id: "algebre-01",
    theme: "algebre",
    chapter: "Identité remarquable",
    prompt: "Développer et réduire (x + 3)².",
    expectedAnswer: "x² + 6x + 9",
    acceptedAnswers: ["x² + 6x + 9", "x^2+6x+9", "9+6x+x^2"],
    formatHint: "Expression développée réduite (ex. x^2 + 6x + 9)",
    placeholder: "Ex. x^2 + 6x + 9",
    explanation: "Avec (a + b)² = a² + 2ab + b², on obtient (x + 3)² = x² + 6x + 9.",
    trap: "Oublier le double produit 2 × x × 3 et écrire x² + 9.",
  },
  {
    id: "algebre-02",
    theme: "algebre",
    chapter: "Factorisation",
    prompt: "Factoriser l’expression 4x² − 9.",
    expectedAnswer: "(2x − 3)(2x + 3)",
    acceptedAnswers: [
      "(2x − 3)(2x + 3)",
      "(2x + 3)(2x − 3)",
      "(2x-3)*(2x+3)",
      "(2x+3)*(2x-3)",
    ],
    formatHint: "Produit de deux facteurs (ex. (2x - 3)(2x + 3))",
    placeholder: "Ex. (2x - 3)(2x + 3)",
    explanation: "On reconnaît a² − b² = (a − b)(a + b) avec a = 2x et b = 3 : 4x² − 9 = (2x − 3)(2x + 3).",
    trap: "Écrire (2x − 3)², qui développe en 4x² − 12x + 9.",
  },
  {
    id: "algebre-03",
    theme: "algebre",
    chapter: "Équation du premier degré",
    prompt: "Résoudre dans ℝ l’équation 3x − 7 = 11.",
    expectedAnswer: "6",
    acceptedAnswers: ["6", "x = 6", "{6}", "S = {6}"],
    formatHint: "Valeur de x (ex. 6 ou x = 6)",
    placeholder: "Ex. 6",
    explanation: "3x = 11 + 7 = 18, puis en divisant par 3 on obtient x = 6.",
    trap: "Soustraire 7 à 11 au lieu d’ajouter 7 aux deux membres.",
  },
  {
    id: "algebre-04",
    theme: "algebre",
    chapter: "Équation produit nul",
    prompt: "Déterminer les deux solutions de l’équation (x − 2)(2x + 5) = 0.",
    expectedAnswer: "−5/2 et 2",
    acceptedAnswers: ["−5/2 et 2", "−2,5 et 2", "−5/2 ; 2", "−2,5 ; 2"],
    formatHint: "Les deux solutions séparées par « et » ou « ; »",
    placeholder: "Ex. -5/2 et 2",
    explanation: "Un produit est nul si l’un de ses facteurs est nul : x − 2 = 0 donne x = 2 et 2x + 5 = 0 donne x = −5/2.",
    trap: "Oublier le signe moins en résolvant 2x + 5 = 0.",
    unorderedPair: true,
  },
  {
    id: "algebre-05",
    theme: "algebre",
    chapter: "Signe d’un produit",
    prompt: "Sur quel intervalle le produit (x − 1)(x + 4) est-il strictement négatif ?",
    expectedAnswer: "]−4 ; 1[",
    acceptedAnswers: ["]−4 ; 1[", "-4 < x < 1"],
    formatHint: "Intervalle (ex. ]-4 ; 1[)",
    placeholder: "Ex. ]-4 ; 1[",
    explanation: "Le produit s’annule en −4 et 1, avec un coefficient dominant positif : il est strictement négatif entre ses racines, sur ]−4 ; 1[.",
    trap: "Fermer les crochets alors que l’inégalité demandée est stricte.",
  },
  {
    id: "algebre-06",
    theme: "algebre",
    chapter: "Réduction",
    prompt: "Développer et réduire 3(2x − 1) − 2(x + 4).",
    expectedAnswer: "4x − 11",
    acceptedAnswers: ["4x − 11", "-11 + 4x"],
    formatHint: "Expression réduite (ex. 4x - 11)",
    placeholder: "Ex. 4x - 11",
    explanation: "3(2x − 1) − 2(x + 4) = 6x − 3 − 2x − 8 = 4x − 11.",
    trap: "Oublier de distribuer le signe moins sur +4 et écrire +8 à la place de −8.",
  },
  {
    id: "algebre-07",
    theme: "algebre",
    chapter: "Inéquation du 1er degré",
    prompt: "Résoudre dans ℝ l’inéquation −2x + 5 ≤ 1.",
    expectedAnswer: "x ≥ 2",
    acceptedAnswers: ["x ≥ 2", "x >= 2", "2 <= x", "[2 ; +∞[", "[2 ; +inf[", "[2;+inf["],
    formatHint: "Inégalité ou intervalle (ex. x >= 2 ou [2 ; +inf[)",
    placeholder: "Ex. x >= 2",
    explanation: "−2x ≤ −4 ; en divisant par −2 < 0, on change le sens de l’inégalité, d’où x ≥ 2 (soit [2 ; +∞[).",
    trap: "Conserver le sens ≤ après avoir divisé par un nombre négatif.",
  },
  {
    id: "algebre-08",
    theme: "algebre",
    chapter: "Isolement d’une variable",
    prompt: "On a E = (a − b) / c avec c ≠ 0. Exprimer a en fonction de E, b et c.",
    expectedAnswer: "Ec + b",
    acceptedAnswers: [
      "Ec + b",
      "a = Ec + b",
      "cE + b",
      "a = cE + b",
      "b + Ec",
      "a = b + Ec",
      "b + cE",
      "a = b + cE",
      "E*c + b",
      "a = E*c + b",
      "c*E + b",
      "a = c*E + b",
      "b + E*c",
      "a = b + E*c",
    ],
    formatHint: "Expression littérale (ex. a = Ec + b)",
    placeholder: "Ex. Ec + b",
    explanation: "On multiplie les deux membres par c : Ec = a − b, puis on ajoute b : a = Ec + b.",
    trap: "Diviser E par c au lieu de multiplier par c.",
  },
  {
    id: "algebre-09",
    theme: "algebre",
    chapter: "Équation x² = a",
    prompt: "Déterminer les deux solutions réelles de l’équation x² = 9/4.",
    expectedAnswer: "−3/2 et 3/2",
    acceptedAnswers: ["−3/2 et 3/2", "−1,5 et 1,5", "−3/2 ; 3/2", "−1,5 ; 1,5"],
    formatHint: "Les deux solutions séparées par « et » ou « ; »",
    placeholder: "Ex. -3/2 et 3/2",
    explanation: "Comme 9/4 > 0, les deux solutions sont −√(9/4) = −3/2 et √(9/4) = 3/2.",
    trap: "Ne donner que la solution positive 3/2.",
    unorderedPair: true,
  },
  {
    id: "algebre-10",
    theme: "algebre",
    chapter: "Application numérique d’une formule",
    prompt: "L’énergie cinétique d’un mobile est donnée par E = (1/2)mv². Calculer E (en joules) pour m = 4 kg et v = 5 m/s.",
    expectedAnswer: "50",
    acceptedAnswers: ["50", "50 J", "E = 50", "E = 50 J"],
    formatHint: "Nombre entier (en joules)",
    placeholder: "Ex. 50",
    explanation: "E = (1/2) × 4 × 5² = 2 × 25 = 50 J.",
    trap: "Mettre tout le produit mv au carré au lieu de la seule vitesse v.",
  },
  {
    id: "proportions-01",
    theme: "proportions",
    chapter: "Pourcentage d’une quantité",
    prompt: "Calculer 15 % de 240.",
    expectedAnswer: "36",
    acceptedAnswers: ["36"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 36",
    explanation: "10 % de 240 vaut 24 et 5 % vaut 12 ; ainsi 15 % de 240 vaut 24 + 12 = 36.",
    trap: "Diviser par 15 au lieu de multiplier par 0,15.",
  },
  {
    id: "proportions-02",
    theme: "proportions",
    chapter: "Coefficient multiplicateur",
    prompt: "Quel coefficient multiplicateur correspond à une hausse de 12 % ?",
    expectedAnswer: "1,12",
    acceptedAnswers: ["1,12"],
    formatHint: "Nombre décimal",
    placeholder: "Ex. 1,12",
    explanation: "Une hausse de 12 % revient à multiplier par 1 + 12/100 = 1,12.",
    trap: "Confondre le taux 0,12 et le coefficient multiplicateur 1,12.",
  },
  {
    id: "proportions-03",
    theme: "proportions",
    chapter: "Évolutions successives",
    prompt: "Un prix subit une baisse de 20 % suivie d’une hausse de 20 %. Quel est le taux d’évolution global (en pourcentage, avec son signe) ?",
    expectedAnswer: "−4 %",
    acceptedAnswers: ["−4 %", "-4%", "-4", "baisse de 4 %", "baisse de 4%"],
    formatHint: "Pourcentage signé (ex. -4 %)",
    placeholder: "Ex. -4 %",
    explanation: "Le coefficient multiplicateur global vaut 0,8 × 1,2 = 0,96 = 1 − 0,04, soit une baisse de 4 % (−4 %).",
    trap: "Additionner −20 % et +20 % et conclure à une évolution nulle.",
  },
  {
    id: "proportions-04",
    theme: "proportions",
    chapter: "Valeur initiale",
    prompt: "Après une hausse de 25 %, un prix vaut 150 €. Quel était le prix initial (en euros) ?",
    expectedAnswer: "120 €",
    acceptedAnswers: ["120 €", "120"],
    formatHint: "Prix en euros (ex. 120 €)",
    placeholder: "Ex. 120 €",
    explanation: "Une hausse de 25 % correspond au coefficient 1,25 ; le prix initial est donc 150 ÷ 1,25 = 120 €.",
    trap: "Retirer 25 % de 150 € (qui donne 112,50 €) au lieu de diviser par 1,25.",
  },
  {
    id: "proportions-05",
    theme: "proportions",
    chapter: "Proportion de proportion",
    prompt: "Dans un groupe, 3/8 des personnes sont internes. Parmi elles, 40 % sont majeures. Quel pourcentage du groupe total est à la fois interne et majeur ?",
    expectedAnswer: "15 %",
    acceptedAnswers: ["15 %", "15%", "15", "0,15", "3/20"],
    formatHint: "Pourcentage (ex. 15 %)",
    placeholder: "Ex. 15 %",
    explanation: "On multiplie les proportions : (3/8) × 0,40 = 1,2 / 8 = 0,15, soit 15 %.",
    trap: "Additionner 3/8 et 40 %.",
  },
  {
    id: "proportions-06",
    theme: "proportions",
    chapter: "Points de pourcentage",
    prompt: "Un taux passe de 32 % à 38 %. De combien de points de pourcentage augmente-t-il ?",
    expectedAnswer: "6 points",
    acceptedAnswers: ["6 points", "6", "+6", "+6 points", "6 points de pourcentage"],
    formatHint: "Nombre de points (ex. 6 points)",
    placeholder: "Ex. 6 points",
    explanation: "L’écart absolu entre deux pourcentages s’exprime en points : 38 − 32 = 6 points de pourcentage.",
    trap: "Calculer le taux d’évolution relatif (6/32 = 18,75 %) au lieu de la différence.",
  },
  {
    id: "proportions-07",
    theme: "proportions",
    chapter: "Taux d’évolution",
    prompt: "Une quantité passe de 80 à 92. Quel est son taux d’évolution en pourcentage ?",
    expectedAnswer: "+15 %",
    acceptedAnswers: ["+15 %", "15 %", "15%", "+15%", "15", "+15"],
    formatHint: "Pourcentage (ex. +15 %)",
    placeholder: "Ex. +15 %",
    explanation: "(92 − 80) / 80 = 12 / 80 = 3 / 20 = 0,15, soit une hausse de 15 %.",
    trap: "Diviser l’écart 12 par la valeur finale 92 au lieu de la valeur initiale 80.",
  },
  {
    id: "proportions-08",
    theme: "proportions",
    chapter: "Évolution réciproque",
    prompt: "Après une baisse de 20 %, de quel pourcentage faut-il augmenter la nouvelle valeur pour retrouver exactement la valeur initiale ?",
    expectedAnswer: "+25 %",
    acceptedAnswers: ["+25 %", "25 %", "25%", "+25%", "25", "+25"],
    formatHint: "Pourcentage (ex. +25 %)",
    placeholder: "Ex. +25 %",
    explanation: "Le coefficient réciproque de 0,8 est 1 / 0,8 = 1,25 = 1 + 0,25, soit une hausse de 25 %.",
    trap: "Penser qu’une hausse de 20 % compense une baisse de 20 %.",
  },
  {
    id: "proportions-09",
    theme: "proportions",
    chapter: "Évolutions successives",
    prompt: "Une grandeur subit deux hausses successives de 10 %. Quel est le taux d’évolution global en pourcentage ?",
    expectedAnswer: "+21 %",
    acceptedAnswers: ["+21 %", "21 %", "21%", "+21%", "21", "+21"],
    formatHint: "Pourcentage (ex. +21 %)",
    placeholder: "Ex. +21 %",
    explanation: "Le coefficient multiplicateur global est 1,1 × 1,1 = 1,21 = 1 + 0,21, soit +21 %.",
    trap: "Additionner les deux taux (10 % + 10 % = 20 %).",
  },
  {
    id: "proportions-10",
    theme: "proportions",
    chapter: "Tout connaissant une partie",
    prompt: "Dans une classe, 12 élèves étudient l’italien, ce qui représente 40 % de la classe. Quel est l’effectif total de la classe ?",
    expectedAnswer: "30",
    acceptedAnswers: ["30", "30 élèves"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 30",
    explanation: "Si 40 % (soit 0,4) de l’effectif N vaut 12, alors N = 12 ÷ 0,4 = 120 ÷ 4 = 30 élèves.",
    trap: "Calculer 40 % de 12 au lieu de diviser 12 par 0,4.",
  },
  {
    id: "fonctions-01",
    theme: "fonctions",
    chapter: "Coefficient directeur",
    prompt: "Une droite passe par A(−1 ; 2) et B(3 ; 10). Quel est son coefficient directeur ?",
    expectedAnswer: "2",
    acceptedAnswers: ["2", "m = 2", "a = 2"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 2",
    explanation: "On divise la différence des ordonnées par celle des abscisses : (10 − 2) / (3 − (−1)) = 8 / 4 = 2.",
    trap: "Inverser numérateur et dénominateur ou oublier le double signe dans 3 − (−1).",
  },
  {
    id: "fonctions-02",
    theme: "fonctions",
    chapter: "Image par une fonction affine",
    prompt: "Soit f(x) = −3x + 4. Calculer l’image de 2 par f.",
    expectedAnswer: "−2",
    acceptedAnswers: ["−2", "-2", "f(2) = -2"],
    formatHint: "Nombre entier relatif",
    placeholder: "Ex. -2",
    explanation: "f(2) = −3 × 2 + 4 = −6 + 4 = −2.",
    trap: "Oublier le signe négatif devant 3 ou résoudre f(x) = 2.",
  },
  {
    id: "fonctions-03",
    theme: "fonctions",
    chapter: "Antécédent",
    prompt: "Soit f(x) = 4x − 7. Quel est l’antécédent de 5 par f ?",
    expectedAnswer: "3",
    acceptedAnswers: ["3", "x = 3"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 3",
    explanation: "On résout f(x) = 5, soit 4x − 7 = 5, d’où 4x = 12 et x = 3.",
    trap: "Calculer l’image f(5) = 13 au lieu de résoudre f(x) = 5.",
  },
  {
    id: "fonctions-04",
    theme: "fonctions",
    chapter: "Équation réduite d’une droite",
    prompt: "Déterminer l’équation réduite de la droite de coefficient directeur −2 passant par le point C(3 ; 1).",
    expectedAnswer: "y = −2x + 7",
    acceptedAnswers: ["y = −2x + 7", "y = 7 - 2x", "-2x + 7", "7 - 2x"],
    formatHint: "Équation de la forme y = mx + p",
    placeholder: "Ex. y = -2x + 7",
    explanation: "L’équation est y = −2x + p ; comme C(3 ; 1) appartient à la droite, 1 = −2 × 3 + p, donc p = 7 et y = −2x + 7.",
    trap: "Prendre directement l’ordonnée 1 du point C pour l’ordonnée à l’origine p.",
  },
  {
    id: "fonctions-05",
    theme: "fonctions",
    chapter: "Équation de courbe",
    prompt: "La courbe d’équation y = x² − 3x + 5 passe par le point M d’abscisse −2. Quelle est l’ordonnée de M ?",
    expectedAnswer: "15",
    acceptedAnswers: ["15", "y = 15"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 15",
    explanation: "Pour x = −2, y = (−2)² − 3 × (−2) + 5 = 4 + 6 + 5 = 15.",
    trap: "Écrire (−2)² = −4 ou −3 × (−2) = −6.",
  },
  {
    id: "fonctions-06",
    theme: "fonctions",
    chapter: "Zéros d’une fonction",
    prompt: "Quels sont les deux antécédents de 0 par la fonction f(x) = x² − 4 ?",
    expectedAnswer: "−2 et 2",
    acceptedAnswers: ["−2 et 2", "−2 ; 2"],
    formatHint: "Les deux réels séparés par « et » ou « ; »",
    placeholder: "Ex. -2 et 2",
    explanation: "x² − 4 = (x − 2)(x + 2) = 0 donne x = −2 ou x = 2.",
    trap: "Oublier la racine négative −2 ou confondre 2 et 4.",
    unorderedPair: true,
  },
  {
    id: "fonctions-07",
    theme: "fonctions",
    chapter: "Minimum d’une fonction",
    prompt: "Soit g(x) = 0,5(x − 3)² + 2 pour tout réel x. Quelle est la valeur minimale prise par g(x) ?",
    expectedAnswer: "2",
    acceptedAnswers: ["2"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 2",
    explanation: "Pour tout réel x, (x − 3)² ≥ 0 donc g(x) ≥ 2 ; ce minimum 2 est atteint en x = 3.",
    trap: "Répondre 3 (qui est l’abscisse où le minimum est atteint, pas la valeur minimale).",
  },
  {
    id: "fonctions-08",
    theme: "fonctions",
    chapter: "Signe d’une fonction affine",
    prompt: "Soit h(x) = −5x + 15. Résoudre dans ℝ l’inéquation h(x) > 0.",
    expectedAnswer: "x < 3",
    acceptedAnswers: ["x < 3", "3 > x", "]−∞ ; 3[", "]-inf ; 3["],
    formatHint: "Inégalité ou intervalle (ex. x < 3 ou ]-inf ; 3[)",
    placeholder: "Ex. x < 3",
    explanation: "−5x + 15 > 0 ⇔ −5x > −15 ⇔ x < 3 (on inverse le sens en divisant par −5 < 0).",
    trap: "Oublier d’inverser le sens de l’inégalité et répondre x > 3.",
  },
  {
    id: "geometrie-01",
    theme: "geometrie",
    chapter: "Théorème de Pythagore",
    prompt: "Le triangle ABC est rectangle en A, avec AB = 6 cm et AC = 8 cm. Calculer la longueur BC (en cm).",
    expectedAnswer: "10 cm",
    acceptedAnswers: ["10 cm", "10", "BC = 10", "BC = 10 cm"],
    formatHint: "Longueur en cm (ex. 10 cm)",
    placeholder: "Ex. 10 cm",
    explanation: "D’après le théorème de Pythagore, BC² = AB² + AC² = 36 + 64 = 100, donc BC = 10 cm.",
    trap: "Oublier de prendre la racine carrée et répondre 100.",
  },
  {
    id: "geometrie-02",
    theme: "geometrie",
    chapter: "Aire d’un triangle",
    prompt: "Un triangle a une base de 9 cm et une hauteur associée de 4 cm. Quelle est son aire (en cm²) ?",
    expectedAnswer: "18 cm²",
    acceptedAnswers: ["18 cm²", "18 cm^2", "18"],
    formatHint: "Aire en cm² (ex. 18 cm^2)",
    placeholder: "Ex. 18 cm²",
    explanation: "Aire = (base × hauteur) / 2 = (9 × 4) / 2 = 18 cm².",
    trap: "Oublier de diviser par 2 et calculer l’aire du rectangle (36 cm²).",
  },
  {
    id: "geometrie-03",
    theme: "geometrie",
    chapter: "Trigonométrie du triangle rectangle",
    prompt: "Dans le triangle RST rectangle en R, l’hypoténuse vaut ST = 10 cm et cos(Ŝ) = 0,6. Calculer la longueur RS (en cm).",
    expectedAnswer: "6 cm",
    acceptedAnswers: ["6 cm", "6", "RS = 6", "RS = 6 cm"],
    formatHint: "Longueur en cm (ex. 6 cm)",
    placeholder: "Ex. 6 cm",
    explanation: "Dans RST rectangle en R, cos(Ŝ) = RS / ST, donc RS = ST × cos(Ŝ) = 10 × 0,6 = 6 cm.",
    trap: "Diviser 10 par 0,6 au lieu de multiplier.",
  },
  {
    id: "statistiques-01",
    theme: "statistiques",
    chapter: "Moyenne",
    prompt: "Quelle est la moyenne de la série : 5 ; 7 ; 8 ; 10 ?",
    expectedAnswer: "7,5",
    acceptedAnswers: ["7,5", "15/2"],
    formatHint: "Nombre décimal",
    placeholder: "Ex. 7,5",
    explanation: "(5 + 7 + 8 + 10) / 4 = 30 / 4 = 7,5.",
    trap: "Oublier de diviser la somme 30 par l’effectif 4.",
  },
  {
    id: "statistiques-02",
    theme: "statistiques",
    chapter: "Moyenne pondérée",
    prompt: "Une note de 10 a pour coefficient 2 et une note de 16 a pour coefficient 1. Quelle est la moyenne pondérée ?",
    expectedAnswer: "12",
    acceptedAnswers: ["12"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 12",
    explanation: "(10 × 2 + 16 × 1) / (2 + 1) = 36 / 3 = 12.",
    trap: "Calculer la moyenne simple (10 + 16) / 2 = 13 sans tenir compte des coefficients.",
  },
  {
    id: "statistiques-03",
    theme: "statistiques",
    chapter: "Médiane",
    prompt: "Quelle est la médiane de la série ordonnée : 2 ; 4 ; 4 ; 7 ; 9 ?",
    expectedAnswer: "4",
    acceptedAnswers: ["4"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 4",
    explanation: "La série compte 5 valeurs ordonnées : la médiane est la 3e valeur, soit 4.",
    trap: "Calculer la moyenne (5,2) à la place de la médiane.",
  },
  {
    id: "statistiques-04",
    theme: "statistiques",
    chapter: "Boîte à moustaches et quartiles",
    prompt: "Sur une boîte à moustaches, le premier quartile vaut Q₁ = 14 et le troisième quartile vaut Q₃ = 23. Quel est l’écart interquartile ?",
    expectedAnswer: "9",
    acceptedAnswers: ["9"],
    formatHint: "Nombre entier",
    placeholder: "Ex. 9",
    explanation: "L’écart interquartile est égal à Q₃ − Q₁ = 23 − 14 = 9.",
    trap: "Calculer la moyenne de Q₁ et Q₃ au lieu de leur différence.",
  },
  {
    id: "probabilites-01",
    theme: "probabilites",
    chapter: "Évènement contraire",
    prompt: "Si P(A) = 0,27, calculer la probabilité de l’évènement contraire Ā.",
    expectedAnswer: "0,73",
    acceptedAnswers: ["0,73", "73/100"],
    formatHint: "Nombre décimal",
    placeholder: "Ex. 0,73",
    explanation: "P(Ā) = 1 − P(A) = 1 − 0,27 = 0,73.",
    trap: "Oublier la retenue en calculant 1 − 0,27 et répondre 0,83.",
  },
  {
    id: "probabilites-02",
    theme: "probabilites",
    chapter: "Équiprobabilité",
    prompt: "Une urne contient 5 boules bleues et 15 boules rouges indiscernables au toucher. Quelle est la probabilité de tirer une boule bleue ?",
    expectedAnswer: "1/4",
    acceptedAnswers: ["1/4", "0,25", "25 %", "25%"],
    formatHint: "Fraction irréductible ou nombre décimal",
    placeholder: "Ex. 1/4 ou 0,25",
    explanation: "L’urne contient 5 + 15 = 20 boules au total : la probabilité vaut 5/20 = 1/4 = 0,25.",
    trap: "Diviser 5 par 15 (le nombre de boules rouges) au lieu de diviser par l’effectif total 20.",
  },
  {
    id: "probabilites-03",
    theme: "probabilites",
    chapter: "Intersection et conditionnement",
    prompt: "On sait que P(A) = 0,4 et que la probabilité de B sachant A vaut 0,5. Calculer P(A ∩ B).",
    expectedAnswer: "0,2",
    acceptedAnswers: ["0,2", "0,20", "1/5"],
    formatHint: "Nombre décimal ou fraction irréductible",
    placeholder: "Ex. 0,2",
    explanation: "On multiplie P(A) par la probabilité de B sachant A : P(A ∩ B) = 0,4 × 0,5 = 0,2.",
    trap: "Additionner les deux probabilités au lieu de les multiplier.",
  },
  {
    id: "probabilites-04",
    theme: "probabilites",
    chapter: "Probabilité conditionnelle (tableau)",
    prompt: "Parmi 30 élèves pratiquant un sport, 18 font aussi de la musique. On choisit au hasard un élève parmi ces 30 sportifs. Quelle est la probabilité qu’il fasse de la musique ?",
    expectedAnswer: "0,6",
    acceptedAnswers: ["0,6", "3/5", "60 %", "60%"],
    formatHint: "Nombre décimal ou fraction irréductible",
    placeholder: "Ex. 0,6 ou 3/5",
    explanation: "Dans la sous-population des 30 sportifs, 18 font de la musique : la probabilité vaut 18/30 = 3/5 = 0,6.",
    trap: "Garder 18 comme résultat alors qu’une probabilité est comprise entre 0 et 1.",
  },
  {
    id: "probabilites-05",
    theme: "probabilites",
    chapter: "Arbre pondéré et probabilités totales",
    prompt: "Dans un arbre pondéré, P(A) = 0,6, la probabilité de B sachant A vaut 0,2 et la probabilité de B sachant Ā vaut 0,5. Calculer P(B).",
    expectedAnswer: "0,32",
    acceptedAnswers: ["0,32", "8/25"],
    formatHint: "Nombre décimal ou fraction irréductible",
    placeholder: "Ex. 0,32",
    explanation: "P(Ā) = 1 − 0,6 = 0,4 ; par la formule des probabilités totales, P(B) = 0,6 × 0,2 + 0,4 × 0,5 = 0,12 + 0,20 = 0,32.",
    trap: "Ne retenir que le premier chemin 0,6 × 0,2 = 0,12 ou additionner 0,2 et 0,5.",
  },
];
