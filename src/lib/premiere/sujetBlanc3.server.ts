import "server-only";
import type { MathInline, MathSegment } from "@/lib/premiere/guidedExerciseTypes";
import type { PremiereMockExam } from "@/lib/premiere/mockExamTypes";

const strong = (text: string): MathSegment => ({ kind: "strong", text });
const em = (text: string): MathSegment => ({ kind: "em", text });
const code = (text: string): MathSegment => ({ kind: "code", text });
const sup = (base: string, exp: string): MathSegment => ({ kind: "sup", base, exp });
const sub = (base: string, subVal: string | MathInline): MathSegment => ({
  kind: "sub",
  base,
  sub: subVal,
});
const frac = (num: MathInline, den: MathInline): MathSegment => ({
  kind: "frac",
  num,
  den,
});
const vec = (label: string): MathSegment => ({ kind: "vec", label });
const sqrt = (content: MathInline): MathSegment => ({ kind: "sqrt", content });

// Raccourcis de notation (écriture à l'écran, sans LaTeX brut).
const pif = (num: string, den: string): MathSegment => frac([`${num}π`], [den]);
const sqrt2over2: MathSegment = frac([sqrt(["2"])], ["2"]);
const sqrt3over2: MathSegment = frac([sqrt(["3"])], ["2"]);
const expMinusX: MathSegment = sup("e", "−x");
const u = (index: string): MathSegment => sub("u", index);
const v = (index: string): MathSegment => sub("v", index);

const SEUIL_COMPLETE = [
  "def seuil():",
  "    n = 0",
  "    u = 40",
  "    while u <= 79:",
  "        u = 0.5 * u + 40",
  "        n = n + 1",
  "    return n",
].join("\n");

const SEUIL_A_COMPLETER = [
  "def seuil():",
  "    n = 0",
  "    u = 40",
  "    while ...:",
  "        u = ...",
  "        n = n + 1",
  "    return n",
].join("\n");

const SUJET_BLANC_3: PremiereMockExam = {
  id: "sujet-blanc-3",
  number: 3,
  title: "Sujet blanc n° 3 — Épreuve anticipée de mathématiques (Format 2027)",
  subtitle: "Première générale — Enseignement de spécialité mathématiques",
  authorship:
    "Sujet blanc original SprintMaths — repère de barème non officiel — conçu par un professeur de mathématiques",
  examInfo: {
    targetExam:
      "épreuve écrite anticipée de mathématiques de fin de Première (lundi 21 juin 2027, 8 h – 10 h, session du baccalauréat 2028).",
    officialTexts:
      "note de service du 11 septembre 2026 (NOR : MENE2622640N, BO spécial n° 4 du 17 septembre 2026) et programme de spécialité mathématiques de Première (NOR : MENE2602917A, BO n° 14 du 2 avril 2026).",
    duration: "2 heures",
    coefficient: "2",
    calculator: "interdite pendant toute l’épreuve.",
    part1Summary:
      "Première partie — réponses courtes : 6 points (12 questions à 0,5 point, barème indicatif SprintMaths). Aucune justification n’est demandée : seule la réponse est évaluée.",
    part2Summary:
      "Seconde partie : 14 points = 12 points de mathématiques (trois exercices indépendants de 4 points chacun, barème indicatif SprintMaths) + 2 points de maîtrise de la langue.",
    languageNote:
      "Les 2 points de maîtrise de la langue sont compris dans les 20 points (ce n’est pas un bonus) et sont évalués une seule fois, sur la seconde partie (voir « Barème indicatif et règle de non-double-comptage »).",
    writingInstruction:
      "En seconde partie, justifier chaque réponse par des phrases complètes ; un résultat sans justification ne rapporte pas tous les points.",
    sprintMathsNote:
      "Mention : sujet blanc original SprintMaths — repère de barème non officiel. Ni le BO ni un texte national ne fixent le détail de ce barème. Repères SprintMaths (non fixés par le BO). Le nombre de questions de la première partie, leur répartition (0,5 point chacune ici) et la durée conseillée de chaque partie sont des choix d’entraînement. Conseil de gestion du temps : environ 25 minutes pour la première partie, puis 1 h 35 pour la seconde, relecture comprise.",
  },
  part1: {
    title: "Première partie — Réponses courtes",
    pointsLabel: "6 points",
    instruction:
      "Écrire directement la réponse, sous la forme demandée. Aucune justification n’est demandée. Calculatrice interdite.",
    correctionIntro:
      "Le jour de l’épreuve, seule la réponse est évaluée (appréciation binaire : 0,5 ou 0). Les calculs ci-dessous servent à l’entraînement. Toute écriture équivalente correcte est acceptée (fraction non simplifiée exclue lorsque l’énoncé demande une fraction irréductible).",
    questions: [
      {
        number: 1,
        pointsLabel: "0,5 pt",
        statement: [
          "Calculer ",
          frac(["3"], ["4"]),
          " ÷ ",
          frac(["9"], ["10"]),
          " et donner le résultat sous forme de fraction irréductible.",
        ],
        expectedAnswer: [frac(["5"], ["6"])],
        calculation: [
          frac(["3"], ["4"]),
          " ÷ ",
          frac(["9"], ["10"]),
          " = ",
          frac(["3"], ["4"]),
          " × ",
          frac(["10"], ["9"]),
          " = ",
          frac(["30"], ["36"]),
          " = ",
          frac(["5"], ["6"]),
        ],
        commonError: [
          "Multiplier par ",
          frac(["9"], ["10"]),
          " au lieu de son inverse (on trouve ",
          frac(["27"], ["40"]),
          ").",
        ],
      },
      {
        number: 2,
        pointsLabel: "0,5 pt",
        statement: [
          "Donner l’écriture décimale du nombre ",
          frac(
            ["(3 × ", sup("10", "−2"), ") × (8 × ", sup("10", "4"), ")"],
            ["4 × ", sup("10", "3")],
          ),
          ".",
        ],
        expectedAnswer: ["0,6"],
        calculation: [
          "Numérateur : 3 × 8 = 24 et ",
          sup("10", "−2"),
          " × ",
          sup("10", "4"),
          " = ",
          sup("10", "2"),
          ", soit 24 × ",
          sup("10", "2"),
          ". Puis ",
          frac(["24 × ", sup("10", "2")], ["4 × ", sup("10", "3")]),
          " = 6 × ",
          sup("10", "−1"),
          " = 0,6",
        ],
        commonError: [
          "Écrire ",
          sup("10", "2"),
          " ÷ ",
          sup("10", "3"),
          " = ",
          sup("10", "1"),
          " ; oublier de diviser 24 par 4.",
        ],
      },
      {
        number: 3,
        pointsLabel: "0,5 pt",
        statement: [
          "Après une hausse de 25 %, le prix d’un article est de 90 euros. Quel était son prix avant la hausse ?",
        ],
        expectedAnswer: ["72 euros"],
        calculation: [
          "1,25 × p = 90, donc p = ",
          frac(["90"], ["1,25"]),
          " = 72",
        ],
        commonError: ["Retirer 25 % de 90 (on trouve 67,50)."],
      },
      {
        number: 4,
        pointsLabel: "0,5 pt",
        statement: [
          "Un robinet remplit un bassin à raison de 12 litres par minute. Combien de temps faut-il pour remplir un bassin de 1,8 ",
          sup("m", "3"),
          " ? Donner la réponse en heures et minutes.",
        ],
        expectedAnswer: ["2 h 30 min"],
        calculation: [
          "1,8 ",
          sup("m", "3"),
          " = 1 800 L ; 1 800 ÷ 12 = 150 min, soit 2 h 30 min",
        ],
        commonError: [
          "Utiliser 1 ",
          sup("m", "3"),
          " = 100 L ; répondre 150 h.",
        ],
      },
      {
        number: 5,
        pointsLabel: "0,5 pt",
        statement: [
          "Développer et réduire l’expression ",
          sup("(x + 4)", "2"),
          " − ",
          sup("(x − 4)", "2"),
          ".",
        ],
        expectedAnswer: ["16x"],
        calculation: [
          "(",
          sup("x", "2"),
          " + 8x + 16) − (",
          sup("x", "2"),
          " − 8x + 16) = 16x. Ou : ",
          sup("a", "2"),
          " − ",
          sup("b", "2"),
          " = (a − b)(a + b) avec a = x + 4 et b = x − 4 donne 8 × 2x",
        ],
        commonError: [
          "Oublier le signe moins devant la deuxième parenthèse ; écrire ",
          sup("(x + 4)", "2"),
          " = ",
          sup("x", "2"),
          " + 16.",
        ],
      },
      {
        number: 6,
        pointsLabel: "0,5 pt",
        statement: [
          "Factoriser l’expression ",
          sup("(2x + 1)", "2"),
          " − 9.",
        ],
        expectedAnswer: ["(2x − 2)(2x + 4), soit 4(x − 1)(x + 2)"],
        calculation: [
          sup("(2x + 1)", "2"),
          " − ",
          sup("3", "2"),
          " = (2x + 1 − 3)(2x + 1 + 3) (identité ",
          sup("a", "2"),
          " − ",
          sup("b", "2"),
          ")",
        ],
        commonError: [
          "Écrire (2x + 1 − 9)(…) ; développer au lieu de factoriser.",
        ],
      },
      {
        number: 7,
        pointsLabel: "0,5 pt",
        statement: [
          "Résoudre dans ℝ l’équation ",
          sup("x", "2"),
          " − 3x − 10 = 0.",
        ],
        expectedAnswer: ["x = −2 ou x = 5"],
        calculation: [
          "Δ = ",
          sup("(−3)", "2"),
          " − 4 × 1 × (−10) = 49, d’où x = ",
          frac(["3 − 7"], ["2"]),
          " = −2 ou x = ",
          frac(["3 + 7"], ["2"]),
          " = 5 (ou (x − 5)(x + 2) = 0)",
        ],
        commonError: [
          "Erreur de signe sur −b ou sur −4ac ; ne donner qu’une solution.",
        ],
      },
      {
        number: 8,
        pointsLabel: "0,5 pt",
        statement: [
          "La moyenne de 5 notes est égale à 12. On ajoute une sixième note, égale à 18. Quelle est la nouvelle moyenne ?",
        ],
        expectedAnswer: ["13"],
        calculation: [
          "Somme des 5 notes : 5 × 12 = 60 ; nouvelle somme 60 + 18 = 78 ; ",
          frac(["78"], ["6"]),
          " = 13",
        ],
        commonError: ["Faire la moyenne de 12 et de 18 (on trouve 15)."],
      },
      {
        number: 9,
        pointsLabel: "0,5 pt",
        statement: [
          "On considère la fonction f définie sur ℝ par f(x) = ",
          sup("x", "3"),
          " − 4",
          sup("x", "2"),
          " + 1. Calculer le nombre dérivé f’(2).",
        ],
        expectedAnswer: ["−4"],
        calculation: [
          "f’(x) = 3",
          sup("x", "2"),
          " − 8x, donc f’(2) = 3 × 4 − 16 = −4",
        ],
        commonError: [
          "Calculer f(2) = −7 ; dériver ",
          sup("x", "3"),
          " en 3x.",
        ],
      },
      {
        number: 10,
        pointsLabel: "0,5 pt",
        statement: [
          "La suite (",
          sub("a", "n"),
          ") est arithmétique de premier terme ",
          sub("a", "0"),
          " = 7 et de raison −3. Calculer ",
          sub("a", "10"),
          ".",
        ],
        expectedAnswer: ["−23"],
        calculation: [
          sub("a", "10"),
          " = ",
          sub("a", "0"),
          " + 10 × (−3) = 7 − 30 = −23",
        ],
        commonError: [
          "Utiliser ",
          sub("a", "10"),
          " = ",
          sub("a", "0"),
          " + 11r ou oublier le signe de la raison.",
        ],
      },
      {
        number: 11,
        pointsLabel: "0,5 pt",
        statement: [
          "Donner la mesure principale, c’est-à-dire l’unique mesure appartenant à l’intervalle ]−π ; π], de l’angle de mesure ",
          pif("13", "3"),
          " radians.",
        ],
        expectedAnswer: [pif("", "3")],
        calculation: [
          pif("13", "3"),
          " = ",
          frac(["π"], ["3"]),
          " + 4π et ",
          frac(["π"], ["3"]),
          " ∈ ]−π ; π]",
        ],
        commonError: [
          "Soustraire un seul tour (",
          pif("7", "3"),
          ", qui n’est pas dans l’intervalle).",
        ],
      },
      {
        number: 12,
        pointsLabel: "0,5 pt",
        statement: [
          "Deux évènements A et B sont indépendants, avec P(A) = 0,7 et P(B) = 0,4. Calculer P(A ∪ B).",
        ],
        expectedAnswer: ["0,82"],
        calculation: [
          "Évènements indépendants : P(A ∩ B) = 0,7 × 0,4 = 0,28 ; P(A ∪ B) = 0,7 + 0,4 − 0,28 = 0,82",
        ],
        commonError: [
          "Additionner sans retrancher P(A ∩ B) (on trouve 1,1, impossible).",
        ],
      },
    ],
  },
  part2: {
    title: "Seconde partie — Exercices",
    pointsLabel: "14 points : 12 points de mathématiques + 2 points de maîtrise de la langue",
    instruction:
      "Les trois exercices sont indépendants. Justifier chaque réponse par des phrases complètes, avec le vocabulaire mathématique approprié. Calculatrice interdite.",
    exercises: [
      // ───────────────────────── Exercice 1 ─────────────────────────
      {
        id: "exercice-1",
        number: 1,
        title: "Cercle trigonométrique, équation et inéquation trigonométriques",
        pointsLabel: "4 points",
        context: [
          {
            type: "paragraph",
            content: [
              "Le plan est muni d’un repère orthonormé (O ; ",
              vec("ı"),
              ", ",
              vec("ȷ"),
              "). On note 𝒞 le cercle trigonométrique, de centre O et de rayon 1.",
            ],
          },
        ],
        questions: [
          {
            number: 1,
            pointsLabel: "1 pt",
            statementLead: [
              {
                type: "paragraph",
                content: [strong("Partie A — Valeurs remarquables et symétries")],
              },
            ],
            statement: [
              "Donner les valeurs exactes de cos(",
              pif("5", "6"),
              "), sin(",
              pif("5", "6"),
              "), cos(−",
              frac(["π"], ["4"]),
              ") et sin(−",
              frac(["π"], ["4"]),
              "). On pourra s’aider d’une figure.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Pour ",
                  pif("5", "6"),
                  " : on a ",
                  pif("5", "6"),
                  " = π − ",
                  frac(["π"], ["6"]),
                  ". Le point du cercle associé à ",
                  pif("5", "6"),
                  " est le symétrique, par rapport à l’axe des ordonnées, du point associé à ",
                  frac(["π"], ["6"]),
                  ", de coordonnées (",
                  sqrt3over2,
                  " ; ",
                  frac(["1"], ["2"]),
                  "). Donc",
                ],
              },
              {
                type: "formula",
                content: [
                  "cos(",
                  pif("5", "6"),
                  ") = −",
                  sqrt3over2,
                  " et sin(",
                  pif("5", "6"),
                  ") = ",
                  frac(["1"], ["2"]),
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Pour −",
                  frac(["π"], ["4"]),
                  " : le point associé à −",
                  frac(["π"], ["4"]),
                  " est le symétrique, par rapport à l’axe des abscisses, du point associé à ",
                  frac(["π"], ["4"]),
                  ", de coordonnées (",
                  sqrt2over2,
                  " ; ",
                  sqrt2over2,
                  "). Donc",
                ],
              },
              {
                type: "formula",
                content: [
                  "cos(−",
                  frac(["π"], ["4"]),
                  ") = ",
                  sqrt2over2,
                  " et sin(−",
                  frac(["π"], ["4"]),
                  ") = −",
                  sqrt2over2,
                  ".",
                ],
              },
            ],
            bareme: [
              "0,25 par valeur exacte (justification par une figure ou une symétrie attendue).",
            ],
            commonError: [
              "confondre cos et sin (abscisse et ordonnée) ; oublier le signe moins de cos(",
              pif("5", "6"),
              ") ; écrire ",
              frac(["1"], ["2"]),
              " pour cos(",
              frac(["π"], ["4"]),
              ").",
            ],
          },
          {
            number: 2,
            pointsLabel: "1 pt",
            statement: [
              "Soit x un réel de l’intervalle [",
              frac(["π"], ["2"]),
              " ; π] tel que sin(x) = ",
              frac(["4"], ["5"]),
              ". Déterminer cos(x), en justifiant le signe, puis en déduire les valeurs de cos(π − x) et de sin(x + π).",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Pour tout réel x, ",
                  sup("cos", "2"),
                  "(x) + ",
                  sup("sin", "2"),
                  "(x) = 1, donc ",
                  sup("cos", "2"),
                  "(x) = 1 − (",
                  frac(["4"], ["5"]),
                  ")² = 1 − ",
                  frac(["16"], ["25"]),
                  " = ",
                  frac(["9"], ["25"]),
                  ". Ainsi cos(x) = ",
                  frac(["3"], ["5"]),
                  " ou cos(x) = −",
                  frac(["3"], ["5"]),
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Comme x ∈ [",
                  frac(["π"], ["2"]),
                  " ; π], le point du cercle associé à x est situé à gauche de l’axe des ordonnées (ou sur celui-ci), donc cos(x) ⩽ 0 : ",
                  strong("cos(x) = −"),
                  frac(["3"], ["5"]),
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Les angles π − x et x donnent des points symétriques par rapport à l’axe des ordonnées : cos(π − x) = −cos(x) = ",
                  frac(["3"], ["5"]),
                  ". Les angles x + π et x donnent des points symétriques par rapport à O : sin(x + π) = −sin(x) = −",
                  frac(["4"], ["5"]),
                  ".",
                ],
              },
            ],
            bareme: [
              "cos² + sin² = 1 et calcul de cos²(x), 0,25 ; choix du signe justifié, 0,25 ; chacune des deux valeurs déduites, 0,25.",
            ],
            commonError: [
              "garder les deux valeurs ±",
              frac(["3"], ["5"]),
              " sans justifier le signe ; écrire cos(π − x) = cos(x) ; confondre sin(x + π) = −sin(x) avec sin(x + π) = sin(x).",
            ],
          },
          {
            number: 3,
            pointsLabel: "1 pt",
            statement: [
              "Résoudre dans l’intervalle ]−π ; π] l’équation 2cos(x) + ",
              sqrt(["3"]),
              " = 0.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "2cos(x) + ",
                  sqrt(["3"]),
                  " = 0 ⇔ cos(x) = −",
                  sqrt3over2,
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "On sait que cos(",
                  pif("5", "6"),
                  ") = −",
                  sqrt3over2,
                  " (question 1). Sur ]−π ; π], les points du cercle d’abscisse −",
                  sqrt3over2,
                  " sont au nombre de deux, symétriques par rapport à l’axe des abscisses : ils sont associés à ",
                  pif("5", "6"),
                  " et à −",
                  pif("5", "6"),
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "L’ensemble des solutions est {−",
                  pif("5", "6"),
                  " ; ",
                  pif("5", "6"),
                  "}.",
                ],
              },
            ],
            bareme: [
              "mise sous la forme cos(x) = −",
              frac([sqrt(["3"])], ["2"]),
              ", 0,25 ; première solution, 0,25 ; seconde solution (symétrie), 0,25 ; conclusion, 0,25.",
            ],
            commonError: [
              "ne donner que ",
              pif("5", "6"),
              " ; répondre ",
              frac(["π"], ["6"]),
              " ou ",
              pif("7", "6"),
              " (qui n’est pas dans l’intervalle demandé).",
            ],
          },
          {
            number: 4,
            pointsLabel: "1 pt",
            statementLead: [
              {
                type: "paragraph",
                content: [strong("Partie B — Une cabine de grande roue")],
              },
              {
                type: "paragraph",
                content: [
                  "Une grande roue de rayon 10 mètres tourne dans le sens direct (sens inverse des aiguilles d’une montre) autour de son centre O. Au départ, une cabine se trouve au point A, situé à la même hauteur que O, à droite de O. Après avoir tourné d’un angle de x radians, avec x ∈ [0 ; 2π], la cabine se trouve à l’altitude 10 sin(x) mètres par rapport au centre O (altitude positive au-dessus de O).",
                ],
              },
            ],
            statement: [
              "Résoudre dans [0 ; 2π] l’inéquation 10 sin(x) ⩾ 5",
              sqrt(["2"]),
              ". Quelle fraction d’un tour complet la cabine passe-t-elle à au moins 5",
              sqrt(["2"]),
              " mètres au-dessus du centre ?",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "10 sin(x) ⩾ 5",
                  sqrt(["2"]),
                  " ⇔ sin(x) ⩾ ",
                  sqrt2over2,
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Sur le cercle trigonométrique, les points d’ordonnée ",
                  sqrt2over2,
                  " sont associés à ",
                  frac(["π"], ["4"]),
                  " et à π − ",
                  frac(["π"], ["4"]),
                  " = ",
                  pif("3", "4"),
                  ". Pour x ∈ [0 ; 2π], les points d’ordonnée supérieure ou égale à ",
                  sqrt2over2,
                  " forment l’arc situé entre ces deux points, donc l’ensemble des solutions est [",
                  frac(["π"], ["4"]),
                  " ; ",
                  pif("3", "4"),
                  "].",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "La longueur de cet intervalle est ",
                  pif("3", "4"),
                  " − ",
                  frac(["π"], ["4"]),
                  " = ",
                  frac(["π"], ["2"]),
                  ", et un tour complet correspond à 2π : la cabine passe ",
                  frac([frac(["π"], ["2"])], ["2π"]),
                  " = ",
                  frac(["1"], ["4"]),
                  " ",
                  strong("d’un tour"),
                  " à au moins 5",
                  sqrt(["2"]),
                  " mètres au-dessus du centre.",
                ],
              },
            ],
            bareme: [
              "simplification de l’inéquation, 0,25 ; bornes ",
              frac(["π"], ["4"]),
              " et ",
              pif("3", "4"),
              ", 0,25 ; intervalle (sens de l’inégalité) justifié, 0,25 ; fraction de tour, 0,25.",
            ],
            commonError: [
              "répondre [0 ; ",
              pif("3", "4"),
              "] ou [",
              frac(["π"], ["4"]),
              " ; ",
              pif("7", "4"),
              "] ; oublier de diviser par 2π pour la fraction de tour.",
            ],
          },
        ],
      },
      // ───────────────────────── Exercice 2 ─────────────────────────
      {
        id: "exercice-2",
        number: 2,
        title: "Suites numériques et algorithme Python : un traitement médical",
        pointsLabel: "4 points",
        context: [
          {
            type: "paragraph",
            content: [
              "Un patient suit un traitement : il prend chaque matin un comprimé contenant 40 mg d’un principe actif. Pendant les 24 heures qui suivent une prise, l’organisme élimine 50 % de la quantité de principe actif présente dans le sang.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Pour tout entier naturel n, on note ",
              u("n"),
              " la quantité de principe actif (en mg) présente dans le sang ",
              strong("juste après la prise du (n + 1)-ième comprimé"),
              ". Ainsi, ",
              u("0"),
              " = 40 correspond à la première prise.",
            ],
          },
        ],
        questions: [
          {
            number: 1,
            pointsLabel: "0,75 pt",
            statement: [
              "Justifier que, pour tout entier naturel n, ",
              u("n + 1"),
              " = 0,5 ",
              u("n"),
              " + 40. Calculer ",
              u("1"),
              " et ",
              u("2"),
              ".",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Pendant les 24 heures qui suivent la prise, 50 % de la quantité présente est éliminée : il en reste 50 %, soit 0,5 ",
                  u("n"),
                  " juste avant la prise suivante. Le nouveau comprimé ajoute 40 mg. Donc ",
                  u("n + 1"),
                  " = 0,5 ",
                  u("n"),
                  " + 40.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  u("1"),
                  " = 0,5 × 40 + 40 = 60 et ",
                  u("2"),
                  " = 0,5 × 60 + 40 = 70.",
                ],
              },
            ],
            bareme: [
              "justification du coefficient 0,5 et de l’ajout de 40, 0,5 ; calcul de ",
              u("1"),
              " et ",
              u("2"),
              ", 0,25.",
            ],
            commonError: [
              "écrire ",
              u("n + 1"),
              " = 0,5 (",
              u("n"),
              " + 40) ou ",
              u("n + 1"),
              " = 1,5 ",
              u("n"),
              " + 40 (confusion entre « éliminer 50 % » et « augmenter de 50 % »).",
            ],
          },
          {
            number: 2,
            pointsLabel: "1 pt",
            statement: [
              "On définit la suite (",
              v("n"),
              ") par ",
              v("n"),
              " = ",
              u("n"),
              " − 80 pour tout entier naturel n. Calculer ",
              v("0"),
              " et démontrer que la suite (",
              v("n"),
              ") est géométrique ; préciser sa raison.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  v("0"),
                  " = ",
                  u("0"),
                  " − 80 = 40 − 80 = −40.",
                ],
              },
              {
                type: "paragraph",
                content: ["Pour tout entier naturel n :"],
              },
              {
                type: "formula",
                content: [
                  v("n + 1"),
                  " = ",
                  u("n + 1"),
                  " − 80 = 0,5 ",
                  u("n"),
                  " + 40 − 80 = 0,5 ",
                  u("n"),
                  " − 40 = 0,5 (",
                  u("n"),
                  " − 80) = 0,5 ",
                  v("n"),
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "La suite (",
                  v("n"),
                  ") est donc ",
                  strong("géométrique de raison 0,5"),
                  " et de premier terme ",
                  v("0"),
                  " = −40.",
                ],
              },
            ],
            bareme: [
              v("0"),
              ", 0,25 ; calcul de ",
              v("n + 1"),
              " en fonction de ",
              u("n"),
              ", 0,25 ; factorisation 0,5 (",
              u("n"),
              " − 80) = 0,5 ",
              v("n"),
              ", 0,25 ; conclusion (nature, raison), 0,25.",
            ],
            commonError: [
              "se contenter de vérifier ",
              frac([v("1")], [v("0")]),
              " = ",
              frac([v("2")], [v("1")]),
              " sur les premiers termes ; une vérification sur deux valeurs ne démontre pas le résultat pour tout n.",
            ],
          },
          {
            number: 3,
            pointsLabel: "1 pt",
            statement: [
              "Exprimer ",
              v("n"),
              ", puis ",
              u("n"),
              ", en fonction de n. Démontrer que, pour tout entier naturel n, ",
              u("n"),
              " < 80, puis que la suite (",
              u("n"),
              ") est strictement croissante. Que peut-on conjecturer sur l’évolution de la quantité de principe actif lorsque n devient très grand ?",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Pour tout entier naturel n : ",
                  v("n"),
                  " = −40 × ",
                  sup("0,5", "n"),
                  ", donc ",
                  u("n"),
                  " = ",
                  v("n"),
                  " + 80 = 80 − 40 × ",
                  sup("0,5", "n"),
                  ".",
                ],
              },
              {
                type: "note",
                tone: "control",
                label: "Contrôle",
                content: [
                  u("2"),
                  " = 80 − 40 × 0,25 = 70, ce qui correspond à la question 1.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Comme ",
                  sup("0,5", "n"),
                  " > 0, on a 40 × ",
                  sup("0,5", "n"),
                  " > 0, donc ",
                  u("n"),
                  " < 80 pour tout n : le seuil de 80 mg n’est jamais atteint.",
                ],
              },
              {
                type: "formula",
                content: [
                  u("n + 1"),
                  " − ",
                  u("n"),
                  " = (80 − 40 × ",
                  sup("0,5", "n + 1"),
                  ") − (80 − 40 × ",
                  sup("0,5", "n"),
                  ") = 40 × ",
                  sup("0,5", "n"),
                  " (1 − 0,5) = 20 × ",
                  sup("0,5", "n"),
                  " > 0.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "La suite (",
                  u("n"),
                  ") est ",
                  strong("strictement croissante"),
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  em("Conjecture : "),
                  "la quantité augmente à chaque prise en se rapprochant de 80 mg, sans jamais l’atteindre ni la dépasser.",
                ],
              },
            ],
            bareme: [
              v("n"),
              " et ",
              u("n"),
              ", 0,25 ; ",
              u("n"),
              " < 80 justifié, 0,25 ; sens de variation justifié, 0,25 ; conjecture, 0,25.",
            ],
            commonError: [
              "écrire ",
              u("n"),
              " = −40 × ",
              sup("0,5", "n"),
              " (oubli du +80) ; conclure « croissante » parce que ",
              v("n"),
              " est croissante sans le justifier ; conjecturer que ",
              u("n"),
              " tend vers 0 parce que ",
              sup("0,5", "n"),
              " tend vers 0.",
            ],
          },
          {
            number: 4,
            pointsLabel: "1,25 pt",
            statement: [
              "Le médecin souhaite savoir à partir de quelle prise la quantité de principe actif, juste après la prise, devient ",
              strong("strictement supérieure à 79 mg"),
              ". On considère la fonction Python incomplète ci-dessous :",
            ],
            statementBlocks: [
              {
                type: "code",
                language: "python",
                label: "Fonction Python à compléter",
                code: SEUIL_A_COMPLETER,
              },
              {
                type: "list",
                items: [
                  [
                    strong("a)"),
                    " Recopier et compléter les deux lignes comportant ",
                    code("..."),
                    ".",
                  ],
                  [
                    strong("b)"),
                    " Dresser un tableau de suivi des variables ",
                    code("n"),
                    " et ",
                    code("u"),
                    " et déterminer, sans calculatrice, la valeur renvoyée par ",
                    code("seuil()"),
                    ".",
                  ],
                  [strong("c)"), " Interpréter ce résultat dans le contexte de l’exercice."],
                ],
              },
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  strong("a)"),
                  " On continue tant que la quantité n’est pas strictement supérieure à 79 : la condition est ",
                  code("u <= 79"),
                  ", et la mise à jour est ",
                  code("u = 0.5 * u + 40"),
                  " :",
                ],
              },
              {
                type: "code",
                language: "python",
                label: "Fonction Python complétée",
                code: SEUIL_COMPLETE,
              },
              {
                type: "paragraph",
                content: [
                  strong("b)"),
                  " Tableau de suivi (valeurs après chaque passage dans la boucle) :",
                ],
              },
              {
                type: "data-table",
                caption: "Suivi des variables n et u pour seuil()",
                headers: [
                  ["Passage"],
                  [code("n")],
                  [code("u")],
                  [code("u <= 79"), " avant le passage suivant"],
                ],
                rows: [
                  [["Départ"], ["0"], ["40"], ["vrai"]],
                  [["1"], ["1"], ["60"], ["vrai"]],
                  [["2"], ["2"], ["70"], ["vrai"]],
                  [["3"], ["3"], ["75"], ["vrai"]],
                  [["4"], ["4"], ["77,5"], ["vrai"]],
                  [["5"], ["5"], ["78,75"], ["vrai"]],
                  [["6"], ["6"], ["79,375"], ["faux"]],
                ],
              },
              {
                type: "paragraph",
                content: [
                  "La boucle s’arrête et ",
                  strong("seuil() renvoie 6"),
                  ".",
                ],
              },
              {
                type: "note",
                tone: "control",
                label: "Contrôle algébrique",
                content: [
                  u("n"),
                  " > 79 ⇔ 40 × ",
                  sup("0,5", "n"),
                  " < 1 ⇔ ",
                  sup("2", "n"),
                  " > 40, et le plus petit entier n vérifiant ",
                  sup("2", "n"),
                  " > 40 est 6 (car ",
                  sup("2", "5"),
                  " = 32 et ",
                  sup("2", "6"),
                  " = 64).",
                ],
              },
              {
                type: "paragraph",
                content: [
                  strong("c)"),
                  " n = 6 correspond au septième comprimé (le comprimé numéro n + 1). C’est donc ",
                  strong("à la septième prise"),
                  " que la quantité de principe actif, juste après la prise, devient strictement supérieure à 79 mg (79,375 mg).",
                ],
              },
            ],
            bareme: [
              "condition ",
              code("u <= 79"),
              ", 0,25 ; mise à jour ",
              code("0.5 * u + 40"),
              ", 0,25 ; tableau de suivi et valeur 6, 0,5 ; interprétation avec le bon rang de prise (septième, et non sixième), 0,25.",
            ],
            commonError: [
              "écrire ",
              code("u < 79"),
              " ou ",
              code("u > 79"),
              " dans le ",
              code("while"),
              " (la boucle ne se déroule pas comme voulu) ; répondre « à la sixième prise » (confusion entre l’indice n = 6 et le rang n + 1 = 7) ; oublier la mise à jour de ",
              code("n"),
              ".",
            ],
          },
        ],
      },
      // ───────────────────────── Exercice 3 ─────────────────────────
      {
        id: "exercice-3",
        number: 3,
        title: "Fonction exponentielle, dérivation et tangentes",
        pointsLabel: "4 points",
        context: [
          {
            type: "paragraph",
            content: ["On considère la fonction f définie sur l’intervalle [−2 ; 4] par :"],
          },
          {
            type: "formula",
            content: ["f(x) = (x + 2) ", expMinusX, "."],
          },
          {
            type: "paragraph",
            content: ["On note 𝒞 sa courbe représentative dans un repère du plan."],
          },
        ],
        questions: [
          {
            number: 1,
            pointsLabel: "1 pt",
            statement: [
              "Justifier que f est dérivable sur [−2 ; 4] et montrer que, pour tout x ∈ [−2 ; 4], f’(x) = −(x + 1) ",
              expMinusX,
              ".",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "La fonction x ↦ x + 2 est dérivable sur ℝ et la fonction x ↦ ",
                  expMinusX,
                  " est dérivable sur ℝ ; comme produit de deux fonctions dérivables, f est dérivable sur [−2 ; 4].",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "On pose u(x) = x + 2 et v(x) = ",
                  expMinusX,
                  " ; alors u’(x) = 1 et v’(x) = −",
                  expMinusX,
                  ". Pour tout x ∈ [−2 ; 4] :",
                ],
              },
              {
                type: "formula",
                content: [
                  "f’(x) = u’(x) v(x) + u(x) v’(x) = ",
                  expMinusX,
                  " − (x + 2) ",
                  expMinusX,
                  " = (1 − x − 2) ",
                  expMinusX,
                  " = −(x + 1) ",
                  expMinusX,
                  ".",
                ],
              },
            ],
            bareme: [
              "dérivabilité justifiée, 0,25 ; u’ et v’ corrects, 0,25 ; formule du produit, 0,25 ; factorisation finale, 0,25.",
            ],
            commonError: [
              "dériver ",
              expMinusX,
              " en ",
              expMinusX,
              " (oubli du facteur −1) ; dériver un produit en u’v’ ; ne pas factoriser par ",
              expMinusX,
              ".",
            ],
          },
          {
            number: 2,
            pointsLabel: "1 pt",
            statement: [
              "Étudier le signe de f’(x) sur [−2 ; 4] et dresser le tableau de variations de f sur [−2 ; 4] (valeurs exactes). En déduire le maximum de f sur [−2 ; 4] et la valeur de x pour laquelle il est atteint.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Pour tout réel x, ",
                  expMinusX,
                  " > 0 : f’(x) a donc le signe de −(x + 1). Or −(x + 1) > 0 ⇔ x < −1.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Ainsi f’(x) > 0 sur [−2 ; −1[, f’(−1) = 0 et f’(x) < 0 sur ]−1 ; 4].",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Valeurs : f(−2) = 0 × ",
                  sup("e", "2"),
                  " = 0 ; f(−1) = 1 × ",
                  sup("e", "1"),
                  " = e ; f(4) = 6 ",
                  sup("e", "−4"),
                  ".",
                ],
              },
              {
                type: "variation-table",
                caption: "Tableau de signes de f’(x) et variations de f sur [−2 ; 4]",
                headerLabel: ["x"],
                values: [["−2"], [""], ["−1"], [""], ["4"]],
                signLabel: ["Signe de f’(x)"],
                signs: ["", "+", "0", "−", ""],
                variationLabel: ["Variations de f"],
                variations: [
                  { kind: "value", value: ["0"] },
                  { kind: "up" },
                  { kind: "value", value: ["e"] },
                  { kind: "down" },
                  { kind: "value", value: ["6 ", sup("e", "−4")] },
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Le maximum de f sur [−2 ; 4] est ",
                  strong("e"),
                  ", atteint pour ",
                  strong("x = −1"),
                  ".",
                ],
              },
            ],
            bareme: [
              "signe de f’ justifié (positivité de l’exponentielle), 0,5 ; tableau avec valeurs exactes, 0,25 ; maximum et abscisse, 0,25.",
            ],
            commonError: [
              "oublier que ",
              expMinusX,
              " > 0 pour justifier le signe ; se tromper de sens de variation en oubliant le signe moins ; donner un maximum de −1 (c’est l’abscisse) ou de 2.",
            ],
          },
          {
            number: 3,
            pointsLabel: "1 pt",
            statement: [
              "Déterminer l’équation réduite de la tangente T à la courbe 𝒞 au point d’abscisse 0. Montrer ensuite que la courbe 𝒞 admet une tangente horizontale en un point dont on précisera l’abscisse, et donner l’équation de cette tangente.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "f(0) = 2 ",
                  sup("e", "0"),
                  " = 2 et f’(0) = −(0 + 1) ",
                  sup("e", "0"),
                  " = −1. La tangente T a pour équation y = f(0) + f’(0)(x − 0) = ",
                  strong("−x + 2"),
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Une tangente est horizontale en un point d’abscisse a lorsque f’(a) = 0. Or f’(x) = 0 ⇔ x + 1 = 0 ⇔ x = −1 (car ",
                  expMinusX,
                  " ≠ 0). La courbe 𝒞 admet donc une tangente horizontale au point d’abscisse −1, d’équation y = f(−1), soit ",
                  strong("y = e"),
                  ".",
                ],
              },
            ],
            bareme: [
              "f(0) et f’(0), 0,25 ; équation de T, 0,25 ; abscisse −1 justifiée, 0,25 ; équation y = e, 0,25.",
            ],
            commonError: [
              "écrire y = −x (oubli de f(0)) ; donner x = −1 comme équation de la tangente (c’est une droite verticale) ; confondre f(−1) et f’(−1).",
            ],
          },
          {
            number: 4,
            pointsLabel: "1 pt",
            statement: [
              "On note g la fonction définie sur [−2 ; 4] par g(x) = 2 ",
              expMinusX,
              " et 𝒟 sa courbe représentative. Montrer que, pour tout x ∈ [−2 ; 4], f(x) − g(x) = x ",
              expMinusX,
              ", puis déterminer la position relative des courbes 𝒞 et 𝒟 sur [−2 ; 4].",
            ],
            solution: [
              {
                type: "paragraph",
                content: ["Pour tout x ∈ [−2 ; 4] :"],
              },
              {
                type: "formula",
                content: [
                  "f(x) − g(x) = (x + 2) ",
                  expMinusX,
                  " − 2 ",
                  expMinusX,
                  " = (x + 2 − 2) ",
                  expMinusX,
                  " = x ",
                  expMinusX,
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Comme ",
                  expMinusX,
                  " > 0, la différence f(x) − g(x) a le signe de x :",
                ],
              },
              {
                type: "list",
                items: [
                  [
                    "si x ∈ [−2 ; 0[, alors f(x) − g(x) < 0 : 𝒞 est ",
                    strong("en dessous"),
                    " de 𝒟 ;",
                  ],
                  [
                    "si x = 0, f(0) = g(0) = 2 : les courbes se coupent au point (0 ; 2) ;",
                  ],
                  [
                    "si x ∈ ]0 ; 4], alors f(x) − g(x) > 0 : 𝒞 est ",
                    strong("au-dessus"),
                    " de 𝒟.",
                  ],
                ],
              },
            ],
            bareme: [
              "factorisation par ",
              expMinusX,
              ", 0,25 ; signe de x ",
              expMinusX,
              " justifié, 0,25 ; position sur chaque intervalle, 0,25 ; point commun (0 ; 2), 0,25.",
            ],
            commonError: [
              "inverser « au-dessus » et « en dessous » ; calculer g(x) − f(x) sans le dire ; oublier le point d’intersection en x = 0.",
            ],
          },
        ],
      },
    ],
  },
  bareme: {
    summaryRows: [
      { block: "Première partie : 12 questions de 0,5 point", points: "6" },
      {
        block: "Seconde partie : Exercice 1 (4) + Exercice 2 (4) + Exercice 3 (4) = mathématiques",
        points: "12",
      },
      { block: "Seconde partie : maîtrise de la langue", points: "2" },
    ],
    totalPoints: "20",
    officialContext:
      "Le BO prévoit « deux points sur vingt » pour la maîtrise de la langue, inclus dans la note sur 20. La page de l’inspection pédagogique régionale de Normandie du 2 décembre 2026 (repère académique, pas texte national) précise que ces 2 points portent sur la seconde partie, « notée sur 14 points dont 2 pour la maîtrise de la langue ». Le présent sujet applique ce repère, comme les sujets blancs n° 1 et n° 2 du pack.",
    nonDoubleCountingRules: [
      {
        title: "Les 12 points de mathématiques",
        body: "valent pour le fond : exactitude des calculs, propriété ou formule citée, justification mathématique, conclusion répondant à la question. Le barème de chaque question ci-dessus ne contient aucun point de langue.",
      },
      {
        title: "Les 2 points de langue",
        body: "se notent une seule fois, à la fin, sur l’ensemble de la copie de la seconde partie, avec la grille ci-dessous. Ils ne se retirent d’aucune question.",
      },
      {
        title: "Une erreur n’est comptée qu’une fois",
        body: "une propriété fausse ou absente coûte des points de mathématiques, pas de points de langue ; une phrase mal construite, une faute d’orthographe ou un terme impropre coûte des points de langue, pas de points de mathématiques (sauf si le terme impropre change le sens mathématique, par exemple « croissante » pour « positive » : le fond est alors faux).",
      },
      {
        title: "Pas de langue sans copie",
        body: "si aucune rédaction mathématique n’est tentée dans au moins deux exercices, les 2 points de langue sont plafonnés à ce que la grille permet de juger (au plus 0,5 point). Cette règle de plafonnement est un choix d’entraînement.",
      },
      {
        title: "Première partie",
        body: "aucune note de langue ; une réponse juste est notée 0,5 sans rédaction.",
      },
      {
        title: "Note de la seconde partie (sur 14)",
        body: "= points de mathématiques (sur 12) + points de langue (sur 2). Note finale (sur 20) = première partie (sur 6) + note de la seconde partie (sur 14).",
      },
    ],
    applicationExample: [
      "Un élève obtient 4,5 sur 6 en première partie, 8 sur 12 en mathématiques de la seconde partie, et 9 sur 12 à la grille de langue (soit 1,5 point). Seconde partie : 8 + 1,5 = 9,5 sur 14 ; total 4,5 + 9,5 = 14 sur 20.",
    ],
    languageGridIntro:
      "L’annexe officielle retient quatre critères (orthographe ; syntaxe et construction des phrases ; lexique ; mise en forme et organisation de la réflexion) et quatre niveaux (très insuffisant, insuffisant, satisfaisant, très satisfaisant). Le barème chiffré ci-dessous est un choix d’entraînement SprintMaths : le BO n’impose pas de conversion.",
    languageCriteria: [
      {
        name: "Orthographe",
        detail: "accords, homophones, termes mathématiques",
        levels: [
          "Fautes nombreuses gênant la lecture",
          "Fautes fréquentes, sens préservé",
          "Quelques fautes, aucune ne gêne",
          "Presque aucune faute",
        ],
      },
      {
        name: "Syntaxe / construction des phrases",
        levels: [
          "Phrases absentes ou incomplètes (suites de symboles)",
          "Phrases souvent incomplètes ou mal reliées",
          "Phrases complètes, connecteurs (donc, car, or) souvent justes",
          "Phrases correctes, connecteurs logiques précis",
        ],
      },
      {
        name: "Lexique",
        levels: [
          "Vocabulaire mathématique absent ou faux",
          "Vocabulaire approximatif",
          "Vocabulaire juste dans l’ensemble",
          "Vocabulaire précis (suite géométrique, mesure principale, tangente horizontale, strictement croissante…)",
        ],
      },
      {
        name: "Mise en forme et organisation",
        levels: [
          "Raisonnement illisible ou non structuré",
          "Étapes sautées, conclusions rares",
          "Étapes visibles, conclusion le plus souvent",
          "Hypothèse → propriété → calcul → conclusion, résultat mis en évidence",
        ],
      },
    ],
    conversionIntro: [
      "On additionne les niveaux des quatre critères (total ",
      em("S"),
      " de 0 à 12), puis on lit la note de langue :",
    ],
    conversionTable: [
      { scoreRange: "0", points: "0" },
      { scoreRange: "1–2", points: "0,25" },
      { scoreRange: "3", points: "0,5" },
      { scoreRange: "4–5", points: "0,75" },
      { scoreRange: "6", points: "1" },
      { scoreRange: "7–8", points: "1,25" },
      { scoreRange: "9", points: "1,5" },
      { scoreRange: "10–11", points: "1,75" },
      { scoreRange: "12", points: "2" },
    ],
    conversionNote: [
      "(La note vaut ",
      em("S"),
      "/6 arrondie au quart de point le plus proche.)",
    ],
  },
};

export function getPremiereSujetBlanc3(): PremiereMockExam {
  return SUJET_BLANC_3;
}
