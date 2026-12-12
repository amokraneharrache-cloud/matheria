import "server-only";
import type { MathInline, MathSegment } from "@/lib/premiere/guidedExerciseTypes";
import type { PremiereMockExam } from "@/lib/premiere/mockExamTypes";

const strong = (text: string): MathSegment => ({ kind: "strong", text });
const em = (text: string): MathSegment => ({ kind: "em", text });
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
const overline = (text: string): MathSegment => ({ kind: "overline", text });
const hat = (text: string): MathSegment => ({ kind: "hat", text });
const sqrt = (content: MathInline): MathSegment => ({ kind: "sqrt", content });

const SUJET_BLANC_2: PremiereMockExam = {
  id: "sujet-blanc-2",
  number: 2,
  title: "Sujet blanc n° 2 — Épreuve anticipée de mathématiques (Format 2027)",
  subtitle: "Première générale — Enseignement de spécialité mathématiques",
  authorship: "Création originale SprintMaths — conçu par un professeur de mathématiques",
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
      "Les 2 points de maîtrise de la langue sont compris dans les 20 points (ce n’est pas un bonus) et sont évalués sur la seconde partie (voir « Barème indicatif et règle de non-double-comptage »).",
    writingInstruction:
      "En seconde partie, justifier chaque réponse par des phrases complètes ; un résultat sans justification ne rapporte pas tous les points.",
    sprintMathsNote:
      "Repères SprintMaths (non fixés par le BO). Le nombre de questions de la première partie, leur répartition (0,5 point chacune ici) et la durée conseillée de chaque partie sont des choix d’entraînement. Conseil de gestion du temps : environ 25 minutes pour la première partie, puis 1 h 35 pour la seconde, relecture comprise.",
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
          frac(["5"], ["6"]),
          " − ",
          frac(["3"], ["8"]),
          " et donner le résultat sous forme de fraction irréductible.",
        ],
        expectedAnswer: [frac(["11"], ["24"])],
        calculation: [
          frac(["5"], ["6"]),
          " − ",
          frac(["3"], ["8"]),
          " = ",
          frac(["20"], ["24"]),
          " − ",
          frac(["9"], ["24"]),
          " = ",
          frac(["11"], ["24"]),
          " (irréductible : 11 est premier et ne divise pas 24)",
        ],
        commonError: ["Soustraire numérateurs et dénominateurs séparément."],
      },
      {
        number: 2,
        pointsLabel: "0,5 pt",
        statement: [
          "Donner l’écriture décimale du nombre (6 × ",
          sup("10", "5"),
          ") × (5 × ",
          sup("10", "−8"),
          ").",
        ],
        expectedAnswer: ["0,03"],
        calculation: [
          "6 × 5 = 30 et ",
          sup("10", "5"),
          " × ",
          sup("10", "−8"),
          " = ",
          sup("10", "−3"),
          ", donc 30 × ",
          sup("10", "−3"),
          " = 0,03",
        ],
        commonError: [
          "Écrire ",
          sup("10", "5"),
          " × ",
          sup("10", "−8"),
          " = ",
          sup("10", "−40"),
          " ou ",
          sup("10", "13"),
          " ; oublier de convertir 30 × ",
          sup("10", "−3"),
          ".",
        ],
      },
      {
        number: 3,
        pointsLabel: "0,5 pt",
        statement: [
          "Un réservoir contient 0,36 ",
          sup("m", "3"),
          " d’eau. Exprimer ce volume en litres.",
        ],
        expectedAnswer: ["360 L"],
        calculation: ["1 ", sup("m", "3"), " = 1 000 L, donc 0,36 × 1 000 = 360 L"],
        commonError: ["Utiliser 1 ", sup("m", "3"), " = 100 L."],
      },
      {
        number: 4,
        pointsLabel: "0,5 pt",
        statement: [
          "Le prix d’un article baisse de 40 %. De quel pourcentage faut-il ensuite l’augmenter pour retrouver son prix initial ? Arrondir le résultat à 1 % près.",
        ],
        expectedAnswer: ["67 %"],
        calculation: [
          "Coefficient 0,6 ; coefficient réciproque ",
          frac(["1"], ["0,6"]),
          " = ",
          frac(["5"], ["3"]),
          " ≈ 1,667, soit une hausse d’environ 66,7 %, arrondie à 67 %",
        ],
        commonError: ["Répondre 40 %."],
      },
      {
        number: 5,
        pointsLabel: "0,5 pt",
        statement: [
          "Une ville passe de 8 000 à 9 200 habitants. Donner le taux d’évolution en pourcentage.",
        ],
        expectedAnswer: ["+15 %"],
        calculation: [
          frac(["9 200 − 8 000"], ["8 000"]),
          " = ",
          frac(["1 200"], ["8 000"]),
          " = 0,15",
        ],
        commonError: ["Diviser par 9 200 (donne 13 %)."],
      },
      {
        number: 6,
        pointsLabel: "0,5 pt",
        statement: ["Factoriser l’expression 4", sup("x", "2"), " − 12x + 9."],
        expectedAnswer: [sup("(2x − 3)", "2")],
        calculation: [
          "Identité remarquable : ",
          sup("(2x)", "2"),
          " − 2 × 2x × 3 + ",
          sup("3", "2"),
        ],
        commonError: ["Écrire (2x − 3)(2x + 3)."],
      },
      {
        number: 7,
        pointsLabel: "0,5 pt",
        statement: ["Résoudre dans ℝ l’équation (2x + 5)(x − 3) = 0."],
        expectedAnswer: ["x = −", frac(["5"], ["2"]), " ou x = 3"],
        calculation: [
          "Un produit est nul si et seulement si l’un des facteurs est nul : 2x + 5 = 0 ou x − 3 = 0",
        ],
        commonError: [
          "Oublier une des deux solutions ; écrire x = ",
          frac(["5"], ["2"]),
          ".",
        ],
      },
      {
        number: 8,
        pointsLabel: "0,5 pt",
        statement: [
          "Résoudre dans ℝ l’inéquation 5 − 3x < 2x + 20 et donner l’ensemble des solutions sous forme d’intervalle.",
        ],
        expectedAnswer: ["]−3 ; +∞["],
        calculation: ["5 − 3x < 2x + 20 ⇔ −15 < 5x ⇔ x > −3"],
        commonError: [
          "Inverser le sens de l’inégalité à tort ; crochet fermé en −3.",
        ],
      },
      {
        number: 9,
        pointsLabel: "0,5 pt",
        statement: [
          "Donner l’équation réduite de la droite de coefficient directeur −3 passant par le point E(2 ; 1).",
        ],
        expectedAnswer: ["y = −3x + 7"],
        calculation: ["y = −3x + p avec 1 = −3 × 2 + p, donc p = 7"],
        commonError: ["Écrire p = −5 (erreur de signe)."],
      },
      {
        number: 10,
        pointsLabel: "0,5 pt",
        statement: [
          "Le triangle PQR est rectangle en Q, avec PR = 15 cm et cos(",
          hat("QPR"),
          ") = ",
          frac(["3"], ["5"]),
          ". Calculer la longueur PQ en cm.",
        ],
        expectedAnswer: ["9 cm"],
        calculation: [
          "Dans le triangle rectangle en Q, cos(",
          hat("QPR"),
          ") = ",
          frac(["PQ"], ["PR"]),
          ", donc PQ = 15 × ",
          frac(["3"], ["5"]),
          " = 9",
        ],
        commonError: ["Utiliser PQ/PR à l’envers (15 ÷ 0,6 = 25)."],
      },
      {
        number: 11,
        pointsLabel: "0,5 pt",
        statement: [
          "Dans une classe, 2 élèves ont eu 8, 3 élèves ont eu 10, 4 élèves ont eu 12 et 1 élève a eu 16. Calculer la moyenne de la classe.",
        ],
        expectedAnswer: ["11"],
        calculation: [
          frac(["2 × 8 + 3 × 10 + 4 × 12 + 1 × 16"], ["10"]),
          " = ",
          frac(["110"], ["10"]),
          " = 11",
        ],
        commonError: [
          "Faire la moyenne des quatre notes (",
          frac(["8 + 10 + 12 + 16"], ["4"]),
          " = 11,5).",
        ],
      },
      {
        number: 12,
        pointsLabel: "0,5 pt",
        statement: [
          "Pour deux évènements A et B, on donne P(A) = 0,4, ",
          sub("P", "A"),
          "(B) = 0,5 et ",
          sub("P", [overline("A")]),
          "(B) = 0,2. Calculer P(B).",
        ],
        expectedAnswer: ["0,32"],
        calculation: [
          "P(B) = P(A)",
          sub("P", "A"),
          "(B) + P(",
          overline("A"),
          ")",
          sub("P", [overline("A")]),
          "(B) = 0,4 × 0,5 + 0,6 × 0,2 = 0,2 + 0,12",
        ],
        commonError: [
          "Oublier le terme de ",
          overline("A"),
          " (réponse 0,2) ; utiliser 0,4 au lieu de P(",
          overline("A"),
          ") = 0,6.",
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
      {
        id: "exercice-1",
        number: 1,
        title: "Géométrie repérée et produit scalaire",
        pointsLabel: "4 points",
        context: [
          {
            type: "paragraph",
            content: [
              "Le plan est muni d’un repère orthonormé (O ; ",
              vec("ı"),
              ", ",
              vec("ȷ"),
              "). On considère les points A(−2 ; 1), B(4 ; 5) et C(3 ; 6).",
            ],
          },
        ],
        questions: [
          {
            number: 1,
            pointsLabel: "1 pt",
            statement: [
              "Calculer les coordonnées des vecteurs ",
              vec("CA"),
              " et ",
              vec("CB"),
              ", puis le produit scalaire ",
              vec("CA"),
              " · ",
              vec("CB"),
              ". Quelle est la nature du triangle ABC ? Justifier.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  vec("CA"),
                  "(−2 − 3 ; 1 − 6) = (−5 ; −5) et ",
                  vec("CB"),
                  "(4 − 3 ; 5 − 6) = (1 ; −1).",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Dans un repère orthonormé : ",
                  vec("CA"),
                  " · ",
                  vec("CB"),
                  " = (−5) × 1 + (−5) × (−1) = −5 + 5 = 0.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Le produit scalaire est nul, donc les vecteurs ",
                  vec("CA"),
                  " et ",
                  vec("CB"),
                  " sont orthogonaux (ils sont non nuls) : le triangle ABC est ",
                  strong("rectangle en C"),
                  ".",
                ],
              },
            ],
            bareme: [
              "coordonnées des deux vecteurs, 0,25 ; produit scalaire, 0,25 ; conclusion justifiée (produit nul ⇒ orthogonalité ⇒ angle droit en C), 0,5.",
            ],
            commonError: [
              "calculer ",
              vec("AC"),
              " au lieu de ",
              vec("CA"),
              " (le produit reste nul, mais la conclusion doit viser l’angle en C) ; conclure « rectangle » sans préciser le sommet.",
            ],
          },
          {
            number: 2,
            pointsLabel: "1 pt",
            statement: [
              "On note Γ le cercle de diamètre [AB] et K son centre. Déterminer les coordonnées de K et le rayon de Γ, puis écrire une équation de Γ. Vérifier par un calcul que le point C appartient à Γ.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Le centre K est le milieu de [AB] : K(",
                  frac(["−2 + 4"], ["2"]),
                  " ; ",
                  frac(["1 + 5"], ["2"]),
                  ") = K(1 ; 3).",
                ],
              },
              {
                type: "paragraph",
                content: [
                  sup("AB", "2"),
                  " = ",
                  sup("(4 − (−2))", "2"),
                  " + ",
                  sup("(5 − 1)", "2"),
                  " = 36 + 16 = 52, donc le rayon vaut r = ",
                  frac(["AB"], ["2"]),
                  " = ",
                  frac([sqrt(["52"])], ["2"]),
                  " = ",
                  sqrt(["13"]),
                  " (car ",
                  sup("r", "2"),
                  " = ",
                  frac(["52"], ["4"]),
                  " = 13).",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Une équation de Γ est donc ",
                  sup("(x − 1)", "2"),
                  " + ",
                  sup("(y − 3)", "2"),
                  " = 13.",
                ],
              },
              {
                type: "note",
                tone: "control",
                label: "Vérification pour C(3 ; 6)",
                content: [
                  sup("(3 − 1)", "2"),
                  " + ",
                  sup("(6 − 3)", "2"),
                  " = 4 + 9 = 13. Le point C appartient à Γ.",
                ],
              },
            ],
            bareme: [
              "K, 0,25 ; rayon, 0,25 ; équation, 0,25 ; vérification pour C, 0,25.",
            ],
            altMethod: [
              "M(x ; y) ∈ Γ ⇔ ",
              vec("MA"),
              " · ",
              vec("MB"),
              " = 0 ⇔ (x + 2)(x − 4) + (y − 1)(y − 5) = 0 ⇔ ",
              sup("x", "2"),
              " − 2x + ",
              sup("y", "2"),
              " − 6y − 3 = 0, forme équivalente à ",
              sup("(x − 1)", "2"),
              " + ",
              sup("(y − 3)", "2"),
              " = 13.",
            ],
            commonError: [
              "écrire r = ",
              sqrt(["52"]),
              " (diamètre) ou ",
              sup("(x + 1)", "2"),
              " + ",
              sup("(y + 3)", "2"),
              " = 13 (signes du centre) ; donner r au lieu de ",
              sup("r", "2"),
              " dans l’équation.",
            ],
          },
          {
            number: 3,
            pointsLabel: "1 pt",
            statement: [
              "Déterminer une équation cartésienne de la tangente à Γ au point C (c’est la droite passant par C et perpendiculaire à la droite (KC)).",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "La tangente t en C est perpendiculaire à (KC) : le vecteur ",
                  vec("KC"),
                  "(3 − 1 ; 6 − 3) = (2 ; 3) est un vecteur normal à t.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Une équation de t est donc 2x + 3y + c = 0. Comme C(3 ; 6) ∈ t : 2 × 3 + 3 × 6 + c = 0, soit c = −24.",
                ],
              },
              {
                type: "formula",
                content: [strong("t : 2x + 3y − 24 = 0.")],
              },
              {
                type: "note",
                tone: "control",
                label: "Contrôle",
                content: [
                  "pour M(x ; y), ",
                  vec("CM"),
                  " · ",
                  vec("KC"),
                  " = 0 ⇔ 2(x − 3) + 3(y − 6) = 0 ⇔ 2x + 3y − 24 = 0.",
                ],
              },
            ],
            bareme: [
              "vecteur normal ",
              vec("KC"),
              " identifié et justifié, 0,5 ; équation correcte, 0,5.",
            ],
            commonError: [
              "prendre ",
              vec("KC"),
              " comme vecteur directeur (on obtient 3x − 2y + 3 = 0, droite (KC) et non la tangente).",
            ],
          },
          {
            number: 4,
            pointsLabel: "1 pt",
            statement: [
              "Déterminer les coordonnées des points d’intersection de Γ avec l’axe des abscisses.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Un point de l’axe des abscisses a pour ordonnée 0. On remplace y = 0 dans l’équation de Γ :",
                ],
              },
              {
                type: "formula",
                content: [
                  sup("(x − 1)", "2"),
                  " + ",
                  sup("(0 − 3)", "2"),
                  " = 13 ⇔ ",
                  sup("(x − 1)", "2"),
                  " = 4 ⇔ x − 1 = 2 ou x − 1 = −2 ⇔ x = 3 ou x = −1.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Γ coupe l’axe des abscisses en ",
                  strong("(−1 ; 0) et (3 ; 0)"),
                  ".",
                ],
              },
            ],
            bareme: [
              "y = 0 et substitution, 0,25 ; résolution des deux cas, 0,5 ; conclusion en points, 0,25.",
            ],
            commonError: [
              "ne garder que x − 1 = 2 ; répondre par les abscisses seules (−1 et 3) sans écrire les points.",
            ],
          },
        ],
      },
      {
        id: "exercice-2",
        number: 2,
        title: "Variable aléatoire : un défi de trois questions",
        pointsLabel: "4 points",
        context: [
          {
            type: "paragraph",
            content: [
              "Une application d’entraînement propose chaque jour un défi de trois questions. Pour Inès, la probabilité de réussir une question donnée est 0,6, et les réussites aux trois questions sont des évènements ",
              strong("indépendants"),
              ".",
            ],
          },
          {
            type: "paragraph",
            content: [
              "On note Y la variable aléatoire égale au nombre de questions réussies par Inès au cours d’un défi (Y prend donc les valeurs 0, 1, 2 et 3).",
            ],
          },
        ],
        questions: [
          {
            number: 1,
            pointsLabel: "1 pt",
            statement: ["Calculer P(Y = 0) et P(Y = 3)."],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Les trois questions sont indépendantes et chacune est réussie avec la probabilité 0,6 (échouée avec 0,4).",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "P(Y = 0) : échec aux trois questions, P(Y = 0) = ",
                  sup("0,4", "3"),
                  " = 0,064.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "P(Y = 3) : réussite aux trois questions, P(Y = 3) = ",
                  sup("0,6", "3"),
                  " = 0,216.",
                ],
              },
            ],
            bareme: [
              "chaque probabilité 0,5 (avec la mention de l’indépendance pour le produit).",
            ],
            commonError: [
              "écrire P(Y = 0) = 0,4 × 3 = 1,2 ; confondre ",
              sup("0,6", "3"),
              " = 0,216 avec 0,6 × 3 = 1,8.",
            ],
          },
          {
            number: 2,
            pointsLabel: "1 pt",
            statement: [
              "Montrer que P(Y = 1) = 0,288, puis calculer P(Y = 2). Donner la loi de probabilité de Y sous la forme d’un tableau.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Pour Y = 1, une seule question est réussie : trois cas sont possibles (la réussite est à la 1re, à la 2e ou à la 3e question). Chacun a pour probabilité 0,6 × 0,4 × 0,4 = 0,096 (ces trois cas sont incompatibles). Donc P(Y = 1) = 3 × 0,096 = 0,288.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Pour Y = 2, trois cas possibles (l’échec est à la 1re, à la 2e ou à la 3e question), chacun de probabilité 0,6 × 0,6 × 0,4 = 0,144 : P(Y = 2) = 3 × 0,144 = 0,432.",
                ],
              },
              {
                type: "data-table",
                caption: "Loi de probabilité de la variable aléatoire Y",
                headers: [["k"], ["0"], ["1"], ["2"], ["3"]],
                rows: [[["P(Y = k)"], ["0,064"], ["0,288"], ["0,432"], ["0,216"]]],
              },
              {
                type: "note",
                tone: "control",
                label: "Contrôle",
                content: ["0,064 + 0,288 + 0,432 + 0,216 = 1."],
              },
            ],
            bareme: [
              "justification de P(Y = 1) (trois cas, probabilité de chacun), 0,5 ; P(Y = 2), 0,25 ; tableau complet de loi, 0,25.",
            ],
            commonError: [
              "n’écrire qu’un seul des trois cas (trouver 0,096) ; oublier de vérifier que la somme vaut 1.",
            ],
          },
          {
            number: 3,
            pointsLabel: "1 pt",
            statement: [
              "Calculer l’espérance E(Y). Chaque question réussie rapporte 4 points de score, mais la participation au défi coûte 5 points : le score obtenu à un défi est donc S = 4Y − 5. Calculer E(S) et interpréter ce résultat.",
            ],
            solution: [
              {
                type: "formula",
                content: [
                  "E(Y) = 0 × 0,064 + 1 × 0,288 + 2 × 0,432 + 3 × 0,216 = 0,288 + 0,864 + 0,648 = 1,8.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Par linéarité de l’espérance, E(S) = E(4Y − 5) = 4E(Y) − 5 = 4 × 1,8 − 5 = 7,2 − 5 = 2,2.",
                ],
              },
              {
                type: "note",
                tone: "interpretation",
                label: "Interprétation",
                content: [
                  "sur un très grand nombre de défis, le score moyen par défi est de 2,2 points (cette moyenne n’est pas le score d’un défi donné).",
                ],
              },
            ],
            bareme: [
              "E(Y) avec le détail de la somme, 0,5 ; E(S), 0,25 ; interprétation correcte, 0,25.",
            ],
            commonError: [
              "écrire E(S) = 4E(Y) en oubliant le −5 ; interpréter 2,2 comme le score de chaque défi.",
            ],
          },
          {
            number: 4,
            pointsLabel: "1 pt",
            statement: [
              "Calculer E(",
              sup("Y", "2"),
              "), puis la variance V(Y) à l’aide de la formule de König-Huygens.",
            ],
            solution: [
              {
                type: "formula",
                content: [
                  "E(",
                  sup("Y", "2"),
                  ") = ",
                  sup("0", "2"),
                  " × 0,064 + ",
                  sup("1", "2"),
                  " × 0,288 + ",
                  sup("2", "2"),
                  " × 0,432 + ",
                  sup("3", "2"),
                  " × 0,216 = 0,288 + 1,728 + 1,944 = 3,96.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Formule de König-Huygens : V(Y) = E(",
                  sup("Y", "2"),
                  ") − ",
                  sup("E(Y)", "2"),
                  " = 3,96 − ",
                  sup("1,8", "2"),
                  " = 3,96 − 3,24 = 0,72.",
                ],
              },
            ],
            bareme: ["E(", sup("Y", "2"), "), 0,5 ; variance, 0,5."],
            commonError: [
              "calculer ",
              sup("E(Y)", "2"),
              " comme E(",
              sup("Y", "2"),
              ") ; élever au carré les probabilités au lieu des valeurs (E(",
              sup("Y", "2"),
              ") = ∑ k ",
              sup("P(Y = k)", "2"),
              ") ; trouver une variance négative sans s’en alerter.",
            ],
          },
        ],
      },
      {
        id: "exercice-3",
        number: 3,
        title: "Étude d’une fonction : coût moyen de fabrication",
        pointsLabel: "4 points",
        context: [
          {
            type: "paragraph",
            content: [
              "Un artisan fabrique des objets en série. Pour x centaines d’objets fabriqués, avec x ∈ [1 ; 6], le coût moyen de fabrication d’un objet, exprimé en euros, est modélisé par :",
            ],
          },
          {
            type: "formula",
            content: ["f(x) = 2x + ", frac(["8"], ["x"]), "."],
          },
          {
            type: "paragraph",
            content: [
              "On note 𝒞 la courbe représentative de f dans un repère du plan.",
            ],
          },
        ],
        questions: [
          {
            number: 1,
            pointsLabel: "1 pt",
            statement: [
              "Justifier que f est dérivable sur [1 ; 6] et montrer que, pour tout x ∈ [1 ; 6], f’(x) = ",
              frac(["2(", sup("x", "2"), " − 4)"], [sup("x", "2")]),
              ".",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "La fonction x ↦ 2x est dérivable sur ℝ et la fonction inverse x ↦ ",
                  frac(["1"], ["x"]),
                  " est dérivable sur ]0 ; +∞[, donc sur [1 ; 6]. Par somme et multiplication par une constante, f est dérivable sur [1 ; 6].",
                ],
              },
              {
                type: "formula",
                content: [
                  "Pour tout x ∈ [1 ; 6] : f’(x) = 2 + 8 × (−",
                  frac(["1"], [sup("x", "2")]),
                  ") = 2 − ",
                  frac(["8"], [sup("x", "2")]),
                  " = ",
                  frac(["2", sup("x", "2"), " − 8"], [sup("x", "2")]),
                  " = ",
                  frac(["2(", sup("x", "2"), " − 4)"], [sup("x", "2")]),
                  ".",
                ],
              },
            ],
            bareme: [
              "justification de la dérivabilité, 0,25 ; dérivée de ",
              frac(["8"], ["x"]),
              ", 0,5 ; mise sous la forme demandée, 0,25.",
            ],
            commonError: [
              "dériver ",
              frac(["8"], ["x"]),
              " en ",
              frac(["8"], [sup("x", "2")]),
              " (oubli du signe) ou en ",
              frac(["1"], [sup("x", "2")]),
              " (oubli du facteur 8).",
            ],
          },
          {
            number: 2,
            pointsLabel: "1 pt",
            statement: [
              "Étudier le signe de f’(x) sur [1 ; 6] et dresser le tableau de variations de f sur [1 ; 6] (valeurs exactes). En déduire le nombre d’objets pour lequel le coût moyen est minimal, et ce coût minimal.",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "Sur [1 ; 6], ",
                  sup("x", "2"),
                  " > 0 et 2 > 0, donc f’(x) a le signe de ",
                  sup("x", "2"),
                  " − 4 = (x − 2)(x + 2). Or x + 2 > 0 sur [1 ; 6] : f’(x) a donc le signe de x − 2.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Ainsi f’(x) < 0 sur [1 ; 2[, f’(2) = 0 et f’(x) > 0 sur ]2 ; 6].",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Valeurs : f(1) = 2 + 8 = 10 ; f(2) = 4 + 4 = 8 ; f(6) = 12 + ",
                  frac(["8"], ["6"]),
                  " = ",
                  frac(["40"], ["3"]),
                  ".",
                ],
              },
              {
                type: "variation-table",
                caption: "Tableau de signes de f’(x) et variations de f sur [1 ; 6]",
                headerLabel: ["x"],
                values: [["1"], [""], ["2"], [""], ["6"]],
                signLabel: ["Signe de f’(x)"],
                signs: ["", "−", "0", "+", ""],
                variationLabel: ["Variations de f"],
                variations: [
                  { kind: "value", value: ["10"] },
                  { kind: "down" },
                  { kind: "value", value: ["8"] },
                  { kind: "up" },
                  { kind: "value", value: [frac(["40"], ["3"])] },
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Le coût moyen est minimal pour x = 2, c’est-à-dire pour ",
                  strong("200 objets"),
                  ", et ce coût minimal est de ",
                  strong("8 euros"),
                  " par objet.",
                ],
              },
            ],
            bareme: [
              "signe de f’ justifié, 0,5 ; tableau avec valeurs exactes, 0,25 ; conclusion dans le contexte, 0,25.",
            ],
            commonError: [
              "annoncer un minimum de 2 (c’est l’abscisse) au lieu de f(2) = 8 ; oublier de calculer f(6) = ",
              frac(["40"], ["3"]),
              " sous forme exacte.",
            ],
          },
          {
            number: 3,
            pointsLabel: "1 pt",
            statement: [
              "Résoudre dans [1 ; 6] l’équation f(x) = 10. En déduire l’ensemble des valeurs de x de [1 ; 6] pour lesquelles le coût moyen ne dépasse pas 10 euros.",
            ],
            solution: [
              {
                type: "paragraph",
                content: ["Pour x ∈ [1 ; 6], x ≠ 0 :"],
              },
              {
                type: "formula",
                content: [
                  "f(x) = 10 ⇔ 2x + ",
                  frac(["8"], ["x"]),
                  " = 10 ⇔ 2",
                  sup("x", "2"),
                  " + 8 = 10x ⇔ ",
                  sup("x", "2"),
                  " − 5x + 4 = 0.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Δ = ",
                  sup("(−5)", "2"),
                  " − 4 × 1 × 4 = 9, d’où x = ",
                  frac(["5 − 3"], ["2"]),
                  " = 1 ou x = ",
                  frac(["5 + 3"], ["2"]),
                  " = 4, tous deux dans [1 ; 6]. L’équation f(x) = 10 a pour solutions 1 et 4.",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Avec le tableau de variations : f est décroissante de 10 à 8 sur [1 ; 2], donc f(x) ⩽ 10 sur [1 ; 2] ; puis croissante de 8 à ",
                  frac(["40"], ["3"]),
                  " sur [2 ; 6], et elle atteint 10 en x = 4 : f(x) ⩽ 10 pour x ∈ [2 ; 4], et f(x) > 10 sur ]4 ; 6].",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "L’ensemble cherché est ",
                  strong("[1 ; 4]"),
                  " : le coût moyen ne dépasse pas 10 euros pour une production de 100 à 400 objets.",
                ],
              },
            ],
            bareme: [
              "mise en équation du second degré, 0,25 ; résolution, 0,5 ; ensemble [1 ; 4] justifié, 0,25.",
            ],
            commonError: [
              "oublier la solution x = 1 ; répondre {1 ; 4} ou [1 ; 6] au lieu de [1 ; 4] pour l’inéquation ; ne pas multiplier 10 par x lors du passage au même dénominateur.",
            ],
          },
          {
            number: 4,
            pointsLabel: "1 pt",
            statement: [
              "Déterminer l’équation réduite de la tangente T à la courbe 𝒞 au point d’abscisse 1. Montrer que, pour tout x ∈ [1 ; 6], f(x) − (−6x + 16) = ",
              frac(["8", sup("(x − 1)", "2")], ["x"]),
              ", puis préciser la position de 𝒞 par rapport à T sur [1 ; 6].",
            ],
            solution: [
              {
                type: "paragraph",
                content: [
                  "f(1) = 10 et f’(1) = ",
                  frac(["2(1 − 4)"], ["1"]),
                  " = −6. La tangente T au point d’abscisse 1 a pour équation y = f(1) + f’(1)(x − 1) = 10 − 6(x − 1) = −6x + 16.",
                ],
              },
              {
                type: "formula",
                content: [
                  "Pour tout x ∈ [1 ; 6] : f(x) − (−6x + 16) = 2x + ",
                  frac(["8"], ["x"]),
                  " + 6x − 16 = ",
                  frac(["8", sup("x", "2"), " − 16x + 8"], ["x"]),
                  " = ",
                  frac(["8", sup("(x − 1)", "2")], ["x"]),
                  ".",
                ],
              },
              {
                type: "paragraph",
                content: [
                  "Pour x ∈ [1 ; 6], x > 0 et ",
                  sup("(x − 1)", "2"),
                  " ⩾ 0, donc f(x) − (−6x + 16) ⩾ 0 : la courbe 𝒞 est ",
                  strong("au-dessus de sa tangente T"),
                  " sur [1 ; 6], avec contact uniquement en x = 1.",
                ],
              },
            ],
            bareme: [
              "équation de T (calcul de f(1) et f’(1)), 0,5 ; identité, 0,25 ; position justifiée par le signe, 0,25.",
            ],
            commonError: [
              "écrire y = −6x + 10 (oubli du +6 dans −6(x − 1)) ; conclure sans justifier le signe du quotient.",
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
      "Le BO prévoit « deux points sur vingt » pour la maîtrise de la langue, inclus dans la note sur 20. La page de l’inspection pédagogique régionale de Normandie du 2 décembre 2026 (repère académique, pas texte national) précise que ces 2 points portent sur la seconde partie, « notée sur 14 points dont 2 pour la maîtrise de la langue ». Le présent sujet applique ce repère.",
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
        body: "une propriété fausse ou absente coûte des points de mathématiques, pas de points de langue ; une phrase mal construite, une faute d’orthographe ou un terme impropre coûte des points de langue, pas de points de mathématiques (sauf si le terme impropre change le sens mathématique, par exemple « dérivable » pour « dérivée » : le fond est alors faux).",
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
      "Un élève obtient 5 sur 6 en première partie, 9 sur 12 en mathématiques de la seconde partie, et 7 sur 12 à la grille de langue (soit 1,25 point). Seconde partie : 9 + 1,25 = 10,25 sur 14 ; total 5 + 10,25 = 15,25 sur 20.",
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
          "Vocabulaire précis (vecteur normal, indépendants, strictement croissante…)",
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

export function getPremiereSujetBlanc2(): PremiereMockExam {
  return SUJET_BLANC_2;
}
