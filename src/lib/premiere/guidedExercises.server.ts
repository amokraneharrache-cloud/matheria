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
const sub = (base: string, subText: string): MathSegment => ({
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
const sqrt = (content: MathInline): MathSegment => ({ kind: "sqrt", content });
const strong = (text: string): MathSegment => ({ kind: "strong", text });
const em = (text: string): MathSegment => ({ kind: "em", text });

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
