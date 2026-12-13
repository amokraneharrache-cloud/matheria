import "server-only";

import type {
  MathInline,
  MathSegment,
  PremiereGuidedExercise,
  PremiereGuidedExerciseSummary,
} from "./guidedExerciseTypes";

const sup = (base: string, exp: string): MathSegment => ({
  kind: "sup",
  base,
  exp,
});
const sub = (base: string, subText: string | MathInline): MathSegment => ({
  kind: "sub",
  base,
  sub: subText,
});
const frac = (num: MathInline, den: MathInline): MathSegment => ({
  kind: "frac",
  num,
  den,
});
const vec = (label: string): MathSegment => ({ kind: "vec", label });
const overline = (text: string): MathSegment => ({ kind: "overline", text });
const sqrt = (content: MathInline): MathSegment => ({ kind: "sqrt", content });
const strong = (text: string): MathSegment => ({ kind: "strong", text });
const em = (text: string): MathSegment => ({ kind: "em", text });
const code = (text: string): MathSegment => ({ kind: "code", text });

const premiereGuidedExercises: readonly PremiereGuidedExercise[] = [
  // =========================================================================
  // EXERCICE 1 — Fonction exponentielle (rattaché à : Dérivation)
  // =========================================================================
  {
    id: "prem-exponentielle-1",
    order: 1,
    chapterId: "derivation",
    chapterLabel: "Dérivation",
    focusLabel: "Fonction exponentielle",
    title: "Fonction exponentielle, dérivation et position par rapport à une tangente",
    subtitle: "Réécriture algébrique, dérivée d’un produit, variations exactes, tangente et inéquation sans logarithme.",
    objectives: [
      [
        "Transformer une écriture avec l’exponentielle à l’aide de ",
        frac(["1"], [sup("e", "a")]),
        " = ",
        sup("e", "−a"),
        ".",
      ],
      [
        "Justifier la dérivabilité et dériver un produit ou un quotient faisant intervenir t ↦ ",
        sup("e", "at"),
        ".",
      ],
      [
        "Étudier le signe d’une dérivée en utilisant la stricte positivité de l’exponentielle et dresser un tableau de variations exact sans calculatrice.",
      ],
      [
        "Déterminer l’équation réduite d’une tangente et étudier la position relative de la courbe et de cette tangente.",
      ],
      [
        "Résoudre une inéquation simple avec l’exponentielle sans logarithme, par stricte croissance de la fonction exponentielle.",
      ],
    ],
    statementContext: [
      {
        type: "paragraph",
        content: [
          "Lors d’un essai hydraulique, on injecte à l’instant t = 0 un traceur coloré dans un bassin de rétention. Pour tout réel t de l’intervalle [0 ; 8] (exprimé en heures), la concentration du traceur à la sortie du bassin, en mg/L, est modélisée par la fonction f définie par :",
        ],
      },
      {
        type: "formula",
        content: ["f(t) = ", frac(["6t"], [sup("e", "0,5t")]), "."],
      },
      {
        type: "paragraph",
        content: [
          "On note ",
          em("𝒞"),
          " la courbe représentative de f dans un repère orthogonal du plan.",
        ],
      },
    ],
    statementQuestions: [
      [
        "Justifier que, pour tout t ∈ [0 ; 8], f(t) = 6t ",
        sup("e", "−0,5t"),
        ", puis justifier que f est dérivable sur [0 ; 8] et calculer f′(t).",
      ],
      [
        "Étudier le signe de f′(t) sur [0 ; 8], puis dresser le tableau de variations de f sur [0 ; 8] en donnant les valeurs exactes aux bornes et à l’extremum.",
      ],
      [
        "Déterminer l’équation réduite de la tangente T à la courbe ",
        em("𝒞"),
        " au point d’abscisse 0.",
      ],
      [
        "Étudier la position relative de la courbe ",
        em("𝒞"),
        " par rapport à la tangente T sur [0 ; 8].",
      ],
      [
        "Résoudre sur [0 ; 8] l’inéquation f(t) ⩾ 6t ",
        sup("e", "−1"),
        ", puis interpréter le résultat dans le contexte de l’essai.",
      ],
    ],
    steps: [
      {
        id: "exp-step-1",
        number: 1,
        title: "Réécriture et calcul de la dérivée f′(t)",
        question: [
          "Réécrire f(t) sous la forme d’un produit, justifier la dérivabilité de f sur [0 ; 8], puis exprimer f′(t) sous forme factorisée.",
        ],
        hints: [
          [
            "Pour tout réel a, ",
            frac(["1"], [sup("e", "a")]),
            " = ",
            sup("e", "−a"),
            ". Identifie ensuite u(t) et v(t) pour appliquer (uv)′ = u′v + uv′.",
          ],
          [
            "La dérivée de t ↦ ",
            sup("e", "at"),
            " est t ↦ a ",
            sup("e", "at"),
            " (ici a = −0,5). Après avoir appliqué u′v + uv′, factorise par ",
            sup("e", "−0,5t"),
            ", puis par 3.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Pour tout t ∈ [0 ; 8], ",
              strong("f(t) = 6t "),
              sup("e", "−0,5t"),
              " et ",
              strong("f′(t) = 3(2 − t) "),
              sup("e", "−0,5t"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Pour tout réel t ∈ [0 ; 8], la propriété ",
              frac(["1"], [sup("e", "a")]),
              " = ",
              sup("e", "−a"),
              " donne f(t) = 6t ",
              sup("e", "−0,5t"),
              ".",
            ],
          },
          {
            type: "paragraph",
            content: [
              "La fonction u : t ↦ 6t (fonction linéaire) et la fonction v : t ↦ ",
              sup("e", "−0,5t"),
              " (de la forme t ↦ ",
              sup("e", "at"),
              ") sont dérivables sur ℝ, donc sur [0 ; 8]. Par produit, f est dérivable sur [0 ; 8].",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Pour tout t ∈ [0 ; 8], u′(t) = 6 et v′(t) = −0,5 ",
              sup("e", "−0,5t"),
              ". Ainsi :",
            ],
          },
          {
            type: "formula",
            content: [
              "f′(t) = 6 ",
              sup("e", "−0,5t"),
              " + 6t × (−0,5 ",
              sup("e", "−0,5t"),
              ") = (6 − 3t) ",
              sup("e", "−0,5t"),
              " = 3(2 − t) ",
              sup("e", "−0,5t"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "alt",
            label: "Méthode alternative par le quotient",
            content: [
              "Avec u(t) = 6t et w(t) = ",
              sup("e", "0,5t"),
              " ≠ 0, f′(t) = ",
              frac(
                ["6 ", sup("e", "0,5t"), " − 6t × 0,5 ", sup("e", "0,5t")],
                ["(", sup("e", "0,5t"), ")", sup("", "2")],
              ),
              " = ",
              frac(["(6 − 3t) ", sup("e", "0,5t")], [sup("e", "t")]),
              " = 3(2 − t) ",
              sup("e", "−0,5t"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas oublier le facteur −0,5 en dérivant ",
              sup("e", "−0,5t"),
              ", et ne pas écrire (uv)′ = u′v′.",
            ],
          },
        ],
      },
      {
        id: "exp-step-2",
        number: 2,
        title: "Signe de f′(t) et tableau de variations sur [0 ; 8]",
        question: [
          "Déterminer le signe de f′(t) sur [0 ; 8] et dresser le tableau de variations complet de f (valeurs exactes).",
        ],
        hints: [
          [
            "Quel est le signe de ",
            sup("e", "−0,5t"),
            " pour tout réel t ? Déduis-en l’expression simple dont dépend le signe de f′(t).",
          ],
          [
            "Résous 2 − t > 0 sur [0 ; 8], puis calcule les valeurs exactes f(0), f(2) et f(8) sans valeur approchée.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "f est strictement croissante sur [0 ; 2] et strictement décroissante sur [2 ; 8]. Valeurs exactes : f(0) = 0, maximum f(2) = ",
              frac(["12"], ["e"]),
              " = 12 ",
              sup("e", "−1"),
              ", et f(8) = ",
              frac(["48"], [sup("e", "4")]),
              " = 48 ",
              sup("e", "−4"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Pour tout réel t ∈ [0 ; 8], on a ",
              sup("e", "−0,5t"),
              " > 0 et 3 > 0. Le signe de f′(t) est donc celui de 2 − t.",
            ],
          },
          {
            type: "paragraph",
            content: ["Or 2 − t > 0 ⇔ t < 2 et 2 − t = 0 ⇔ t = 2. Ainsi :"],
          },
          {
            type: "list",
            items: [
              ["sur [0 ; 2[, f′(t) > 0, donc f est strictement croissante sur [0 ; 2] ;"],
              ["sur ]2 ; 8], f′(t) < 0, donc f est strictement décroissante sur [2 ; 8]."],
            ],
          },
          {
            type: "paragraph",
            content: ["Calcul des valeurs exactes :"],
          },
          {
            type: "list",
            items: [
              ["f(0) = 6 × 0 × ", sup("e", "0"), " = 0 ;"],
              [
                "f(2) = 6 × 2 × ",
                sup("e", "−0,5 × 2"),
                " = 12 ",
                sup("e", "−1"),
                " = ",
                frac(["12"], ["e"]),
                " ;",
              ],
              [
                "f(8) = 6 × 8 × ",
                sup("e", "−0,5 × 8"),
                " = 48 ",
                sup("e", "−4"),
                " = ",
                frac(["48"], [sup("e", "4")]),
                ".",
              ],
            ],
          },
          {
            type: "variation-table",
            caption: "Tableau de signes de f′(t) et de variations de f sur [0 ; 8]",
            headerLabel: ["t"],
            values: [["0"], ["]0 ; 2["], ["2"], ["]2 ; 8]"], ["8"]],
            signLabel: ["f′(t)"],
            signs: ["", "+", "0", "−", ""],
            variationLabel: ["f(t)"],
            variations: [
              { kind: "value", value: ["0"] },
              { kind: "up" },
              { kind: "value", value: [frac(["12"], ["e"])] },
              { kind: "down" },
              { kind: "value", value: [frac(["48"], [sup("e", "4")])] },
            ],
          },
          {
            type: "paragraph",
            content: [
              "La concentration atteint donc son maximum au bout de 2 heures, pour une valeur exacte de ",
              frac(["12"], ["e"]),
              " mg/L.",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Justifier explicitement que ",
              sup("e", "−0,5t"),
              " > 0 avant de réduire l’étude au signe de 2 − t, et ne pas confondre ",
              sup("e", "0"),
              " = 1 avec 0.",
            ],
          },
        ],
      },
      {
        id: "exp-step-3",
        number: 3,
        title: "Équation réduite de la tangente T au point d’abscisse 0",
        question: [
          "Déterminer l’équation réduite de la tangente T à ",
          em("𝒞"),
          " au point d’abscisse 0.",
        ],
        hints: [
          ["Rappelle la formule de l’équation de la tangente au point d’abscisse a : y = f(a) + f′(a)(t − a)."],
          ["Calcule séparément f(0) et f′(0) en utilisant ", sup("e", "0"), " = 1."],
        ],
        answer: [
          {
            type: "paragraph",
            content: [strong("T : y = 6t"), "."],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "La tangente T à ",
              em("𝒞"),
              " au point d’abscisse 0 admet pour équation réduite y = f(0) + f′(0)(t − 0).",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Or f(0) = 0 et f′(0) = 3(2 − 0) ",
              sup("e", "0"),
              " = 6 × 1 = 6.",
            ],
          },
          {
            type: "paragraph",
            content: ["L’équation réduite de T est donc ", strong("y = 6t"), "."],
          },
        ],
      },
      {
        id: "exp-step-4",
        number: 4,
        title: "Position relative de 𝒞 et de T sur [0 ; 8]",
        question: [
          "Étudier le signe de f(t) − 6t sur [0 ; 8], puis en déduire la position de ",
          em("𝒞"),
          " par rapport à T.",
        ],
        hints: [
          ["Écris f(t) − 6t = 6t ", sup("e", "−0,5t"), " − 6t et factorise par 6t."],
          [
            "Pour t ∈ [0 ; 8], quel est le signe de −0,5t ? Utilise la stricte croissance de la fonction exponentielle pour comparer ",
            sup("e", "−0,5t"),
            " et ",
            sup("e", "0"),
            " = 1.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Sur [0 ; 8], f(t) − 6t ⩽ 0 (avec égalité uniquement en t = 0) : la courbe ",
              em("𝒞"),
              " est en dessous de sa tangente T sur [0 ; 8].",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["Pour tout t ∈ [0 ; 8] :"],
          },
          {
            type: "formula",
            content: [
              "f(t) − 6t = 6t ",
              sup("e", "−0,5t"),
              " − 6t = 6t(",
              sup("e", "−0,5t"),
              " − 1).",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Pour tout t ∈ [0 ; 8], on a t ⩾ 0, donc 6t ⩾ 0 et −0,5t ⩽ 0. Comme la fonction exponentielle est strictement croissante sur ℝ, on en déduit ",
              sup("e", "−0,5t"),
              " ⩽ ",
              sup("e", "0"),
              ", soit ",
              sup("e", "−0,5t"),
              " ⩽ 1, et donc ",
              sup("e", "−0,5t"),
              " − 1 ⩽ 0.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Par produit, pour tout t ∈ [0 ; 8], f(t) − 6t ⩽ 0, avec égalité uniquement lorsque t = 0.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Par conséquent, sur [0 ; 8], la courbe ",
              em("𝒞"),
              " est ",
              strong("en dessous de la tangente T"),
              ", le seul point commun étant l’origine O(0 ; 0).",
            ],
          },
        ],
      },
      {
        id: "exp-step-5",
        number: 5,
        title: "Résolution de l’inéquation f(t) ⩾ 6t e⁻¹ sur [0 ; 8]",
        question: [
          "Résoudre dans [0 ; 8] l’inéquation f(t) ⩾ 6t ",
          sup("e", "−1"),
          " et interpréter le résultat.",
        ],
        hints: [
          [
            "Traite d’abord le cas t = 0 séparément, afin de pouvoir diviser par 6t > 0 lorsque t ∈ ]0 ; 8] (ou factorise tout dans un même membre par 6t).",
          ],
          [
            "Sur ]0 ; 8], l’inéquation se ramène à ",
            sup("e", "−0,5t"),
            " ⩾ ",
            sup("e", "−1"),
            ". Utilise la stricte croissance de l’exponentielle, puis fais attention au signe de −0,5 en divisant.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "L’ensemble des solutions sur [0 ; 8] est ",
              strong("[0 ; 2]"),
              " (soit pendant les deux premières heures de l’essai).",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["Pour tout t ∈ [0 ; 8] :"],
          },
          {
            type: "formula",
            content: [
              "f(t) ⩾ 6t ",
              sup("e", "−1"),
              " ⇔ 6t ",
              sup("e", "−0,5t"),
              " − 6t ",
              sup("e", "−1"),
              " ⩾ 0 ⇔ 6t(",
              sup("e", "−0,5t"),
              " − ",
              sup("e", "−1"),
              ") ⩾ 0.",
            ],
          },
          {
            type: "list",
            items: [
              ["Pour t = 0, l’inégalité devient 0 ⩾ 0, ce qui est vrai : 0 est solution."],
              [
                "Pour t ∈ ]0 ; 8], on a 6t > 0, donc l’inéquation équivaut à ",
                sup("e", "−0,5t"),
                " ⩾ ",
                sup("e", "−1"),
                ". La fonction exponentielle étant strictement croissante sur ℝ, cela équivaut à :",
              ],
            ],
          },
          {
            type: "formula",
            content: [
              "−0,5t ⩾ −1 ⇔ t ⩽ ",
              frac(["−1"], ["−0,5"]),
              " ⇔ t ⩽ 2",
            ],
          },
          {
            type: "paragraph",
            content: [
              "(le sens de l’inégalité s’inverse car on divise par −0,5 < 0). En réunissant les deux cas dans [0 ; 8], l’ensemble des solutions est ",
              strong("[0 ; 2]"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "interpretation",
            label: "Interprétation",
            content: [
              "Pendant les deux premières heures de l’essai (pour t ∈ [0 ; 2]), la concentration du traceur reste supérieure ou égale à 6t ",
              sup("e", "−1"),
              " mg/L.",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas diviser par t sans examiner le cas t = 0, et inverser le sens de l’inégalité lors de la division par −0,5.",
            ],
          },
        ],
      },
    ],
    sampleWriting: {
      title: "Exemple de rédaction (question 4)",
      blocks: [
        {
          type: "paragraph",
          content: [
            "Pour étudier la position relative de la courbe ",
            em("𝒞"),
            " et de la tangente T sur [0 ; 8], on étudie le signe de la différence f(t) − 6t.",
          ],
        },
        {
          type: "paragraph",
          content: ["Pour tout t ∈ [0 ; 8],"],
        },
        {
          type: "formula",
          content: [
            "f(t) − 6t = 6t ",
            sup("e", "−0,5t"),
            " − 6t = 6t(",
            sup("e", "−0,5t"),
            " − 1).",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Or, pour tout t ∈ [0 ; 8], on a t ⩾ 0, donc 6t ⩾ 0 et −0,5t ⩽ 0. La fonction exponentielle étant strictement croissante sur ℝ, on en déduit que ",
            sup("e", "−0,5t"),
            " ⩽ ",
            sup("e", "0"),
            ", c’est-à-dire ",
            sup("e", "−0,5t"),
            " − 1 ⩽ 0.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Par produit d’un nombre positif ou nul et d’un nombre négatif ou nul, f(t) − 6t ⩽ 0 pour tout t ∈ [0 ; 8], avec égalité si et seulement si t = 0.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "On en conclut que la courbe ",
            em("𝒞"),
            " est située en dessous de sa tangente T sur [0 ; 8] et a pour seul point commun l’origine.",
          ],
        },
      ],
    },
    methodTakeaways: [
      [
        "Utiliser ",
        frac(["1"], [sup("e", "a")]),
        " = ",
        sup("e", "−a"),
        " lorsque cela simplifie la dérivation en un produit.",
      ],
      [
        "Justifier la dérivabilité avant de calculer f′(t), puis factoriser f′(t) par l’exponentielle.",
      ],
      [
        "Citer explicitement ",
        sup("e", "u"),
        " > 0 pour l’étude de signe, et la stricte croissance de l’exponentielle pour comparer deux exponentielles.",
      ],
      [
        "Pour une position relative, toujours étudier le signe de f(t) − ",
        sub("y", "T"),
        "(t) en factorisant.",
      ],
      [
        "Dans une inéquation comportant un facteur t, factoriser ou traiter t = 0 à part avant de diviser.",
      ],
    ],
  },

  // =========================================================================
  // EXERCICE 2 — Variables aléatoires réelles (rattaché à : Probabilités)
  // =========================================================================
  {
    id: "prem-variables-aleatoires-1",
    order: 2,
    chapterId: "probabilites",
    chapterLabel: "Probabilités",
    focusLabel: "Variables aléatoires réelles",
    title: "Variables aléatoires réelles : tirage sans remise, dispersion et jeu équitable",
    subtitle: "Arbre pondéré, loi de probabilité, espérance, König-Huygens, linéarité et comparaison avec remise.",
    objectives: [
      ["Modéliser deux tirages successifs ", strong("sans remise"), " par un arbre pondéré."],
      ["Déterminer la loi de probabilité d’une variable aléatoire discrète et vérifier que la somme des probabilités vaut 1."],
      ["Calculer et interpréter l’espérance E(X), puis la variance V(X) (formule de König-Huygens) et l’écart-type σ(X) en valeurs exactes sans calculatrice."],
      ["Utiliser la linéarité de l’espérance E(aX + b) = aE(X) + b pour étudier un gain et déterminer une mise rendant un jeu équitable."],
      ["Comparer un tirage sans remise et un tirage avec remise (indépendance)."],
    ],
    statementContext: [
      {
        type: "paragraph",
        content: [
          "Lors d’une kermesse, un stand propose un jeu utilisant un sac opaque contenant 5 jetons indiscernables au toucher : 3 jetons verts et 2 jetons bleus.",
        ],
      },
      {
        type: "paragraph",
        content: [
          "Un joueur tire au hasard, successivement et ",
          strong("sans remise"),
          ", 2 jetons du sac. On note X la variable aléatoire égale au nombre de jetons bleus obtenus à l’issue des deux tirages.",
        ],
      },
    ],
    statementQuestions: [
      ["Représenter la situation par un arbre pondéré complet."],
      [
        "Déterminer la loi de probabilité de X sous forme d’un tableau (valeurs exactes en fractions irréductibles ou en écriture décimale exacte).",
      ],
      [
        "Calculer l’espérance E(X), puis la variance V(X) à l’aide de la formule de König-Huygens, et en déduire la valeur exacte de l’écart-type σ(X).",
      ],
      [
        "Pour participer, un joueur paie une mise de m euros (avec m > 0) et reçoit 5 euros par jeton bleu tiré (les jetons verts ne rapportent rien). On note G = 5X − m le gain algébrique : a) calculer E(G) lorsque m = 3 et interpréter ; b) déterminer la mise m pour que le jeu soit équitable (E(G) = 0).",
      ],
      [
        "Si l’organisateur décidait de remettre le premier jeton dans le sac avant le second tirage (tirage ",
        strong("avec remise"),
        "), la probabilité d’obtenir deux jetons bleus serait-elle plus grande ou plus petite ? Justifier par un calcul exact.",
      ],
    ],
    steps: [
      {
        id: "va-step-1",
        number: 1,
        title: "Construction de l’arbre pondéré (tirage sans remise)",
        question: [
          "Donner les probabilités sur chacune des branches de l’arbre pondéré associé aux deux tirages successifs sans remise.",
        ],
        hints: [
          [
            "Au premier tirage, il y a 5 jetons (3 verts, 2 bleus). Comme le tirage est ",
            strong("sans remise"),
            ", il ne reste que 4 jetons au second tirage.",
          ],
          [
            "Si le premier jeton est vert (",
            sub("V", "1"),
            "), il reste 2 verts et 2 bleus parmi 4. Si le premier jeton est bleu (",
            sub("B", "1"),
            "), il reste 3 verts et 1 bleu parmi 4.",
          ],
        ],
        answer: [
          {
            type: "list",
            items: [
              [
                "1er tirage : P(",
                sub("V", "1"),
                ") = ",
                frac(["3"], ["5"]),
                ", P(",
                sub("B", "1"),
                ") = ",
                frac(["2"], ["5"]),
                ".",
              ],
              [
                "2e tirage sachant ",
                sub("V", "1"),
                " : ",
                sub("P", "V₁"),
                "(",
                sub("V", "2"),
                ") = ",
                frac(["2"], ["4"]),
                " = ",
                frac(["1"], ["2"]),
                ", ",
                sub("P", "V₁"),
                "(",
                sub("B", "2"),
                ") = ",
                frac(["2"], ["4"]),
                " = ",
                frac(["1"], ["2"]),
                ".",
              ],
              [
                "2e tirage sachant ",
                sub("B", "1"),
                " : ",
                sub("P", "B₁"),
                "(",
                sub("V", "2"),
                ") = ",
                frac(["3"], ["4"]),
                ", ",
                sub("P", "B₁"),
                "(",
                sub("B", "2"),
                ") = ",
                frac(["1"], ["4"]),
                ".",
              ],
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "On note ",
              sub("V", "1"),
              " (resp. ",
              sub("B", "1"),
              ") l’évènement « le premier jeton est vert » (resp. bleu), et ",
              sub("V", "2"),
              " (resp. ",
              sub("B", "2"),
              ") l’évènement « le second jeton est vert » (resp. bleu). Les jetons étant indiscernables au toucher et tirés au hasard, on est en situation d’équiprobabilité à chaque tirage.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Au premier tirage : P(",
              sub("V", "1"),
              ") = ",
              frac(["3"], ["5"]),
              " et P(",
              sub("B", "1"),
              ") = ",
              frac(["2"], ["5"]),
              ". Le tirage étant sans remise, il reste 4 jetons au second tirage :",
            ],
          },
          {
            type: "list",
            items: [
              [
                "si ",
                sub("V", "1"),
                " est réalisé, il reste 2 jetons verts et 2 jetons bleus, d’où ",
                sub("P", "V₁"),
                "(",
                sub("V", "2"),
                ") = ",
                frac(["2"], ["4"]),
                " = ",
                frac(["1"], ["2"]),
                " et ",
                sub("P", "V₁"),
                "(",
                sub("B", "2"),
                ") = ",
                frac(["2"], ["4"]),
                " = ",
                frac(["1"], ["2"]),
                " ;",
              ],
              [
                "si ",
                sub("B", "1"),
                " est réalisé, il reste 3 jetons verts et 1 jeton bleu, d’où ",
                sub("P", "B₁"),
                "(",
                sub("V", "2"),
                ") = ",
                frac(["3"], ["4"]),
                " et ",
                sub("P", "B₁"),
                "(",
                sub("B", "2"),
                ") = ",
                frac(["1"], ["4"]),
                ".",
              ],
            ],
          },
          {
            type: "probability-tree",
            caption: "Arbre pondéré des deux tirages successifs sans remise",
            ariaLabel:
              "Arbre pondéré : depuis la racine, branche V1 de probabilité 3/5 suivie de V2 (2/4, X = 0) et B2 (2/4, X = 1) ; branche B1 de probabilité 2/5 suivie de V2 (3/4, X = 1) et B2 (1/4, X = 2).",
            branches: [
              {
                firstLabel: "V",
                firstSub: "1",
                firstProb: "3/5",
                children: [
                  { secondLabel: "V", secondSub: "2", secondProb: "2/4", outcome: "X = 0" },
                  { secondLabel: "B", secondSub: "2", secondProb: "2/4", outcome: "X = 1" },
                ],
              },
              {
                firstLabel: "B",
                firstSub: "1",
                firstProb: "2/5",
                children: [
                  { secondLabel: "V", secondSub: "2", secondProb: "3/4", outcome: "X = 1" },
                  { secondLabel: "B", secondSub: "2", secondProb: "1/4", outcome: "X = 2" },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "va-step-2",
        number: 2,
        title: "Loi de probabilité de X",
        question: [
          "Déterminer les valeurs prises par X, calculer P(X = 0), P(X = 1) et P(X = 2), puis dresser le tableau de la loi de X.",
        ],
        hints: [
          ["La probabilité d’un chemin est le produit des probabilités rencontrées le long des branches."],
          [
            "Attention, l’évènement (X = 1) correspond à ",
            strong("deux"),
            " chemins incompatibles : (",
            sub("V", "1"),
            " ∩ ",
            sub("B", "2"),
            ") et (",
            sub("B", "1"),
            " ∩ ",
            sub("V", "2"),
            "). Pense à vérifier que la somme des trois probabilités vaut 1.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "P(X = 0) = ",
              frac(["3"], ["10"]),
              " = 0,3 ; P(X = 1) = ",
              frac(["3"], ["5"]),
              " = 0,6 ; P(X = 2) = ",
              frac(["1"], ["10"]),
              " = 0,1.",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["La variable aléatoire X prend les valeurs 0, 1 et 2."],
          },
          {
            type: "list",
            items: [
              [
                "P(X = 0) = P(",
                sub("V", "1"),
                " ∩ ",
                sub("V", "2"),
                ") = ",
                frac(["3"], ["5"]),
                " × ",
                frac(["2"], ["4"]),
                " = ",
                frac(["6"], ["20"]),
                " = ",
                frac(["3"], ["10"]),
                " = 0,3.",
              ],
              [
                "L’évènement (X = 1) est la réunion des deux évènements incompatibles (",
                sub("V", "1"),
                " ∩ ",
                sub("B", "2"),
                ") et (",
                sub("B", "1"),
                " ∩ ",
                sub("V", "2"),
                ") :",
              ],
            ],
          },
          {
            type: "formula",
            content: [
              "P(X = 1) = ",
              frac(["3"], ["5"]),
              " × ",
              frac(["2"], ["4"]),
              " + ",
              frac(["2"], ["5"]),
              " × ",
              frac(["3"], ["4"]),
              " = ",
              frac(["6"], ["20"]),
              " + ",
              frac(["6"], ["20"]),
              " = ",
              frac(["12"], ["20"]),
              " = ",
              frac(["3"], ["5"]),
              " = 0,6.",
            ],
          },
          {
            type: "list",
            items: [
              [
                "P(X = 2) = P(",
                sub("B", "1"),
                " ∩ ",
                sub("B", "2"),
                ") = ",
                frac(["2"], ["5"]),
                " × ",
                frac(["1"], ["4"]),
                " = ",
                frac(["2"], ["20"]),
                " = ",
                frac(["1"], ["10"]),
                " = 0,1.",
              ],
            ],
          },
          {
            type: "data-table",
            caption: "Loi de probabilité de la variable aléatoire X",
            headers: [["k"], ["0"], ["1"], ["2"], ["Total"]],
            rows: [[["P(X = k)"], ["0,3"], ["0,6"], ["0,1"], ["1"]]],
          },
          {
            type: "note",
            tone: "control",
            label: "Contrôle",
            content: ["0,3 + 0,6 + 0,1 = 1."],
          },
        ],
      },
      {
        id: "va-step-3",
        number: 3,
        title: "Espérance E(X), variance V(X) et écart-type σ(X)",
        question: [
          "Calculer E(X), E(",
          sup("X", "2"),
          "), puis V(X) par la formule de König-Huygens et σ(X).",
        ],
        hints: [
          [
            "E(X) = ∑ k P(X = k) et E(",
            sup("X", "2"),
            ") = ∑ ",
            sup("k", "2"),
            " P(X = k) (on élève les ",
            strong("valeurs"),
            " k au carré, jamais les probabilités).",
          ],
          [
            "Applique ensuite V(X) = E(",
            sup("X", "2"),
            ") − (E(X))",
            sup("", "2"),
            ", puis σ(X) = ",
            sqrt(["V(X)"]),
            ". Remarque que 0,36 = ",
            sup("0,6", "2"),
            ".",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "E(X) = 0,8 (soit ",
              frac(["4"], ["5"]),
              ") ; E(",
              sup("X", "2"),
              ") = 1 ; V(X) = 0,36 (soit ",
              frac(["9"], ["25"]),
              ") ; σ(X) = 0,6 (soit ",
              frac(["3"], ["5"]),
              ").",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [strong("Espérance :")],
          },
          {
            type: "formula",
            content: [
              "E(X) = 0 × 0,3 + 1 × 0,6 + 2 × 0,1 = 0,6 + 0,2 = 0,8  (soit ",
              frac(["4"], ["5"]),
              ").",
            ],
          },
          {
            type: "paragraph",
            content: [strong("Moment d’ordre 2 :")],
          },
          {
            type: "formula",
            content: [
              "E(",
              sup("X", "2"),
              ") = ",
              sup("0", "2"),
              " × 0,3 + ",
              sup("1", "2"),
              " × 0,6 + ",
              sup("2", "2"),
              " × 0,1 = 0 + 0,6 + 4 × 0,1 = 0,6 + 0,4 = 1.",
            ],
          },
          {
            type: "paragraph",
            content: [strong("Variance (formule de König-Huygens) :")],
          },
          {
            type: "formula",
            content: [
              "V(X) = E(",
              sup("X", "2"),
              ") − (E(X))",
              sup("", "2"),
              " = 1 − ",
              sup("0,8", "2"),
              " = 1 − 0,64 = 0,36  (soit ",
              frac(["9"], ["25"]),
              ").",
            ],
          },
          {
            type: "paragraph",
            content: [strong("Écart-type :")],
          },
          {
            type: "formula",
            content: [
              "σ(X) = ",
              sqrt(["V(X)"]),
              " = ",
              sqrt(["0,36"]),
              " = 0,6  (soit ",
              frac(["3"], ["5"]),
              ").",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Vérifier que V(X) ⩾ 0 et ne pas confondre E(",
              sup("X", "2"),
              ") avec (E(X))",
              sup("", "2"),
              ".",
            ],
          },
        ],
      },
      {
        id: "va-step-4",
        number: 4,
        title: "Étude du gain G = 5X − m et mise équitable",
        question: [
          "Calculer E(G) pour m = 3 et l’interpréter, puis trouver la mise m rendant le jeu équitable.",
        ],
        hints: [
          ["Utilise la linéarité de l’espérance : pour tous réels a et b, E(aX + b) = a E(X) + b."],
          ["Ici E(G) = 5 E(X) − m. Pour le jeu équitable, résous l’équation 5 E(X) − m = 0."],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Pour m = 3, ",
              strong("E(G) = 1 €"),
              " (en moyenne, sur un grand nombre de parties, le joueur gagne 1 € par partie). Le jeu est équitable pour ",
              strong("m = 4 €"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["Par linéarité de l’espérance :"],
          },
          {
            type: "formula",
            content: ["E(G) = E(5X − m) = 5 E(X) − m = 5 × 0,8 − m = 4 − m."],
          },
          {
            type: "list",
            items: [
              [
                strong("a) "),
                "Lorsque m = 3, on obtient E(G) = 4 − 3 = 1. Sur un très grand nombre de parties, le joueur réalise en moyenne un gain net de ",
                strong("1 € par partie"),
                " (le jeu est favorable au joueur).",
              ],
              [
                strong("b) "),
                "Le jeu est équitable lorsque E(G) = 0, soit 4 − m = 0 ⇔ m = 4. La mise doit donc être fixée à ",
                strong("4 €"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        id: "va-step-5",
        number: 5,
        title: "Comparaison avec un tirage avec remise",
        question: [
          "Comparer la probabilité d’obtenir deux jetons bleus avec remise et sans remise.",
        ],
        hints: [
          [
            "Avec remise, le second tirage se fait dans les mêmes conditions que le premier : les deux tirages sont indépendants et la probabilité de tirer un jeton bleu vaut ",
            frac(["2"], ["5"]),
            " à chaque tirage.",
          ],
          [
            "Calcule (",
            frac(["2"], ["5"]),
            ")",
            sup("", "2"),
            " et compare le résultat à P(X = 2) = ",
            frac(["1"], ["10"]),
            " = 0,1.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Avec remise, la probabilité d’obtenir deux jetons bleus vaut ",
              frac(["4"], ["25"]),
              " = 0,16, ce qui est ",
              strong("strictement plus grand"),
              " que 0,1 (sans remise).",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Si le premier jeton est remis dans le sac, les deux tirages sont indépendants et la probabilité d’obtenir un jeton bleu à chaque tirage vaut ",
              frac(["2"], ["5"]),
              ". La probabilité d’obtenir deux jetons bleus est alors :",
            ],
          },
          {
            type: "formula",
            content: [
              sub("p", "remise"),
              " = ",
              frac(["2"], ["5"]),
              " × ",
              frac(["2"], ["5"]),
              " = ",
              frac(["4"], ["25"]),
              " = 0,16.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Or, sans remise, cette probabilité vaut P(X = 2) = ",
              frac(["1"], ["10"]),
              " = 0,10. Comme 0,16 > 0,10, la probabilité d’obtenir deux jetons bleus est ",
              strong("plus grande avec remise"),
              " (car retirer un premier jeton bleu sans le remettre diminue la proportion de jetons bleus restants de ",
              frac(["2"], ["5"]),
              " = 0,4 à ",
              frac(["1"], ["4"]),
              " = 0,25).",
            ],
          },
        ],
      },
    ],
    sampleWriting: {
      title: "Exemple de rédaction (questions 3 et 4)",
      blocks: [
        {
          type: "paragraph",
          content: [
            "D’après le tableau de la loi de probabilité de X, l’espérance de X vaut :",
          ],
        },
        {
          type: "formula",
          content: ["E(X) = 0 × 0,3 + 1 × 0,6 + 2 × 0,1 = 0,8."],
        },
        {
          type: "paragraph",
          content: ["On calcule ensuite :"],
        },
        {
          type: "formula",
          content: [
            "E(",
            sup("X", "2"),
            ") = ",
            sup("0", "2"),
            " × 0,3 + ",
            sup("1", "2"),
            " × 0,6 + ",
            sup("2", "2"),
            " × 0,1 = 0,6 + 0,4 = 1.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "D’après la formule de König-Huygens, la variance de X est :",
          ],
        },
        {
          type: "formula",
          content: [
            "V(X) = E(",
            sup("X", "2"),
            ") − (E(X))",
            sup("", "2"),
            " = 1 − ",
            sup("0,8", "2"),
            " = 1 − 0,64 = 0,36.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "On en déduit l’écart-type exact : σ(X) = ",
            sqrt(["0,36"]),
            " = 0,6.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Comme G = 5X − m, la linéarité de l’espérance donne E(G) = 5 E(X) − m = 5 × 0,8 − m = 4 − m. Pour m = 3, on obtient E(G) = 1 : sur un grand nombre de parties, le joueur gagne en moyenne 1 € par partie. Le jeu est équitable si et seulement si E(G) = 0, soit 4 − m = 0, c’est-à-dire pour une mise m = 4 €.",
          ],
        },
      ],
    },
    methodTakeaways: [
      [
        "Distinguer dès la lecture si les tirages se font ",
        strong("avec remise"),
        " (indépendance) ou ",
        strong("sans remise"),
        " (l’effectif diminue de 1 au second tirage).",
      ],
      ["Vérifier systématiquement que la somme des probabilités d’une loi vaut 1."],
      [
        "Pour la variance, appliquer König-Huygens V(X) = E(",
        sup("X", "2"),
        ") − (E(X))",
        sup("", "2"),
        " en élevant les valeurs (et non les probabilités) au carré.",
      ],
      ["Préférer la linéarité E(aX + b) = aE(X) + b plutôt que de reconstruire toute la loi de G."],
      [
        "Interpréter une espérance en termes de ",
        strong("moyenne sur un grand nombre de répétitions"),
        ", jamais comme le résultat d’une partie isolée.",
      ],
    ],
  },

  // =========================================================================
  // EXERCICE 3 — Géométrie repérée (rattaché à : Géométrie et repérage)
  // =========================================================================
  {
    id: "prem-geometrie-reperee-1",
    order: 3,
    chapterId: "geometrie-reperage",
    chapterLabel: "Géométrie et repérage",
    focusLabel: "Géométrie repérée",
    title: "Géométrie repérée : vecteur normal, projeté orthogonal et aire d’un triangle",
    subtitle: "Produit scalaire, équations cartésiennes, hauteur, résolution d’un système et aire exacte.",
    objectives: [
      ["Vérifier qu’un vecteur est normal à une droite à l’aide du produit scalaire dans un repère orthonormé."],
      ["Déterminer une équation cartésienne de droite à partir d’un point et d’un vecteur normal."],
      ["Déterminer l’équation d’une hauteur d’un triangle et calculer les coordonnées du projeté orthogonal d’un point sur une droite en résolvant un système linéaire."],
      ["Calculer la distance d’un point à une droite, puis l’aire exacte d’un triangle sans calculatrice."],
    ],
    statementContext: [
      {
        type: "paragraph",
        content: [
          "Le plan est muni d’un repère orthonormé (O ; ",
          vec("ı"),
          ", ",
          vec("ȷ"),
          "). On considère les trois points :",
        ],
      },
      {
        type: "formula",
        content: ["A(4 ; 6),   B(−3 ; 5)   et   C(9 ; −4)."],
      },
    ],
    statementQuestions: [
      [
        "Calculer les coordonnées du vecteur ",
        vec("BC"),
        ", puis vérifier que le vecteur ",
        vec("n"),
        "(3 ; 4) est un vecteur normal à la droite (BC). En déduire une équation cartésienne de la droite (BC).",
      ],
      [
        "On note Δ la hauteur du triangle ABC issue du sommet A (c’est la droite passant par A et perpendiculaire à la droite (BC)). Déterminer une équation cartésienne de Δ.",
      ],
      [
        "Déterminer les coordonnées du point H, projeté orthogonal du point A sur la droite (BC).",
      ],
      ["Calculer les longueurs exactes AH et BC."],
      ["En déduire l’aire exacte du triangle ABC (en unités d’aire)."],
    ],
    steps: [
      {
        id: "geo-step-1",
        number: 1,
        title: "Vecteur normal et équation cartésienne de (BC)",
        question: [
          "Calculer ",
          vec("BC"),
          ", justifier que ",
          vec("n"),
          "(3 ; 4) est normal à (BC), puis déterminer une équation cartésienne de (BC).",
        ],
        hints: [
          [
            vec("BC"),
            " a pour coordonnées (",
            sub("x", "C"),
            " − ",
            sub("x", "B"),
            " ; ",
            sub("y", "C"),
            " − ",
            sub("y", "B"),
            "). Pour montrer que ",
            vec("n"),
            " est normal à (BC), calcule le produit scalaire ",
            vec("BC"),
            " · ",
            vec("n"),
            " dans le repère orthonormé.",
          ],
          [
            "Une droite de vecteur normal ",
            vec("n"),
            "(a ; b) admet une équation cartésienne de la forme ax + by + c = 0. Utilise les coordonnées de B (ou C) pour trouver c, puis vérifie avec l’autre point.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              vec("BC"),
              "(12 ; −9) ; ",
              vec("BC"),
              " · ",
              vec("n"),
              " = 0 ; ",
              strong("(BC) : 3x + 4y − 11 = 0"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Le vecteur ",
              vec("BC"),
              " a pour coordonnées (9 − (−3) ; −4 − 5) = (12 ; −9). Le repère étant orthonormé, le produit scalaire vaut :",
            ],
          },
          {
            type: "formula",
            content: [
              vec("BC"),
              " · ",
              vec("n"),
              " = 12 × 3 + (−9) × 4 = 36 − 36 = 0.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Comme ",
              vec("n"),
              " ≠ ",
              vec("0"),
              " et ",
              vec("BC"),
              " ≠ ",
              vec("0"),
              ", les vecteurs ",
              vec("n"),
              " et ",
              vec("BC"),
              " sont orthogonaux : le vecteur ",
              vec("n"),
              "(3 ; 4) est donc bien un vecteur normal à la droite (BC).",
            ],
          },
          {
            type: "paragraph",
            content: [
              "La droite (BC) admet ainsi une équation cartésienne de la forme 3x + 4y + c = 0. Comme B(−3 ; 5) ∈ (BC), on a :",
            ],
          },
          {
            type: "formula",
            content: [
              "3 × (−3) + 4 × 5 + c = 0 ⇔ −9 + 20 + c = 0 ⇔ c = −11.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Une équation cartésienne de (BC) est donc ",
              strong("3x + 4y − 11 = 0"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "control",
            label: "Contrôle avec C(9 ; −4)",
            content: ["3 × 9 + 4 × (−4) − 11 = 27 − 16 − 11 = 0."],
          },
        ],
      },
      {
        id: "geo-step-2",
        number: 2,
        title: "Équation cartésienne de la hauteur Δ issue de A",
        question: [
          "Déterminer une équation cartésienne de la droite Δ, perpendiculaire à (BC) et passant par A(4 ; 6).",
        ],
        hints: [
          [
            "Δ est perpendiculaire à (BC), donc tout vecteur directeur de (BC) est un ",
            strong("vecteur normal"),
            " à Δ.",
          ],
          [
            vec("BC"),
            "(12 ; −9) est colinéaire à ",
            vec("u"),
            "(4 ; −3) (en divisant par 3). Prends ",
            vec("u"),
            "(4 ; −3) comme vecteur normal à Δ pour garder des coefficients simples, puis utilise A(4 ; 6).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              strong("Δ : 4x − 3y + 2 = 0"),
              " (ou toute équation proportionnelle, par exemple 12x − 9y + 6 = 0).",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "La droite Δ est perpendiculaire à (BC), donc le vecteur ",
              vec("BC"),
              "(12 ; −9) est un vecteur normal à Δ. Comme ",
              vec("BC"),
              " = 3 ",
              vec("u"),
              " avec ",
              vec("u"),
              "(4 ; −3), le vecteur ",
              vec("u"),
              "(4 ; −3) est aussi un vecteur normal à Δ.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Une équation cartésienne de Δ est donc de la forme 4x − 3y + c′ = 0. Comme A(4 ; 6) ∈ Δ, on a :",
            ],
          },
          {
            type: "formula",
            content: [
              "4 × 4 − 3 × 6 + c′ = 0 ⇔ 16 − 18 + c′ = 0 ⇔ c′ = 2.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Une équation cartésienne de Δ est donc ",
              strong("4x − 3y + 2 = 0"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas prendre ",
              vec("n"),
              "(3 ; 4) comme vecteur normal à Δ (ce qui donnerait la parallèle à (BC) passant par A au lieu de la perpendiculaire).",
            ],
          },
        ],
      },
      {
        id: "geo-step-3",
        number: 3,
        title: "Coordonnées du projeté orthogonal H de A sur (BC)",
        question: [
          "Calculer les coordonnées du point H, point d’intersection des droites (BC) et Δ.",
        ],
        hints: [
          [
            "Le projeté orthogonal H appartient à la fois à (BC) et à Δ. Ses coordonnées (x ; y) sont donc l’unique solution du système formé par leurs deux équations cartésiennes.",
          ],
          [
            "Pour éliminer y dans le système { 3x + 4y = 11 ; 4x − 3y = −2 }, multiplie la première équation par 3 et la seconde par 4, puis additionne les deux lignes.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [strong("H(1 ; 2)"), "."],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Le projeté orthogonal H(x ; y) de A sur (BC) est le point d’intersection de (BC) et de la hauteur Δ. Ses coordonnées vérifient le système :",
            ],
          },
          {
            type: "system",
            equations: [
              { expr: ["3x + 4y = 11"], tag: ["(", sub("L", "1"), ")"] },
              { expr: ["4x − 3y = −2"], tag: ["(", sub("L", "2"), ")"] },
            ],
          },
          {
            type: "paragraph",
            content: [
              "On élimine y par combinaison linéaire 3",
              sub("L", "1"),
              " + 4",
              sub("L", "2"),
              " :",
            ],
          },
          {
            type: "formula",
            content: [
              "3(3x + 4y) + 4(4x − 3y) = 3 × 11 + 4 × (−2) ⇔ 9x + 16x = 33 − 8 ⇔ 25x = 25 ⇔ x = 1.",
            ],
          },
          {
            type: "paragraph",
            content: ["On reporte x = 1 dans (", sub("L", "1"), ") :"],
          },
          {
            type: "formula",
            content: ["3 × 1 + 4y = 11 ⇔ 4y = 8 ⇔ y = 2."],
          },
          {
            type: "paragraph",
            content: [
              "Le projeté orthogonal de A sur (BC) est donc le point ",
              strong("H(1 ; 2)"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "control",
            label: "Contrôle dans (L₂)",
            content: ["4 × 1 − 3 × 2 = 4 − 6 = −2."],
          },
        ],
      },
      {
        id: "geo-step-4",
        number: 4,
        title: "Calcul des longueurs AH et BC",
        question: [
          "Calculer la distance AH (distance du point A à la droite (BC)) et la longueur BC.",
        ],
        hints: [
          [
            "Dans un repère orthonormé, la norme d’un vecteur ",
            vec("v"),
            "(x ; y) vaut ",
            sqrt([sup("x", "2"), " + ", sup("y", "2")]),
            ".",
          ],
          [
            "Calcule d’abord ",
            vec("AH"),
            "(",
            sub("x", "H"),
            " − ",
            sub("x", "A"),
            " ; ",
            sub("y", "H"),
            " − ",
            sub("y", "A"),
            "). Pour BC, utilise ",
            vec("BC"),
            "(12 ; −9) = 3(4 ; −3) pour reconnaître le triplet pythagoricien (3 ; 4 ; 5) sans grands calculs.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [strong("AH = 5"), " et ", strong("BC = 15"), "."],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              vec("AH"),
              " a pour coordonnées (1 − 4 ; 2 − 6) = (−3 ; −4). Dans le repère orthonormé :",
            ],
          },
          {
            type: "formula",
            content: [
              "AH = ",
              sqrt(["(", "−3)", sup("", "2"), " + (−4)", sup("", "2")]),
              " = ",
              sqrt(["9 + 16"]),
              " = ",
              sqrt(["25"]),
              " = 5.",
            ],
          },
          {
            type: "paragraph",
            content: [
              vec("BC"),
              " a pour coordonnées (12 ; −9). Dans le repère orthonormé :",
            ],
          },
          {
            type: "formula",
            content: [
              "BC = ",
              sqrt([sup("12", "2"), " + (−9)", sup("", "2")]),
              " = ",
              sqrt(["144 + 81"]),
              " = ",
              sqrt(["225"]),
              " = 15.",
            ],
          },
          {
            type: "note",
            tone: "alt",
            label: "Calcul rapide sans poser 144 + 81",
            content: [
              vec("BC"),
              " = 3(4 ; −3), donc BC = 3 ",
              sqrt([sup("4", "2"), " + (−3)", sup("", "2")]),
              " = 3 × 5 = 15.",
            ],
          },
        ],
      },
      {
        id: "geo-step-5",
        number: 5,
        title: "Aire exacte du triangle ABC",
        question: [
          "Déduire des questions précédentes l’aire exacte du triangle ABC.",
        ],
        hints: [
          [
            "La droite (AH) est perpendiculaire à (BC) et H ∈ (BC) : le segment [AH] est la hauteur relative au côté [BC].",
          ],
          [
            "Applique la formule ",
            sub("𝒜", "ABC"),
            " = ",
            frac(["base × hauteur"], ["2"]),
            " = ",
            frac(["BC × AH"], ["2"]),
            ".",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              sub("𝒜", "ABC"),
              " = ",
              frac(["75"], ["2"]),
              " = ",
              strong("37,5 unités d’aire"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Puisque H est le projeté orthogonal de A sur la droite (BC), la longueur AH est la hauteur du triangle ABC relative à la base [BC]. L’aire du triangle ABC vaut donc :",
            ],
          },
          {
            type: "formula",
            content: [
              sub("𝒜", "ABC"),
              " = ",
              frac(["BC × AH"], ["2"]),
              " = ",
              frac(["15 × 5"], ["2"]),
              " = ",
              frac(["75"], ["2"]),
              " = 37,5 unités d’aire.",
            ],
          },
        ],
      },
    ],
    sampleWriting: {
      title: "Exemple de rédaction (questions 2 et 3)",
      blocks: [
        {
          type: "paragraph",
          content: [
            "La hauteur Δ issue de A est la droite passant par A(4 ; 6) et perpendiculaire à la droite (BC). Le vecteur ",
            vec("BC"),
            "(12 ; −9) dirigeant (BC), il est normal à Δ. Comme ",
            vec("BC"),
            " = 3 ",
            vec("u"),
            " avec ",
            vec("u"),
            "(4 ; −3), le vecteur ",
            vec("u"),
            "(4 ; −3) est aussi un vecteur normal à Δ.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Une équation cartésienne de Δ est donc de la forme 4x − 3y + c′ = 0. Or A(4 ; 6) ∈ Δ, d’où 4 × 4 − 3 × 6 + c′ = 0, soit c′ = 2. La droite Δ admet donc pour équation cartésienne 4x − 3y + 2 = 0.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Par définition, le projeté orthogonal H(x ; y) de A sur (BC) est le point d’intersection des droites (BC) et Δ. Ses coordonnées vérifient le système :",
          ],
        },
        {
          type: "system",
          equations: [
            { expr: ["3x + 4y = 11"] },
            { expr: ["4x − 3y = −2"] },
          ],
        },
        {
          type: "paragraph",
          content: [
            "En formant la combinaison 3(3x + 4y) + 4(4x − 3y) = 33 − 8, on obtient 25x = 25, donc x = 1. En remplaçant x par 1 dans 3x + 4y = 11, il vient 4y = 8, donc y = 2. On vérifie dans la seconde équation : 4 × 1 − 3 × 2 = −2.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Le projeté orthogonal de A sur (BC) est donc le point H(1 ; 2).",
          ],
        },
      ],
    },
    methodTakeaways: [
      [
        "Un vecteur ",
        vec("n"),
        "(a ; b) non nul est normal à (BC) si et seulement si ",
        vec("BC"),
        " · ",
        vec("n"),
        " = 0 (en repère orthonormé) ; l’équation cartésienne s’écrit alors ax + by + c = 0.",
      ],
      [
        "Pour la perpendiculaire à (BC), utiliser un vecteur directeur de (BC) (simplifié par un facteur commun si possible) comme vecteur normal.",
      ],
      [
        "Le projeté orthogonal H s’obtient en résolvant le système des équations de la droite et de la perpendiculaire, puis se contrôle dans les deux équations.",
      ],
      [
        "Factoriser les coordonnées d’un vecteur (ici (12 ; −9) = 3(4 ; −3)) simplifie le calcul de norme sans calculatrice.",
      ],
    ],
  },

  // =========================================================================
  // EXERCICE 4 — Second degré et optimisation (rattaché à : Second degré)
  // =========================================================================
  {
    id: "prem-second-degre-1",
    order: 4,
    chapterId: "second-degre",
    chapterLabel: "Second degré",
    focusLabel: "Second degré et optimisation",
    title: "Second degré, forme canonique, signe et optimisation",
    subtitle:
      "Modélisation, forme canonique sans calculatrice, variations exactes, factorisation, tableau de signe et inéquation d’objectif.",
    objectives: [
      [
        "Modéliser une situation concrète par une fonction polynôme du second degré et établir sa forme développée.",
      ],
      [
        "Déterminer la forme canonique d’un polynôme du second degré sans calculatrice.",
      ],
      [
        "En déduire le tableau de variations et l’extremum exact d’une fonction du second degré sur un intervalle donné.",
      ],
      [
        "Résoudre une équation du second degré, factoriser un polynôme du second degré et dresser son tableau de signe.",
      ],
      [
        "Résoudre une inéquation du second degré associée à un objectif concret et interpréter l’ensemble des solutions.",
      ],
    ],
    statementContext: [
      {
        type: "paragraph",
        content: [
          "Une association culturelle municipale organise une soirée ciné-débat dans une salle de 120 places. Le prix d’un billet est fixé à x euros, avec x ∈ [2 ; 24].",
        ],
      },
      {
        type: "paragraph",
        content: [
          "D’après une enquête préalable, le nombre de spectateurs est modélisé en fonction du tarif x par l’expression 120 − 5x.",
        ],
      },
      {
        type: "paragraph",
        content: [
          "L’association supporte des frais fixes de 360 € (location du matériel de projection et droits de diffusion) et offre à chaque spectateur un livret et une boisson dont le coût s’élève à 2 € par personne.",
        ],
      },
      {
        type: "paragraph",
        content: [
          "On note B(x) le bénéfice (résultat net, en euros) réalisé par l’association lorsque le billet est vendu x euros.",
        ],
      },
    ],
    statementQuestions: [
      [
        "Exprimer la recette totale R(x) et le coût total C(x) en fonction de x, puis montrer que, pour tout x ∈ [2 ; 24], B(x) = −5",
        sup("x", "2"),
        " + 130x − 600.",
      ],
      [
        "Déterminer la forme canonique de B(x) et montrer que, pour tout x ∈ [2 ; 24], B(x) = −5",
        sup("(x − 13)", "2"),
        " + 245.",
      ],
      [
        "En déduire le tableau de variations complet de B sur [2 ; 24] (valeurs exactes aux bornes et au sommet). Quel tarif maximise le bénéfice ? Préciser le bénéfice maximal et le nombre de spectateurs correspondant.",
      ],
      [
        "Résoudre dans [2 ; 24] l’équation B(x) = 0, en déduire la forme factorisée de B(x) puis étudier le signe de B(x) sur [2 ; 24]. Pour quels tarifs la soirée est-elle rentable (bénéfice positif ou nul) ?",
      ],
      [
        "L’association souhaite dégager un bénéfice d’au moins 200 € pour financer l’achat de matériel. Résoudre dans [2 ; 24] l’inéquation B(x) ⩾ 200 et interpréter le résultat.",
      ],
    ],
    steps: [
      {
        id: "sd-step-1",
        number: 1,
        title: "Modélisation et forme développée de B(x)",
        question: [
          "Exprimer R(x) et C(x) en fonction de x, puis démontrer que B(x) = −5",
          sup("x", "2"),
          " + 130x − 600 pour tout x ∈ [2 ; 24].",
        ],
        hints: [
          [
            "La recette est le produit du prix d’un billet par le nombre de spectateurs : R(x) = x(120 − 5x). Le coût total est la somme des frais fixes et du coût variable (2 € par spectateur).",
          ],
          [
            "Le bénéfice vaut B(x) = R(x) − C(x). N’oublie pas les parenthèses autour de C(x) lors de la soustraction avant de réduire.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              strong("R(x) = −5"),
              sup("x", "2"),
              strong(" + 120x"),
              ", ",
              strong("C(x) = 600 − 10x"),
              ", et ",
              strong("B(x) = −5"),
              sup("x", "2"),
              strong(" + 130x − 600"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Pour tout x ∈ [2 ; 24], le nombre de spectateurs vaut 120 − 5x (qui est bien compris entre 0 et 110, donc inférieur à la capacité de 120 places).",
            ],
          },
          {
            type: "list",
            items: [
              [
                "La recette totale (en euros) est : R(x) = x(120 − 5x) = −5",
                sup("x", "2"),
                " + 120x.",
              ],
              [
                "Le coût total (en euros) est la somme des frais fixes et du coût par spectateur : C(x) = 360 + 2(120 − 5x) = 360 + 240 − 10x = 600 − 10x.",
              ],
            ],
          },
          {
            type: "paragraph",
            content: ["Le bénéfice net vaut donc :"],
          },
          {
            type: "formula",
            content: [
              "B(x) = R(x) − C(x) = (−5",
              sup("x", "2"),
              " + 120x) − (600 − 10x) = −5",
              sup("x", "2"),
              " + 120x − 600 + 10x = −5",
              sup("x", "2"),
              " + 130x − 600.",
            ],
          },
          {
            type: "note",
            tone: "alt",
            label: "Méthode alternative",
            content: [
              "Chaque spectateur rapporte une marge unitaire de x − 2 euros, d’où B(x) = (x − 2)(120 − 5x) − 360 = 120x − 5",
              sup("x", "2"),
              " − 240 + 10x − 360 = −5",
              sup("x", "2"),
              " + 130x − 600.",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Bien distribuer le signe « − » devant C(x) = 600 − 10x, ce qui transforme −10x en +10x (et non −10x).",
            ],
          },
        ],
      },
      {
        id: "sd-step-2",
        number: 2,
        title: "Forme canonique de B(x)",
        question: [
          "Mettre le polynôme B(x) = −5",
          sup("x", "2"),
          " + 130x − 600 sous forme canonique et montrer que B(x) = −5",
          sup("(x − 13)", "2"),
          " + 245.",
        ],
        hints: [
          [
            "Mets d’abord le coefficient dominant −5 en facteur dans les deux premiers termes : −5",
            sup("x", "2"),
            " + 130x = −5(",
            sup("x", "2"),
            " − 26x).",
          ],
          [
            "Reconnais dans ",
            sup("x", "2"),
            " − 26x le début du carré ",
            sup("(x − 13)", "2"),
            " = ",
            sup("x", "2"),
            " − 26x + 169, donc ",
            sup("x", "2"),
            " − 26x = ",
            sup("(x − 13)", "2"),
            " − 169. Tu peux aussi utiliser les formules α = −",
            frac(["b"], ["2a"]),
            " et β = B(α).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Pour tout x ∈ [2 ; 24], ",
              strong("B(x) = −5"),
              sup("(x − 13)", "2"),
              strong(" + 245"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Pour tout x ∈ [2 ; 24], on factorise par −5 les deux termes en x :",
            ],
          },
          {
            type: "formula",
            content: ["B(x) = −5(", sup("x", "2"), " − 26x) − 600."],
          },
          {
            type: "paragraph",
            content: [
              "Or ",
              sup("(x − 13)", "2"),
              " = ",
              sup("x", "2"),
              " − 26x + 169, donc ",
              sup("x", "2"),
              " − 26x = ",
              sup("(x − 13)", "2"),
              " − 169. On substitue :",
            ],
          },
          {
            type: "formula",
            content: [
              "B(x) = −5[",
              sup("(x − 13)", "2"),
              " − 169] − 600 = −5",
              sup("(x − 13)", "2"),
              " + 5 × 169 − 600.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Comme 5 × 169 = 5 × (170 − 1) = 850 − 5 = 845, on obtient :",
            ],
          },
          {
            type: "formula",
            content: [
              "B(x) = −5",
              sup("(x − 13)", "2"),
              " + 845 − 600 = −5",
              sup("(x − 13)", "2"),
              " + 245.",
            ],
          },
          {
            type: "note",
            tone: "alt",
            label: "Méthode alternative par les formules",
            content: [
              "Avec a = −5, b = 130 et c = −600, on a α = −",
              frac(["b"], ["2a"]),
              " = −",
              frac(["130"], ["2 × (−5)"]),
              " = 13 et β = B(13) = −5 × 169 + 130 × 13 − 600 = −845 + 1 690 − 600 = 245, d’où B(x) = −5",
              sup("(x − 13)", "2"),
              " + 245.",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Penser à multiplier −169 par −5 (ce qui donne +845) lorsqu’on développe les crochets, et vérifier la forme obtenue sur une valeur simple comme x = 13 ou x = 0.",
            ],
          },
        ],
      },
      {
        id: "sd-step-3",
        number: 3,
        title: "Variations de B et optimisation du bénéfice",
        question: [
          "Dresser le tableau de variations de B sur [2 ; 24] à partir de la forme canonique, puis déterminer le tarif optimal, le bénéfice maximal et le nombre de spectateurs associé.",
        ],
        hints: [
          [
            "Pour une fonction polynôme du second degré écrite sous forme canonique a",
            sup("(x − α)", "2"),
            " + β, le signe de a indique le sens de variation de part et d’autre de α (ici a = −5 < 0 et α = 13 ∈ [2 ; 24]).",
          ],
          [
            "Calcule les valeurs aux bornes B(2) et B(24) directement avec la forme canonique (remarque que 2 − 13 = −11 et 24 − 13 = 11, puis ",
            sup("11", "2"),
            " = 121).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "B est strictement croissante sur [2 ; 13] et strictement décroissante sur [13 ; 24], avec B(2) = −360, B(13) = 245 et B(24) = −360. Le bénéfice maximal vaut ",
              strong("245 €"),
              ", atteint pour un billet à ",
              strong("13 €"),
              " et ",
              strong("55 spectateurs"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "La fonction B est une fonction polynôme du second degré de forme canonique B(x) = −5",
              sup("(x − 13)", "2"),
              " + 245, avec a = −5 < 0, α = 13 ∈ [2 ; 24] et β = 245.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Comme a < 0, la fonction B est ",
              strong("strictement croissante sur [2 ; 13]"),
              " et ",
              strong("strictement décroissante sur [13 ; 24]"),
              ". Elle atteint donc son maximum sur [2 ; 24] en x = 13, pour une valeur de B(13) = 245.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Calcul des valeurs aux bornes à l’aide de la forme canonique :",
            ],
          },
          {
            type: "list",
            items: [
              [
                "B(2) = −5",
                sup("(2 − 13)", "2"),
                " + 245 = −5 × ",
                sup("(−11)", "2"),
                " + 245 = −5 × 121 + 245 = −605 + 245 = −360 ;",
              ],
              [
                "B(24) = −5",
                sup("(24 − 13)", "2"),
                " + 245 = −5 × ",
                sup("11", "2"),
                " + 245 = −5 × 121 + 245 = −605 + 245 = −360.",
              ],
            ],
          },
          {
            type: "variation-table",
            caption: "Tableau de variations de B sur [2 ; 24]",
            headerLabel: ["x"],
            values: [["2"], ["]2 ; 13["], ["13"], ["]13 ; 24["], ["24"]],
            variationLabel: ["Variations de B"],
            variations: [
              { kind: "value", value: ["−360"] },
              { kind: "up" },
              { kind: "value", value: ["245"] },
              { kind: "down" },
              { kind: "value", value: ["−360"] },
            ],
          },
          {
            type: "paragraph",
            content: [
              "Pour le tarif optimal x = 13 €, le nombre de spectateurs est :",
            ],
          },
          {
            type: "formula",
            content: ["120 − 5 × 13 = 120 − 65 = 55."],
          },
          {
            type: "note",
            tone: "interpretation",
            label: "Conclusion",
            content: [
              "Le bénéfice est maximal pour un billet vendu ",
              strong("13 €"),
              " ; il s’élève alors à ",
              strong("245 €"),
              ", avec ",
              strong("55 spectateurs"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas confondre la valeur du maximum (245 €) avec la valeur de la variable en laquelle ce maximum est atteint (x = 13 €), et penser à vérifier que 13 appartient bien à l’intervalle d’étude [2 ; 24].",
            ],
          },
        ],
      },
      {
        id: "sd-step-4",
        number: 4,
        title: "Racines, forme factorisée et signe de B(x) sur [2 ; 24]",
        question: [
          "Résoudre B(x) = 0 dans [2 ; 24], écrire la forme factorisée de B(x), dresser son tableau de signe et en déduire les tarifs pour lesquels la soirée est rentable.",
        ],
        hints: [
          [
            "La forme canonique rend l’équation très rapide : −5",
            sup("(x − 13)", "2"),
            " + 245 = 0 ⇔ ",
            sup("(x − 13)", "2"),
            " = ",
            frac(["245"], ["5"]),
            " = 49. (Tu peux aussi calculer le discriminant Δ = ",
            sup("b", "2"),
            " − 4ac.)",
          ],
          [
            "Une fois les deux racines ",
            sub("x", "1"),
            " et ",
            sub("x", "2"),
            " trouvées, la forme factorisée s’écrit a(x − ",
            sub("x", "1"),
            ")(x − ",
            sub("x", "2"),
            ") (sans oublier le facteur a = −5). Un polynôme du second degré est du signe de a à l’extérieur des racines et du signe contraire entre les racines.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Solutions de B(x) = 0 : ",
              strong("6 et 20"),
              " ; forme factorisée : ",
              strong("B(x) = −5(x − 6)(x − 20)"),
              " ; B(x) ⩾ 0 pour ",
              strong("x ∈ [6 ; 20]"),
              " (tarifs compris entre 6 € et 20 € inclus).",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              strong("Résolution de B(x) = 0"),
              " à partir de la forme canonique :",
            ],
          },
          {
            type: "formula",
            content: [
              "B(x) = 0 ⇔ −5",
              sup("(x − 13)", "2"),
              " + 245 = 0 ⇔ ",
              sup("(x − 13)", "2"),
              " = ",
              frac(["245"], ["5"]),
              " = 49.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Comme 49 = ",
              sup("7", "2"),
              ", on obtient x − 13 = −7 ou x − 13 = 7, soit x = 6 ou x = 20. Les deux racines 6 et 20 appartiennent bien à [2 ; 24].",
            ],
          },
          {
            type: "note",
            tone: "alt",
            label: "Méthode alternative par le discriminant",
            content: [
              "Δ = ",
              sup("130", "2"),
              " − 4 × (−5) × (−600) = 16 900 − 12 000 = 4 900 = ",
              sup("70", "2"),
              " > 0, d’où ",
              sub("x", "1"),
              " = ",
              frac(["−130 + 70"], ["2 × (−5)"]),
              " = ",
              frac(["−60"], ["−10"]),
              " = 6 et ",
              sub("x", "2"),
              " = ",
              frac(["−130 − 70"], ["2 × (−5)"]),
              " = ",
              frac(["−200"], ["−10"]),
              " = 20.",
            ],
          },
          {
            type: "paragraph",
            content: [strong("Forme factorisée"), " : pour tout x ∈ [2 ; 24],"],
          },
          {
            type: "formula",
            content: ["B(x) = −5(x − 6)(x − 20)."],
          },
          {
            type: "paragraph",
            content: [
              strong("Signe de B(x) sur [2 ; 24]"),
              " : comme le coefficient dominant est a = −5 < 0, B(x) est strictement négatif à l’extérieur des racines et strictement positif entre les racines.",
            ],
          },
          {
            type: "data-table",
            caption: "Tableau de signe de B(x) sur [2 ; 24]",
            headers: [
              ["x"],
              ["2"],
              ["]2 ; 6["],
              ["6"],
              ["]6 ; 20["],
              ["20"],
              ["]20 ; 24["],
              ["24"],
            ],
            rows: [
              [
                ["Signe de B(x)"],
                [""],
                ["−"],
                ["0"],
                ["+"],
                ["0"],
                ["−"],
                [""],
              ],
            ],
          },
          {
            type: "note",
            tone: "interpretation",
            label: "Conclusion",
            content: [
              "La soirée est rentable (B(x) ⩾ 0) pour tout tarif x appartenant à l’intervalle ",
              strong("[6 ; 20]"),
              ", c’est-à-dire entre ",
              strong("6 € et 20 € inclus"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas oublier le coefficient a = −5 dans la forme factorisée, et ne pas inverser la règle de signe (ici a < 0, donc le polynôme est positif ",
              em("entre"),
              " les racines).",
            ],
          },
        ],
      },
      {
        id: "sd-step-5",
        number: 5,
        title: "Résolution de l’inéquation B(x) ⩾ 200",
        question: [
          "Résoudre dans [2 ; 24] l’inéquation B(x) ⩾ 200 et interpréter le résultat dans le contexte.",
        ],
        hints: [
          [
            "Utilise la forme canonique −5",
            sup("(x − 13)", "2"),
            " + 245 ⩾ 200, isole ",
            sup("(x − 13)", "2"),
            " en faisant attention au signe lors de la division par −5.",
          ],
          [
            "Rappelle-toi que pour k > 0, ",
            sup("X", "2"),
            " ⩽ ",
            sup("k", "2"),
            " ⇔ −k ⩽ X ⩽ k. (Ou bien ramène-toi à −5",
            sup("x", "2"),
            " + 130x − 800 ⩾ 0, puis divise par −5 pour étudier le signe de ",
            sup("x", "2"),
            " − 26x + 160 ⩽ 0.)",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "L’ensemble des solutions dans [2 ; 24] est ",
              strong("[10 ; 16]"),
              " : l’association doit fixer le prix du billet entre ",
              strong("10 € et 16 € inclus"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["Pour tout x ∈ [2 ; 24] :"],
          },
          {
            type: "formula",
            content: [
              "B(x) ⩾ 200 ⇔ −5",
              sup("(x − 13)", "2"),
              " + 245 ⩾ 200 ⇔ −5",
              sup("(x − 13)", "2"),
              " ⩾ −45.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "En divisant les deux membres par −5 < 0, on inverse le sens de l’inégalité :",
            ],
          },
          {
            type: "formula",
            content: [sup("(x − 13)", "2"), " ⩽ 9."],
          },
          {
            type: "paragraph",
            content: [
              "Comme 9 = ",
              sup("3", "2"),
              ", cette inéquation équivaut à :",
            ],
          },
          {
            type: "formula",
            content: ["−3 ⩽ x − 13 ⩽ 3 ⇔ 10 ⩽ x ⩽ 16."],
          },
          {
            type: "paragraph",
            content: [
              "L’intervalle [10 ; 16] est inclus dans [2 ; 24] : c’est donc l’ensemble des solutions.",
            ],
          },
          {
            type: "note",
            tone: "alt",
            label: "Méthode alternative par le discriminant",
            content: [
              "B(x) ⩾ 200 ⇔ −5",
              sup("x", "2"),
              " + 130x − 800 ⩾ 0 ⇔ ",
              sup("x", "2"),
              " − 26x + 160 ⩽ 0. Le discriminant vaut Δ = ",
              sup("(−26)", "2"),
              " − 4 × 1 × 160 = 676 − 640 = 36 = ",
              sup("6", "2"),
              ", d’où les racines ",
              frac(["26 − 6"], ["2"]),
              " = 10 et ",
              frac(["26 + 6"], ["2"]),
              " = 16. Comme le coefficient de ",
              sup("x", "2"),
              " est 1 > 0, le polynôme est négatif ou nul entre ses racines, soit sur [10 ; 16].",
            ],
          },
          {
            type: "note",
            tone: "interpretation",
            label: "Interprétation",
            content: [
              "Pour dégager un bénéfice d’au moins 200 €, l’association doit fixer le prix du billet entre ",
              strong("10 € et 16 € inclus"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Inverser le sens de l’inégalité lorsqu’on divise par −5 < 0, et ne pas oublier la borne inférieure en passant de ",
              sup("(x − 13)", "2"),
              " ⩽ 9 à −3 ⩽ x − 13 ⩽ 3 (écrire seulement x − 13 ⩽ 3 est faux).",
            ],
          },
        ],
      },
    ],
    sampleWriting: {
      title: "Exemple de rédaction (questions 2 et 5)",
      blocks: [
        {
          type: "paragraph",
          content: [
            "Pour tout réel x ∈ [2 ; 24], on factorise par −5 les termes en x de l’expression de B(x) :",
          ],
        },
        {
          type: "formula",
          content: ["B(x) = −5(", sup("x", "2"), " − 26x) − 600."],
        },
        {
          type: "paragraph",
          content: [
            "Or ",
            sup("(x − 13)", "2"),
            " = ",
            sup("x", "2"),
            " − 26x + 169, donc ",
            sup("x", "2"),
            " − 26x = ",
            sup("(x − 13)", "2"),
            " − 169. On en déduit :",
          ],
        },
        {
          type: "formula",
          content: [
            "B(x) = −5[",
            sup("(x − 13)", "2"),
            " − 169] − 600 = −5",
            sup("(x − 13)", "2"),
            " + 845 − 600 = −5",
            sup("(x − 13)", "2"),
            " + 245.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Pour déterminer les tarifs assurant un bénéfice d’au moins 200 €, on résout dans [2 ; 24] l’inéquation B(x) ⩾ 200 :",
          ],
        },
        {
          type: "formula",
          content: [
            "B(x) ⩾ 200 ⇔ −5",
            sup("(x − 13)", "2"),
            " + 245 ⩾ 200 ⇔ −5",
            sup("(x − 13)", "2"),
            " ⩾ −45.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "En divisant par −5 < 0, le sens de l’inégalité change :",
          ],
        },
        {
          type: "formula",
          content: [
            sup("(x − 13)", "2"),
            " ⩽ 9 ⇔ −3 ⩽ x − 13 ⩽ 3 ⇔ 10 ⩽ x ⩽ 16.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Comme [10 ; 16] ⊂ [2 ; 24], l’ensemble des solutions est [10 ; 16]. L’association doit donc vendre le billet entre 10 € et 16 € inclus pour obtenir un bénéfice d’au moins 200 €.",
          ],
        },
      ],
    },
    methodTakeaways: [
      [
        "Dans un problème d’optimisation, vérifier que l’intervalle d’étude est cohérent avec le contexte (effectifs positifs, capacité maximale) et contrôler la forme développée sur une valeur simple.",
      ],
      [
        "La forme canonique a",
        sup("(x − α)", "2"),
        " + β donne immédiatement le sens de variation, l’abscisse α et la valeur β de l’extremum, sans avoir besoin de dériver.",
      ],
      [
        "Pour résoudre a",
        sup("(x − α)", "2"),
        " + β = k ou a",
        sup("(x − α)", "2"),
        " + β ⩾ k, la forme canonique évite souvent de manipuler de grands discriminants.",
      ],
      [
        "Toujours penser au facteur a dans la forme factorisée a(x − ",
        sub("x", "1"),
        ")(x − ",
        sub("x", "2"),
        ") et appliquer la règle « signe de a à l’extérieur des racines ».",
      ],
      [
        "En divisant une inégalité par un nombre négatif, changer immédiatement le sens de l’inégalité, puis vérifier une valeur test (ici x = 13 donne 245 ⩾ 200).",
      ],
    ],
  },

  // =========================================================================
  // EXERCICE 5 — Suites arithmético-géométriques et Python (rattaché à : Suites)
  // =========================================================================
  {
    id: "prem-suites-python-1",
    order: 5,
    chapterId: "suites",
    chapterLabel: "Suites",
    focusLabel: "Suites et algorithme Python",
    title:
      "Suites arithmético-géométriques, suite auxiliaire géométrique et algorithme Python",
    subtitle:
      "Relation de récurrence, suite auxiliaire géométrique, forme explicite, sens de variation et recherche de seuil Python.",
    objectives: [
      [
        "Traduire une évolution annuelle combinant pourcentage et ajout constant par une relation de récurrence ",
        sub("u", "n+1"),
        " = a ",
        sub("u", "n"),
        " + b, et calculer les premiers termes sans calculatrice.",
      ],
      [
        "Démontrer qu’une suite auxiliaire (",
        sub("v", "n"),
        ") est géométrique en établissant ",
        sub("v", "n+1"),
        " = q ",
        sub("v", "n"),
        " pour tout entier naturel n.",
      ],
      [
        "Déduire l’expression explicite de ",
        sub("v", "n"),
        ", puis de ",
        sub("u", "n"),
        ", en fonction de n.",
      ],
      [
        "Étudier le sens de variation de (",
        sub("u", "n"),
        ") par le signe de ",
        sub("u", "n+1"),
        " − ",
        sub("u", "n"),
        " et conjecturer son comportement lorsque n devient très grand.",
      ],
      [
        "Compléter, tracer à la main et interpréter une fonction Python de recherche de seuil, sans calculatrice.",
      ],
    ],
    statementContext: [
      {
        type: "paragraph",
        content: [
          "En 2026, la consommation annuelle d’électricité d’un complexe sportif municipal est de 800 MWh.",
        ],
      },
      {
        type: "paragraph",
        content: [
          "Grâce à un plan de rénovation énergétique, la consommation de l’année précédente diminue chaque année de 20 %, mais la mise en service régulière de nouveaux équipements ajoute chaque année une consommation fixe de 60 MWh.",
        ],
      },
      {
        type: "paragraph",
        content: [
          "Pour tout entier naturel n, on note ",
          sub("u", "n"),
          " la consommation annuelle d’électricité (en MWh) du complexe sportif lors de l’année 2026 + n. On a ainsi ",
          sub("u", "0"),
          " = 800.",
        ],
      },
    ],
    statementQuestions: [
      [
        "Justifier que, pour tout entier naturel n, ",
        sub("u", "n+1"),
        " = 0,8 ",
        sub("u", "n"),
        " + 60. Calculer ",
        sub("u", "1"),
        " et ",
        sub("u", "2"),
        ", puis justifier que la suite (",
        sub("u", "n"),
        ") n’est ni arithmétique ni géométrique.",
      ],
      [
        "On définit la suite (",
        sub("v", "n"),
        ") pour tout entier naturel n par ",
        sub("v", "n"),
        " = ",
        sub("u", "n"),
        " − 300. Calculer ",
        sub("v", "0"),
        ", puis démontrer que la suite (",
        sub("v", "n"),
        ") est géométrique de raison q = 0,8.",
      ],
      [
        "Exprimer ",
        sub("v", "n"),
        ", puis ",
        sub("u", "n"),
        ", en fonction de n. Vérifier que la formule obtenue redonne bien la valeur de ",
        sub("u", "2"),
        ".",
      ],
      [
        "Étudier le sens de variation de la suite (",
        sub("u", "n"),
        "), puis conjecturer l’évolution de la consommation annuelle d’électricité lorsque n devient très grand.",
      ],
      {
        content: [
          "On souhaite déterminer la première année à partir de laquelle la consommation annuelle deviendra ",
          strong("strictement inférieure à 550 MWh"),
          ". On considère la fonction Python incomplète ci-dessous :",
        ],
        blocks: [
          {
            type: "code",
            language: "python",
            label: "Fonction Python à compléter",
            code: [
              "def seuil():",
              "    n = 0",
              "    u = 800",
              "    while ...:",
              "        u = ...",
              "        n = n + 1",
              "    return n",
            ].join("\n"),
          },
        ],
        after: [
          "Compléter les deux lignes comportant ",
          code("..."),
          ", déterminer la valeur renvoyée par ",
          code("seuil()"),
          " en dressant un tableau de trace sans calculatrice, puis interpréter le résultat dans le contexte de l’exercice (en précisant l’année).",
        ],
      },
    ],
    steps: [
      {
        id: "suites-step-1",
        number: 1,
        title: "Relation de récurrence, premiers termes et nature de (uₙ)",
        question: [
          "Justifier que ",
          sub("u", "n+1"),
          " = 0,8 ",
          sub("u", "n"),
          " + 60, calculer ",
          sub("u", "1"),
          " et ",
          sub("u", "2"),
          ", puis montrer que (",
          sub("u", "n"),
          ") n’est ni arithmétique ni géométrique.",
        ],
        hints: [
          [
            "Une diminution de 20 % correspond au coefficient multiplicateur 1 − ",
            frac(["20"], ["100"]),
            " = 0,8 (soit ",
            frac(["4"], ["5"]),
            "). Pour calculer 0,8 × N sans calculatrice, tu peux calculer N − 0,2N (retirer un cinquième).",
          ],
          [
            "Pour prouver qu’une suite n’est pas arithmétique, compare ",
            sub("u", "1"),
            " − ",
            sub("u", "0"),
            " et ",
            sub("u", "2"),
            " − ",
            sub("u", "1"),
            ". Pour prouver qu’elle n’est pas géométrique, compare ",
            frac([sub("u", "1")], [sub("u", "0")]),
            " et ",
            frac([sub("u", "2")], [sub("u", "1")]),
            " (par exemple avec un produit en croix).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              strong("u"),
              sub("", "1"),
              strong(" = 700"),
              " et ",
              strong("u"),
              sub("", "2"),
              strong(" = 620"),
              " ; la suite (",
              sub("u", "n"),
              ") n’est ni arithmétique (différences −100 ≠ −80) ni géométrique (quotients ",
              frac(["7"], ["8"]),
              " ≠ ",
              frac(["31"], ["35"]),
              ").",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Une baisse de 20 % revient à multiplier par 1 − ",
              frac(["20"], ["100"]),
              " = 0,8. En ajoutant les 60 MWh dus aux nouveaux équipements, on obtient pour tout entier naturel n :",
            ],
          },
          {
            type: "formula",
            content: [sub("u", "n+1"), " = 0,8 ", sub("u", "n"), " + 60."],
          },
          {
            type: "paragraph",
            content: ["Calcul des premiers termes :"],
          },
          {
            type: "list",
            items: [
              [sub("u", "1"), " = 0,8 × 800 + 60 = 640 + 60 = 700 ;"],
              [sub("u", "2"), " = 0,8 × 700 + 60 = 560 + 60 = 620."],
            ],
          },
          {
            type: "paragraph",
            content: ["Étude de la nature de (", sub("u", "n"), ") :"],
          },
          {
            type: "list",
            items: [
              [
                sub("u", "1"),
                " − ",
                sub("u", "0"),
                " = 700 − 800 = −100 et ",
                sub("u", "2"),
                " − ",
                sub("u", "1"),
                " = 620 − 700 = −80. Comme ",
                sub("u", "1"),
                " − ",
                sub("u", "0"),
                " ≠ ",
                sub("u", "2"),
                " − ",
                sub("u", "1"),
                ", la suite (",
                sub("u", "n"),
                ") ",
                strong("n’est pas arithmétique"),
                ".",
              ],
              [
                frac([sub("u", "1")], [sub("u", "0")]),
                " = ",
                frac(["700"], ["800"]),
                " = ",
                frac(["7"], ["8"]),
                " et ",
                frac([sub("u", "2")], [sub("u", "1")]),
                " = ",
                frac(["620"], ["700"]),
                " = ",
                frac(["31"], ["35"]),
                ". Or 7 × 35 = 245 et 8 × 31 = 248 ≠ 245, donc ",
                frac([sub("u", "1")], [sub("u", "0")]),
                " ≠ ",
                frac([sub("u", "2")], [sub("u", "1")]),
                " : la suite (",
                sub("u", "n"),
                ") ",
                strong("n’est pas géométrique"),
                ".",
              ],
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Une baisse de 20 % se traduit par une multiplication par 0,8, et non par 0,2 ; par ailleurs, un seul contre-exemple suffit pour démontrer qu’une suite n’est pas arithmétique ou pas géométrique, mais jamais pour prouver qu’elle l’est.",
            ],
          },
        ],
      },
      {
        id: "suites-step-2",
        number: 2,
        title: "Démonstration que la suite auxiliaire (vₙ) est géométrique",
        question: [
          "Calculer ",
          sub("v", "0"),
          " et démontrer que, pour tout entier naturel n, ",
          sub("v", "n+1"),
          " = 0,8 ",
          sub("v", "n"),
          ".",
        ],
        hints: [
          [
            "Pars de la définition au rang n + 1, c’est-à-dire ",
            sub("v", "n+1"),
            " = ",
            sub("u", "n+1"),
            " − 300, puis remplace ",
            sub("u", "n+1"),
            " par 0,8 ",
            sub("u", "n"),
            " + 60.",
          ],
          [
            "Après réduction, factorise l’expression obtenue par 0,8 en remarquant que 240 = 0,8 × 300, afin de faire apparaître ",
            sub("u", "n"),
            " − 300 = ",
            sub("v", "n"),
            ".",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "(",
              sub("v", "n"),
              ") est ",
              strong("géométrique de premier terme v"),
              sub("", "0"),
              strong(" = 500 et de raison q = 0,8"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["Premier terme :"],
          },
          {
            type: "formula",
            content: [
              sub("v", "0"),
              " = ",
              sub("u", "0"),
              " − 300 = 800 − 300 = 500.",
            ],
          },
          {
            type: "paragraph",
            content: ["Pour tout entier naturel n :"],
          },
          {
            type: "formula",
            content: [
              sub("v", "n+1"),
              " = ",
              sub("u", "n+1"),
              " − 300 = 0,8 ",
              sub("u", "n"),
              " + 60 − 300 = 0,8 ",
              sub("u", "n"),
              " − 240.",
            ],
          },
          {
            type: "paragraph",
            content: ["Or 0,8 × 300 = 240, donc :"],
          },
          {
            type: "formula",
            content: [
              sub("v", "n+1"),
              " = 0,8(",
              sub("u", "n"),
              " − 300) = 0,8 ",
              sub("v", "n"),
              ".",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Ainsi, pour tout n ∈ ℕ, ",
              sub("v", "n+1"),
              " = 0,8 ",
              sub("v", "n"),
              " : la suite (",
              sub("v", "n"),
              ") est ",
              strong("géométrique de premier terme "),
              sub("v", "0"),
              strong(" = 500 et de raison q = 0,8"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Il est indispensable d’écrire la démonstration pour un entier naturel n quelconque (et non de se contenter de vérifier que ",
              sub("v", "1"),
              "/",
              sub("v", "0"),
              " = 0,8 et ",
              sub("v", "2"),
              "/",
              sub("v", "1"),
              " = 0,8).",
            ],
          },
        ],
      },
      {
        id: "suites-step-3",
        number: 3,
        title: "Expressions explicites de vₙ et de uₙ en fonction de n",
        question: [
          "Exprimer ",
          sub("v", "n"),
          " puis ",
          sub("u", "n"),
          " en fonction de n, et contrôler la formule pour n = 2.",
        ],
        hints: [
          [
            "Pour une suite géométrique de premier terme ",
            sub("v", "0"),
            " et de raison q, le terme général est ",
            sub("v", "n"),
            " = ",
            sub("v", "0"),
            " × ",
            sup("q", "n"),
            ".",
          ],
          [
            "De la relation ",
            sub("v", "n"),
            " = ",
            sub("u", "n"),
            " − 300, déduis ",
            sub("u", "n"),
            " = ",
            sub("v", "n"),
            " + 300 (attention au signe de 300). Pour le contrôle en n = 2, calcule ",
            sup("0,8", "2"),
            " = 0,64.",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Pour tout n ∈ ℕ, ",
              sub("v", "n"),
              " = 500 × ",
              sup("0,8", "n"),
              " et ",
              sub("u", "n"),
              " = 300 + 500 × ",
              sup("0,8", "n"),
              ". Pour n = 2, ",
              sub("u", "2"),
              " = 300 + 500 × 0,64 = 620.",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Puisque (",
              sub("v", "n"),
              ") est géométrique de premier terme ",
              sub("v", "0"),
              " = 500 et de raison q = 0,8, on a pour tout entier naturel n :",
            ],
          },
          {
            type: "formula",
            content: [sub("v", "n"), " = 500 × ", sup("0,8", "n"), "."],
          },
          {
            type: "paragraph",
            content: [
              "Comme ",
              sub("v", "n"),
              " = ",
              sub("u", "n"),
              " − 300, on en déduit ",
              sub("u", "n"),
              " = ",
              sub("v", "n"),
              " + 300, c’est-à-dire, pour tout entier naturel n :",
            ],
          },
          {
            type: "formula",
            content: [sub("u", "n"), " = 300 + 500 × ", sup("0,8", "n"), "."],
          },
          {
            type: "note",
            tone: "control",
            label: "Contrôle pour n = 2",
            content: [
              sup("0,8", "2"),
              " = 0,64, donc 300 + 500 × 0,64 = 300 + 320 = 620, ce qui coïncide bien avec la valeur ",
              sub("u", "2"),
              " = 620 calculée à la question 1.",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Respecter les priorités opératoires : dans 300 + 500 × ",
              sup("0,8", "n"),
              ", on ne peut pas additionner 300 et 500 (ce n’est pas 800 × ",
              sup("0,8", "n"),
              ").",
            ],
          },
        ],
      },
      {
        id: "suites-step-4",
        number: 4,
        title: "Sens de variation de (uₙ) et conjecture à long terme",
        question: [
          "Démontrer que la suite (",
          sub("u", "n"),
          ") est strictement décroissante et conjecturer son comportement lorsque n devient très grand.",
        ],
        hints: [
          [
            "Calcule la différence ",
            sub("u", "n+1"),
            " − ",
            sub("u", "n"),
            " pour tout n ∈ ℕ en utilisant la formule explicite (ou en remarquant que ",
            sub("u", "n+1"),
            " − ",
            sub("u", "n"),
            " = ",
            sub("v", "n+1"),
            " − ",
            sub("v", "n"),
            "), puis factorise par ",
            sup("0,8", "n"),
            ".",
          ],
          [
            "Justifie que ",
            sup("0,8", "n"),
            " > 0 pour tout n ∈ ℕ. Pour la conjecture, observe comment évolue ",
            sup("0,8", "n"),
            " lorsque n devient très grand (puisque 0 < 0,8 < 1).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Pour tout n ∈ ℕ, ",
              sub("u", "n+1"),
              " − ",
              sub("u", "n"),
              " = −100 × ",
              sup("0,8", "n"),
              " < 0, donc (",
              sub("u", "n"),
              ") est ",
              strong("strictement décroissante"),
              ". Lorsque n devient très grand, ",
              sub("u", "n"),
              " se rapproche de ",
              strong("300 MWh"),
              " (en restant strictement supérieur à 300 MWh).",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["Pour tout entier naturel n :"],
          },
          {
            type: "formula",
            content: [
              sub("u", "n+1"),
              " − ",
              sub("u", "n"),
              " = (300 + 500 × ",
              sup("0,8", "n+1"),
              ") − (300 + 500 × ",
              sup("0,8", "n"),
              ") = 500 × ",
              sup("0,8", "n"),
              "(0,8 − 1) = −100 × ",
              sup("0,8", "n"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "alt",
            label: "Méthode alternative",
            content: [
              sub("u", "n+1"),
              " − ",
              sub("u", "n"),
              " = ",
              sub("v", "n+1"),
              " − ",
              sub("v", "n"),
              " = 0,8 ",
              sub("v", "n"),
              " − ",
              sub("v", "n"),
              " = −0,2 ",
              sub("v", "n"),
              " = −0,2 × 500 × ",
              sup("0,8", "n"),
              " = −100 × ",
              sup("0,8", "n"),
              ".",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Or, pour tout entier naturel n, ",
              sup("0,8", "n"),
              " > 0, donc −100 × ",
              sup("0,8", "n"),
              " < 0, c’est-à-dire ",
              sub("u", "n+1"),
              " − ",
              sub("u", "n"),
              " < 0. La suite (",
              sub("u", "n"),
              ") est donc ",
              strong("strictement décroissante"),
              ".",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Lorsque n devient très grand, comme 0 < 0,8 < 1, le facteur ",
              sup("0,8", "n"),
              " se rapproche de 0, donc 500 × ",
              sup("0,8", "n"),
              " se rapproche de 0. On conjecture ainsi que la consommation annuelle d’électricité ",
              strong("se stabilise vers 300 MWh"),
              " (tout en restant strictement supérieure à 300 MWh).",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Justifier explicitement la stricte positivité de ",
              sup("0,8", "n"),
              " avant de conclure sur le signe de ",
              sub("u", "n+1"),
              " − ",
              sub("u", "n"),
              ", et ne pas se contenter de constater que ",
              sub("u", "0"),
              " > ",
              sub("u", "1"),
              " > ",
              sub("u", "2"),
              ".",
            ],
          },
        ],
      },
      {
        id: "suites-step-5",
        number: 5,
        title: "Complétion, trace et interprétation de la fonction Python seuil()",
        question: [
          "Compléter la fonction Python ",
          code("seuil()"),
          ", dresser son tableau de trace à la main pour trouver la valeur renvoyée, puis interpréter ce résultat.",
        ],
        questionBlocks: [
          {
            type: "code",
            language: "python",
            label: "Fonction Python à compléter",
            code: [
              "def seuil():",
              "    n = 0",
              "    u = 800",
              "    while ...:",
              "        u = ...",
              "        n = n + 1",
              "    return n",
            ].join("\n"),
          },
        ],
        hints: [
          [
            "On veut s’arrêter dès que la consommation devient strictement inférieure à 550 (u < 550). La boucle ",
            code("while"),
            " doit donc continuer ",
            strong("tant que"),
            " la condition contraire est vraie : ",
            code("u >= 550"),
            ". À l’intérieur de la boucle, ",
            code("u"),
            " est mis à jour par la relation de récurrence.",
          ],
          [
            "Tu connais déjà ",
            sub("u", "0"),
            " = 800, ",
            sub("u", "1"),
            " = 700 et ",
            sub("u", "2"),
            " = 620. Calcule ",
            sub("u", "3"),
            " et ",
            sub("u", "4"),
            " exactement (avec 0,8 × 620 = 496, puis 0,8 × 556 = 444,8).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              code("while u >= 550:"),
              " et ",
              code("u = 0.8 * u + 60"),
              ". La fonction ",
              code("seuil()"),
              " renvoie ",
              strong("4"),
              " : la consommation passera strictement sous 550 MWh pour la première fois en ",
              strong("2030"),
              " (",
              sub("u", "4"),
              " = 504,8 MWh).",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [strong("Fonction Python complétée"), " :"],
          },
          {
            type: "code",
            language: "python",
            label: "Fonction Python complétée",
            code: [
              "def seuil():",
              "    n = 0",
              "    u = 800",
              "    while u >= 550:",
              "        u = 0.8 * u + 60",
              "        n = n + 1",
              "    return n",
            ].join("\n"),
          },
          {
            type: "paragraph",
            content: [
              strong("Tableau de trace (calculs exacts sans calculatrice)"),
              " :",
            ],
          },
          {
            type: "list",
            items: [
              [sub("u", "3"), " = 0,8 × 620 + 60 = 496 + 60 = 556 ;"],
              [
                sub("u", "4"),
                " = 0,8 × 556 + 60 = 444,8 + 60 = 504,8 (car 8 × 556 = 4 448, donc 0,8 × 556 = 444,8).",
              ],
            ],
          },
          {
            type: "data-table",
            caption: "Tableau de trace de la fonction seuil()",
            headers: [
              ["Passage dans la boucle"],
              ["Valeur de n"],
              ["Valeur de u"],
              ["Test ", code("u >= 550")],
            ],
            rows: [
              [["Initialisation"], ["0"], ["800"], ["Vrai (800 ⩾ 550)"]],
              [["Après 1re itération"], ["1"], ["700"], ["Vrai (700 ⩾ 550)"]],
              [["Après 2e itération"], ["2"], ["620"], ["Vrai (620 ⩾ 550)"]],
              [["Après 3e itération"], ["3"], ["556"], ["Vrai (556 ⩾ 550)"]],
              [
                ["Après 4e itération"],
                ["4"],
                ["504,8"],
                ["Faux (504,8 < 550) → arrêt"],
              ],
            ],
          },
          {
            type: "note",
            tone: "control",
            label: "Vérification à l’aide de la formule explicite",
            content: [
              sub("u", "n"),
              " < 550 ⇔ 300 + 500 × (",
              frac(["4"], ["5"]),
              ")",
              sup("", "n"),
              " < 550 ⇔ (",
              frac(["4"], ["5"]),
              ")",
              sup("", "n"),
              " < ",
              frac(["250"], ["500"]),
              " = ",
              frac(["1"], ["2"]),
              ". Or (",
              frac(["4"], ["5"]),
              ")",
              sup("", "3"),
              " = ",
              frac(["64"], ["125"]),
              " > ",
              frac(["1"], ["2"]),
              " car 2 × 64 = 128 > 125, tandis que (",
              frac(["4"], ["5"]),
              ")",
              sup("", "4"),
              " = ",
              frac(["256"], ["625"]),
              " < ",
              frac(["1"], ["2"]),
              " car 2 × 256 = 512 < 625. Le plus petit entier cherché est bien n = 4.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "La fonction ",
              code("seuil()"),
              " renvoie donc ",
              strong("4"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "interpretation",
            label: "Interprétation",
            content: [
              "La consommation annuelle d’électricité du complexe sportif deviendra strictement inférieure à 550 MWh pour la première fois en 2026 + 4 = ",
              strong("2030"),
              " (elle sera alors de 504,8 MWh).",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas inverser la condition de la boucle ",
              code("while"),
              " (écrire ",
              code("while u < 550:"),
              " renverrait immédiatement 0), et ne pas se tromper d’un an lors de la conversion du rang n en année (2026 + 4 = 2030, puisque n = 0 correspond à 2026).",
            ],
          },
        ],
      },
    ],
    sampleWriting: {
      title: "Exemple de rédaction (questions 2 et 4)",
      blocks: [
        {
          type: "paragraph",
          content: [
            "On calcule d’abord le premier terme : ",
            sub("v", "0"),
            " = ",
            sub("u", "0"),
            " − 300 = 800 − 300 = 500.",
          ],
        },
        {
          type: "paragraph",
          content: ["Pour tout entier naturel n, on a par définition :"],
        },
        {
          type: "formula",
          content: [
            sub("v", "n+1"),
            " = ",
            sub("u", "n+1"),
            " − 300 = 0,8 ",
            sub("u", "n"),
            " + 60 − 300 = 0,8 ",
            sub("u", "n"),
            " − 240 = 0,8(",
            sub("u", "n"),
            " − 300) = 0,8 ",
            sub("v", "n"),
            ",",
          ],
        },
        {
          type: "paragraph",
          content: [
            "car 0,8 × 300 = 240. On en conclut que la suite (",
            sub("v", "n"),
            ") est géométrique de premier terme ",
            sub("v", "0"),
            " = 500 et de raison q = 0,8.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Pour étudier le sens de variation de la suite (",
            sub("u", "n"),
            "), on calcule ",
            sub("u", "n+1"),
            " − ",
            sub("u", "n"),
            " pour tout entier naturel n :",
          ],
        },
        {
          type: "formula",
          content: [
            sub("u", "n+1"),
            " − ",
            sub("u", "n"),
            " = (300 + 500 × ",
            sup("0,8", "n+1"),
            ") − (300 + 500 × ",
            sup("0,8", "n"),
            ") = 500 × ",
            sup("0,8", "n"),
            "(0,8 − 1) = −100 × ",
            sup("0,8", "n"),
            ".",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Or, pour tout entier naturel n, ",
            sup("0,8", "n"),
            " > 0, donc −100 × ",
            sup("0,8", "n"),
            " < 0, soit ",
            sub("u", "n+1"),
            " − ",
            sub("u", "n"),
            " < 0. La suite (",
            sub("u", "n"),
            ") est donc strictement décroissante.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Lorsque n devient très grand, ",
            sup("0,8", "n"),
            " se rapproche de 0 car 0 < 0,8 < 1 ; on conjecture donc que la consommation annuelle d’électricité se rapproche de 300 MWh tout en restant supérieure à cette valeur.",
          ],
        },
      ],
    },
    methodTakeaways: [
      [
        "Traduire un pourcentage de baisse t % par le coefficient multiplicateur 1 − ",
        frac(["t"], ["100"]),
        " avant d’ajouter ou de retrancher le terme fixe.",
      ],
      [
        "Pour prouver qu’une suite auxiliaire (",
        sub("v", "n"),
        ") est géométrique, partir de ",
        sub("v", "n+1"),
        ", remplacer ",
        sub("u", "n+1"),
        " puis factoriser par le coefficient devant ",
        sub("u", "n"),
        " pour retrouver ",
        sub("v", "n"),
        ".",
      ],
      [
        "Toujours tester la formule explicite de ",
        sub("u", "n"),
        " sur n = 0, n = 1 ou n = 2 pour détecter une erreur de signe ou de décalage.",
      ],
      [
        "Pour le sens de variation d’une suite arithmético-géométrique, factoriser ",
        sub("u", "n+1"),
        " − ",
        sub("u", "n"),
        " par ",
        sup("q", "n"),
        " et citer explicitement ",
        sup("q", "n"),
        " > 0.",
      ],
      [
        "Dans une boucle ",
        code("while"),
        " de recherche de seuil, écrire la ",
        strong("condition de poursuite"),
        " (le contraire de la condition d’arrêt) et vérifier le calcul pas à pas dans un tableau de trace.",
      ],
    ],
  },

  // =========================================================================
  // EXERCICE 6 — Probabilités conditionnelles (rattaché à : Probabilités)
  // =========================================================================
  {
    id: "prem-probabilites-conditionnelles-1",
    order: 6,
    chapterId: "probabilites",
    chapterLabel: "Probabilités",
    focusLabel: "Probabilités conditionnelles et indépendance",
    title:
      "Probabilités conditionnelles, arbre pondéré, probabilités totales et indépendance",
    subtitle:
      "Arbre pondéré, probabilités totales, conditionnelle inversée en fraction irréductible, test d’indépendance et proportion cible.",
    objectives: [
      [
        "Traduire un énoncé en probabilités simples et conditionnelles, et construire un arbre pondéré complet.",
      ],
      [
        "Calculer la probabilité d’une intersection et appliquer la formule des probabilités totales en citant la partition de l’univers.",
      ],
      [
        "Calculer une probabilité conditionnelle inversée sous forme de fraction irréductible sans calculatrice.",
      ],
      [
        "Tester rigoureusement l’indépendance de deux évènements et la distinguer de l’incompatibilité.",
      ],
      [
        "Mobiliser la formule des probabilités totales pour déterminer une proportion cible par résolution d’une inéquation du premier degré.",
      ],
    ],
    statementContext: [
      {
        type: "paragraph",
        content: [
          "Dans une auto-école, 30 % des candidats à l’examen pratique du permis de conduire choisissent la conduite accompagnée ; les autres suivent la filière classique.",
        ],
      },
      {
        type: "paragraph",
        content: ["D’après les bilans de l’établissement :"],
      },
      {
        type: "list",
        items: [
          [
            "parmi les candidats en conduite accompagnée, 80 % réussissent l’examen dès le premier passage ;",
          ],
          [
            "parmi les candidats de la filière classique, 60 % réussissent l’examen dès le premier passage.",
          ],
        ],
      },
      {
        type: "paragraph",
        content: [
          "On choisit un dossier de candidat au hasard dans les archives de l’auto-école. On considère les évènements suivants :",
        ],
      },
      {
        type: "list",
        items: [
          ["C : « le candidat a suivi la conduite accompagnée » ;"],
          ["R : « le candidat a réussi l’examen dès le premier passage »."],
        ],
      },
    ],
    statementQuestions: [
      [
        "Donner les valeurs de P(C), ",
        sub("P", "C"),
        "(R) et ",
        sub("P", [overline("C")]),
        "(R), puis représenter la situation par un arbre pondéré complet.",
      ],
      ["Calculer P(C ∩ R), puis montrer que P(R) = 0,66."],
      [
        "On choisit un candidat au hasard parmi ceux qui ont réussi l’examen dès le premier passage. Calculer la probabilité exacte, sous forme de fraction irréductible, qu’il ait suivi la conduite accompagnée.",
      ],
      [
        "Les évènements C et R sont-ils indépendants ? Justifier rigoureusement.",
      ],
      [
        "Les taux de réussite dans chacune des deux filières restant inchangés (",
        sub("P", "C"),
        "(R) = 0,8 et ",
        sub("P", [overline("C")]),
        "(R) = 0,6), on note p = P(C) ∈ [0 ; 1] la nouvelle proportion de candidats choisissant la conduite accompagnée. Exprimer P(R) en fonction de p, puis déterminer la proportion minimale p permettant à l’auto-école d’atteindre un taux de réussite global d’au moins 72 %.",
      ],
    ],
    steps: [
      {
        id: "pc-step-1",
        number: 1,
        title: "Traduction des données et construction de l’arbre pondéré",
        question: [
          "Identifier P(C), ",
          sub("P", "C"),
          "(R) et ",
          sub("P", [overline("C")]),
          "(R), puis construire l’arbre pondéré complet.",
        ],
        hints: [
          [
            "L’expression « parmi les candidats en conduite accompagnée » signale une probabilité ",
            strong("conditionnelle"),
            " sachant C, notée ",
            sub("P", "C"),
            "(R) (et non une intersection P(C ∩ R)).",
          ],
          [
            "La somme des probabilités portées par les branches issues d’un même nœud vaut toujours 1. Calcule ainsi P(",
            overline("C"),
            ") = 1 − P(C), ",
            sub("P", "C"),
            "(",
            overline("R"),
            ") = 1 − ",
            sub("P", "C"),
            "(R) et ",
            sub("P", [overline("C")]),
            "(",
            overline("R"),
            ") = 1 − ",
            sub("P", [overline("C")]),
            "(R).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "P(C) = 0,3 ; P(",
              overline("C"),
              ") = 0,7 ; ",
              sub("P", "C"),
              "(R) = 0,8 ; ",
              sub("P", "C"),
              "(",
              overline("R"),
              ") = 0,2 ; ",
              sub("P", [overline("C")]),
              "(R) = 0,6 ; ",
              sub("P", [overline("C")]),
              "(",
              overline("R"),
              ") = 0,4.",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["D’après l’énoncé :"],
          },
          {
            type: "list",
            items: [
              ["P(C) = 0,3, donc P(", overline("C"), ") = 1 − 0,3 = 0,7 ;"],
              [
                sub("P", "C"),
                "(R) = 0,8, donc ",
                sub("P", "C"),
                "(",
                overline("R"),
                ") = 1 − 0,8 = 0,2 ;",
              ],
              [
                sub("P", [overline("C")]),
                "(R) = 0,6, donc ",
                sub("P", [overline("C")]),
                "(",
                overline("R"),
                ") = 1 − 0,6 = 0,4.",
              ],
            ],
          },
          {
            type: "probability-tree",
            caption:
              "Arbre pondéré de la filière choisie (C ou non C) et de la réussite dès le premier passage (R ou non R).",
            ariaLabel:
              "Arbre pondéré : branche C (0,3) vers R (0,8) et non R (0,2) ; branche non C (0,7) vers R (0,6) et non R (0,4).",
            branches: [
              {
                firstLabel: "C",
                firstSub: "",
                firstProb: "0,3",
                children: [
                  {
                    secondLabel: "R",
                    secondSub: "",
                    secondProb: "0,8",
                    outcome: "",
                  },
                  {
                    secondLabel: "R",
                    secondSub: "",
                    secondOverline: true,
                    secondProb: "0,2",
                    outcome: "",
                  },
                ],
              },
              {
                firstLabel: "C",
                firstSub: "",
                firstOverline: true,
                firstProb: "0,7",
                children: [
                  {
                    secondLabel: "R",
                    secondSub: "",
                    secondProb: "0,6",
                    outcome: "",
                  },
                  {
                    secondLabel: "R",
                    secondSub: "",
                    secondOverline: true,
                    secondProb: "0,4",
                    outcome: "",
                  },
                ],
              },
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas confondre la probabilité conditionnelle ",
              sub("P", "C"),
              "(R) = 0,8 (« parmi les candidats en conduite accompagnée, 80 % réussissent ») avec la probabilité de l’intersection P(C ∩ R).",
            ],
          },
        ],
      },
      {
        id: "pc-step-2",
        number: 2,
        title: "Calcul de P(C ∩ R) et formule des probabilités totales",
        question: ["Calculer P(C ∩ R), puis démontrer que P(R) = 0,66."],
        hints: [
          [
            "La probabilité d’un chemin est le produit des probabilités le long des branches : P(C ∩ R) = P(C) × ",
            sub("P", "C"),
            "(R).",
          ],
          [
            "Les évènements C et ",
            overline("C"),
            " forment une ",
            strong("partition de l’univers"),
            ". Applique la formule des probabilités totales : P(R) = P(C ∩ R) + P(",
            overline("C"),
            " ∩ R).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              strong("P(C ∩ R) = 0,24"),
              " et ",
              strong("P(R) = 0,66"),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: ["Par définition de la probabilité conditionnelle :"],
          },
          {
            type: "formula",
            content: [
              "P(C ∩ R) = P(C) × ",
              sub("P", "C"),
              "(R) = 0,3 × 0,8 = 0,24.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "De même, P(",
              overline("C"),
              " ∩ R) = P(",
              overline("C"),
              ") × ",
              sub("P", [overline("C")]),
              "(R) = 0,7 × 0,6 = 0,42.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Les évènements C et ",
              overline("C"),
              " forment une partition de l’univers. D’après la formule des probabilités totales :",
            ],
          },
          {
            type: "formula",
            content: [
              "P(R) = P(C ∩ R) + P(",
              overline("C"),
              " ∩ R) = 0,24 + 0,42 = 0,66.",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne jamais additionner 0,8 + 0,6 (qui dépasserait 1 !) sans pondérer par P(C) et P(",
              overline("C"),
              "), et toujours mentionner explicitement la partition {C ; ",
              overline("C"),
              "} ainsi que le nom de la formule des probabilités totales.",
            ],
          },
        ],
      },
      {
        id: "pc-step-3",
        number: 3,
        title: "Probabilité conditionnelle inversée",
        question: [
          "Sachant que le candidat choisi a réussi l’examen dès le premier passage, calculer la probabilité exacte (sous forme de fraction irréductible) qu’il ait suivi la conduite accompagnée.",
        ],
        hints: [
          [
            "L’évènement connu est R (« parmi ceux qui ont réussi ») : on cherche donc ",
            sub("P", "R"),
            "(C) = ",
            frac(["P(C ∩ R)"], ["P(R)"]),
            " (et non ",
            sub("P", "C"),
            "(R)).",
          ],
          [
            "Transforme le quotient décimal ",
            frac(["0,24"], ["0,66"]),
            " en fraction d’entiers en multipliant numérateur et dénominateur par 100, puis simplifie par le plus grand diviseur commun (6).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              sub("P", "R"),
              "(C) = ",
              frac(["4"], ["11"]),
              ".",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "On cherche la probabilité conditionnelle ",
              sub("P", "R"),
              "(C). Comme P(R) = 0,66 ≠ 0, on applique la définition :",
            ],
          },
          {
            type: "formula",
            content: [
              sub("P", "R"),
              "(C) = ",
              frac(["P(C ∩ R)"], ["P(R)"]),
              " = ",
              frac(["0,24"], ["0,66"]),
              " = ",
              frac(["24"], ["66"]),
              " = ",
              frac(["6 × 4"], ["6 × 11"]),
              " = ",
              frac(["4"], ["11"]),
              ".",
            ],
          },
          {
            type: "paragraph",
            content: [
              "La fraction ",
              frac(["4"], ["11"]),
              " est irréductible car 11 est un nombre premier qui ne divise pas 4.",
            ],
          },
          {
            type: "note",
            tone: "interpretation",
            label: "Conclusion",
            content: [
              "Sachant que le candidat a réussi l’examen dès le premier passage, la probabilité qu’il ait suivi la conduite accompagnée vaut ",
              frac(["4"], ["11"]),
              ".",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas confondre ",
              sub("P", "R"),
              "(C) et ",
              sub("P", "C"),
              "(R), ni répondre 0,24 (qui est P(C ∩ R) et non la probabilité conditionnelle) ; laisser la fraction exacte ",
              frac(["4"], ["11"]),
              " sans arrondir.",
            ],
          },
        ],
      },
      {
        id: "pc-step-4",
        number: 4,
        title: "Test rigoureux d’indépendance de C et R",
        question: [
          "Déterminer si les évènements C et R sont indépendants, en justifiant rigoureusement.",
        ],
        hints: [
          [
            "Deux évènements C et R sont indépendants si et seulement si P(C ∩ R) = P(C) × P(R) (ou, puisque P(C) ≠ 0, si et seulement si ",
            sub("P", "C"),
            "(R) = P(R)).",
          ],
          [
            "Calcule le produit P(C) × P(R) = 0,3 × 0,66 et compare-le à P(C ∩ R) = 0,24 (ou compare directement ",
            sub("P", "C"),
            "(R) = 0,8 à P(R) = 0,66).",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              "Les évènements C et R ne sont ",
              strong("pas indépendants"),
              " car P(C) × P(R) = 0,198 ≠ 0,24 = P(C ∩ R) (ou car ",
              sub("P", "C"),
              "(R) = 0,8 ≠ 0,66 = P(R)).",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [strong("Méthode 1 (par le produit)"), " :"],
          },
          {
            type: "formula",
            content: [
              "P(C) × P(R) = 0,3 × 0,66 = 0,198   et   P(C ∩ R) = 0,24.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Comme P(C ∩ R) ≠ P(C) × P(R), les évènements C et R ne sont ",
              strong("pas indépendants"),
              ".",
            ],
          },
          {
            type: "note",
            tone: "alt",
            label: "Méthode 2 (par comparaison des probabilités conditionnelles)",
            content: [
              "Puisque P(C) ≠ 0, on compare ",
              sub("P", "C"),
              "(R) = 0,8 et P(R) = 0,66. Comme ",
              sub("P", "C"),
              "(R) ≠ P(R), les évènements C et R ne sont ",
              strong("pas indépendants"),
              " (le fait de suivre la conduite accompagnée modifie la probabilité de réussite dès le premier passage).",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Ne pas confondre ",
              strong("indépendance"),
              " (P(C ∩ R) = P(C)P(R)) et ",
              strong("incompatibilité"),
              " (P(C ∩ R) = 0) : ici C et R ne sont ni indépendants ni incompatibles.",
            ],
          },
        ],
      },
      {
        id: "pc-step-5",
        number: 5,
        title: "Recherche d’une proportion cible par la formule des probabilités totales",
        question: [
          "Exprimer P(R) en fonction de p = P(C) ∈ [0 ; 1], puis résoudre P(R) ⩾ 0,72 pour trouver la proportion minimale de candidats en conduite accompagnée.",
        ],
        hints: [
          [
            "Avec P(C) = p, on a P(",
            overline("C"),
            ") = 1 − p. Applique la formule des probabilités totales avec ",
            sub("P", "C"),
            "(R) = 0,8 et ",
            sub("P", [overline("C")]),
            "(R) = 0,6.",
          ],
          [
            "Développe et réduis 0,8p + 0,6(1 − p) pour obtenir une expression affine de p, puis résous l’inéquation obtenue en vérifiant que la solution appartient bien à [0 ; 1].",
          ],
        ],
        answer: [
          {
            type: "paragraph",
            content: [
              strong("P(R) = 0,2p + 0,6"),
              " ; pour atteindre au moins 72 % de réussite globale, il faut p ⩾ 0,6, soit au moins ",
              strong("60 %"),
              " de candidats en conduite accompagnée.",
            ],
          },
        ],
        correction: [
          {
            type: "paragraph",
            content: [
              "Soit p = P(C) ∈ [0 ; 1]. On a alors P(",
              overline("C"),
              ") = 1 − p. Les évènements C et ",
              overline("C"),
              " formant une partition de l’univers, la formule des probabilités totales donne :",
            ],
          },
          {
            type: "formula",
            content: [
              "P(R) = P(C) × ",
              sub("P", "C"),
              "(R) + P(",
              overline("C"),
              ") × ",
              sub("P", [overline("C")]),
              "(R) = 0,8p + 0,6(1 − p) = 0,8p + 0,6 − 0,6p = 0,2p + 0,6.",
            ],
          },
          {
            type: "note",
            tone: "control",
            label: "Contrôle pour p = 0,3",
            content: [
              "0,2 × 0,3 + 0,6 = 0,06 + 0,6 = 0,66, cohérent avec la question 2.",
            ],
          },
          {
            type: "paragraph",
            content: ["On résout dans [0 ; 1] l’inéquation P(R) ⩾ 0,72 :"],
          },
          {
            type: "formula",
            content: [
              "0,2p + 0,6 ⩾ 0,72 ⇔ 0,2p ⩾ 0,12 ⇔ p ⩾ ",
              frac(["0,12"], ["0,2"]),
              " = ",
              frac(["12"], ["20"]),
              " = ",
              frac(["3"], ["5"]),
              " = 0,6.",
            ],
          },
          {
            type: "paragraph",
            content: [
              "Comme 0,6 ∈ [0 ; 1], l’ensemble des valeurs convenables est [0,6 ; 1].",
            ],
          },
          {
            type: "note",
            tone: "interpretation",
            label: "Conclusion",
            content: [
              "Pour obtenir un taux de réussite global d’au moins 72 %, il faut qu’au moins ",
              strong("60 %"),
              " des candidats suivent la conduite accompagnée (soit le double de la proportion initiale de 30 %).",
            ],
          },
          {
            type: "note",
            tone: "vigilance",
            label: "Point de vigilance",
            content: [
              "Penser à convertir 72 % en 0,72 (et non 72), ne pas écrire 0,12 ÷ 0,2 = 0,06 (en multipliant par 10, ",
              frac(["0,12"], ["0,2"]),
              " = ",
              frac(["1,2"], ["2"]),
              " = 0,6), et vérifier que la probabilité trouvée est bien comprise entre 0 et 1.",
            ],
          },
        ],
      },
    ],
    sampleWriting: {
      title: "Exemple de rédaction (questions 2, 3 et 4)",
      blocks: [
        {
          type: "paragraph",
          content: ["Par définition de la probabilité conditionnelle, on a :"],
        },
        {
          type: "formula",
          content: [
            "P(C ∩ R) = P(C) × ",
            sub("P", "C"),
            "(R) = 0,3 × 0,8 = 0,24.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Les évènements C et ",
            overline("C"),
            " forment une partition de l’univers. D’après la formule des probabilités totales :",
          ],
        },
        {
          type: "formula",
          content: [
            "P(R) = P(C ∩ R) + P(",
            overline("C"),
            " ∩ R) = P(C) × ",
            sub("P", "C"),
            "(R) + P(",
            overline("C"),
            ") × ",
            sub("P", [overline("C")]),
            "(R) = 0,24 + 0,7 × 0,6 = 0,24 + 0,42 = 0,66.",
          ],
        },
        {
          type: "paragraph",
          content: [
            "On cherche ensuite la probabilité conditionnelle ",
            sub("P", "R"),
            "(C). Comme P(R) = 0,66 ≠ 0 :",
          ],
        },
        {
          type: "formula",
          content: [
            sub("P", "R"),
            "(C) = ",
            frac(["P(C ∩ R)"], ["P(R)"]),
            " = ",
            frac(["0,24"], ["0,66"]),
            " = ",
            frac(["24"], ["66"]),
            " = ",
            frac(["4"], ["11"]),
            ".",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Sachant que le candidat a réussi l’examen dès le premier passage, la probabilité exacte qu’il ait suivi la conduite accompagnée vaut ",
            frac(["4"], ["11"]),
            ".",
          ],
        },
        {
          type: "paragraph",
          content: [
            "Enfin, on calcule P(C) × P(R) = 0,3 × 0,66 = 0,198. Comme P(C ∩ R) = 0,24 ≠ 0,198 = P(C) × P(R), les évènements C et R ne sont pas indépendants.",
          ],
        },
      ],
    },
    methodTakeaways: [
      [
        "Repérer les marqueurs de langue d’une probabilité conditionnelle (« parmi… », « sachant que… », « si… ») pour ne pas confondre ",
        sub("P", "A"),
        "(B) et P(A ∩ B).",
      ],
      [
        "Vérifier sur chaque nœud de l’arbre pondéré que la somme des poids vaut 1.",
      ],
      [
        "Citer systématiquement la partition de l’univers et le nom de la ",
        strong("formule des probabilités totales"),
        " avant de sommer les chemins.",
      ],
      [
        "Pour une probabilité conditionnelle inversée ",
        sub("P", "B"),
        "(A), utiliser ",
        sub("P", "B"),
        "(A) = ",
        frac(["P(A ∩ B)"], ["P(B)"]),
        " après avoir vérifié P(B) ≠ 0, et simplifier la fraction en fraction irréductible.",
      ],
      [
        "Justifier l’indépendance (ou la non-indépendance) par un calcul exact (P(A ∩ B) = P(A) × P(B) ou ",
        sub("P", "A"),
        "(B) = P(B)), sans jamais la confondre avec l’incompatibilité.",
      ],
    ],
  },
];

export function getPremiereGuidedExercises(): readonly PremiereGuidedExercise[] {
  return premiereGuidedExercises;
}

export function getPremiereGuidedExerciseSummaries(): readonly PremiereGuidedExerciseSummary[] {
  return premiereGuidedExercises.map((exercise) => ({
    id: exercise.id,
    order: exercise.order,
    chapterId: exercise.chapterId,
    chapterLabel: exercise.chapterLabel,
    focusLabel: exercise.focusLabel,
    title: exercise.title,
    subtitle: exercise.subtitle,
    objectives: exercise.objectives,
    stepCount: exercise.steps.length,
  }));
}

export function getPremiereGuidedExerciseById(
  exerciseId: string,
): PremiereGuidedExercise | null {
  return premiereGuidedExercises.find((ex) => ex.id === exerciseId) ?? null;
}
