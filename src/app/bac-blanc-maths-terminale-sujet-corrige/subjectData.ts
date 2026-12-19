export type BacBlancFigureId = "probability-tree" | "variation-table" | "convexity-table";

export type BacBlancQuestion = {
  id: string;
  label: string;
  points: string;
  pointsValue: number;
  partHeading?: string;
  partIntro?: string;
  statement: string;
  formulaBlock?: readonly string[];
  formulaSuffix?: string;
  statementAfterFormula?: string;
  codeBlock?: string;
  answer: string;
  steps: readonly string[];
  graderExpectations: string;
  commonError: string;
  figure?: BacBlancFigureId;
};

export type BacBlancExercise = {
  id: string;
  number: number;
  title: string;
  shortTheme: string;
  points: string;
  pointsValue: number;
  chapters: string;
  context: readonly string[];
  contextBullets?: readonly string[];
  contextAfterBullets?: readonly string[];
  questions: readonly BacBlancQuestion[];
};

export const bacBlancExercises: readonly BacBlancExercise[] = [
  {
    id: "ex1-probabilites",
    number: 1,
    title: "Probabilités conditionnelles et loi binomiale",
    shortTheme: "Probabilités",
    points: "4 points",
    pointsValue: 4,
    chapters: "Arbre pondéré · Probabilités totales · Probabilité conditionnelle inversée · Loi binomiale · Seuil par logarithme",
    context: [
      "Une médiathèque municipale prête des tablettes numériques aux lycéens pour leurs révisions. Son parc est réparti en deux modèles :",
    ],
    contextBullets: [
      "70 % des emprunts concernent un modèle standard ;",
      "30 % des emprunts concernent un modèle équipé d’un stylet.",
    ],
    contextAfterBullets: [
      "Au retour de chaque prêt, un contrôle vérifie si la tablette nécessite une maintenance (batterie, écran ou mise à jour). Les relevés de la médiathèque conduisent au modèle suivant : 5 % des tablettes standard nécessitent une maintenance, contre 15 % des tablettes avec stylet.",
      "On choisit au hasard une fiche de retour dans le registre annuel et on note S l’événement « la tablette empruntée est un modèle standard » et M l’événement « la tablette nécessite une maintenance ». On note \\bar{S} et \\bar{M} leurs événements contraires.",
    ],
    questions: [
      {
        id: "ex1-q1",
        label: "Question 1",
        partHeading: "Partie A — Probabilités conditionnelles",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "Construire l’arbre pondéré complet modélisant cette situation.",
        answer: "Premier niveau : P(S) = 0,70 et P(\\bar{S}) = 0,30. Second niveau : P_{S}(M) = 0,05 et P_{S}(\\bar{M}) = 0,95 ; P_{\\bar{S}}(M) = 0,15 et P_{\\bar{S}}(\\bar{M}) = 0,85.",
        steps: [
          "L’événement contraire \\bar{S} correspond à « la tablette empruntée est un modèle avec stylet ». D’après l’énoncé, P(S) = 0,70, donc P(\\bar{S}) = 1 − 0,70 = 0,30.",
          "Sachant S, 5 % des tablettes nécessitent une maintenance : P_{S}(M) = 0,05 et P_{S}(\\bar{M}) = 1 − 0,05 = 0,95.",
          "Sachant \\bar{S}, 15 % des tablettes nécessitent une maintenance : P_{\\bar{S}}(M) = 0,15 et P_{\\bar{S}}(\\bar{M}) = 1 − 0,15 = 0,85.",
          "La somme des pondérations issues de chaque nœud vaut bien 1.",
        ],
        graderExpectations: "Un arbre proprement étiqueté (noms des événements aux nœuds, probabilités exactes sur les 6 branches) et la vérification implicite que la somme vaut 1 à chaque nœud.",
        commonError: "Écrire 0,5 au lieu de 0,05 pour 5 %, ou confondre les probabilités conditionnelles P_{S}(M) avec des probabilités d’intersection P(S ∩ M).",
        figure: "probability-tree",
      },
      {
        id: "ex1-q2",
        label: "Question 2",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "Calculer P(S ∩ M), puis montrer que la probabilité qu’une tablette choisie au hasard nécessite une maintenance est P(M) = 0,08.",
        answer: "P(S ∩ M) = 0,035 (soit 7/200) et P(M) = 0,08 (soit 2/25).",
        steps: [
          "Par définition d’une probabilité conditionnelle : P(S ∩ M) = P(S) × P_{S}(M) = 0,70 × 0,05 = 0,035.",
          "De même, P(\\bar{S} ∩ M) = P(\\bar{S}) × P_{\\bar{S}}(M) = 0,30 × 0,15 = 0,045.",
          "Les événements S et \\bar{S} forment une partition de l’univers. D’après la formule des probabilités totales : P(M) = P(S ∩ M) + P(\\bar{S} ∩ M) = 0,035 + 0,045 = 0,08.",
        ],
        graderExpectations: "Nommer explicitement la partition {S ; \\bar{S}} et citer la formule des probabilités totales avant le calcul numérique.",
        commonError: "Additionner directement 0,05 + 0,15 = 0,20 sans pondérer par 0,70 et 0,30.",
      },
      {
        id: "ex1-q3",
        label: "Question 3",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "La tablette choisie nécessite une maintenance. Calculer la valeur exacte de la probabilité qu’il s’agisse d’un modèle avec stylet.",
        answer: "P_{M}(\\bar{S}) = 9/16 = 0,5625.",
        steps: [
          "On cherche la probabilité conditionnelle P_{M}(\\bar{S}).",
          "Comme P(M) = 0,08 ≠ 0, on applique la définition : P_{M}(\\bar{S}) = P(\\bar{S} ∩ M) / P(M).",
          "On obtient P_{M}(\\bar{S}) = 0,045 / 0,08 = 45 / 80 = 9 / 16 = 0,5625.",
        ],
        graderExpectations: "Identifier correctement le sens du conditionnement (« sachant M ») et écrire la formule P_{M}(\\bar{S}) = P(\\bar{S} ∩ M) / P(M) avant de calculer.",
        commonError: "Répondre 0,15 (qui est P_{\\bar{S}}(M), conditionnement inversé) ou 0,045 (qui est l’intersection P(\\bar{S} ∩ M)).",
      },
      {
        id: "ex1-q4",
        label: "Question 4",
        partHeading: "Partie B — Loi binomiale et seuil de contrôle",
        partIntro: "Dans cette partie, on admet que la probabilité qu’une tablette prise au hasard nécessite une maintenance vaut 0,08. On prélève un lot de 20 fiches de retour dans un registre suffisamment volumineux pour assimiler ce prélèvement à un tirage avec remise. On note X la variable aléatoire comptant le nombre de tablettes nécessitant une maintenance dans ce lot.",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "Justifier que X suit une loi binomiale en précisant ses paramètres, puis calculer et interpréter son espérance E(X).",
        answer: "X suit la loi binomiale B(20 ; 0,08). Son espérance vaut E(X) = 1,6.",
        steps: [
          "L’épreuve élémentaire consiste à prélever une fiche et à observer si la tablette nécessite une maintenance (succès de probabilité p = 0,08) ou non (échec de probabilité 1 − p = 0,92).",
          "On répète cette épreuve 20 fois de manière identique et indépendante (tirage assimilé à un tirage avec remise), et X compte le nombre total de succès.",
          "Donc X suit la loi binomiale de paramètres 20 et 0,08 : X ~ B(20 ; 0,08).",
          "Espérance : E(X) = 20 × 0,08 = 1,6.",
          "Interprétation : sur un très grand nombre de lots de 20 retours, on observe en moyenne 1,6 tablette nécessitant une maintenance par lot.",
        ],
        graderExpectations: "Énoncer les quatre éléments du schéma de Bernoulli : deux issues (succès/échec), répétition de 20 épreuves identiques et indépendantes, variable comptant le nombre de succès. Pour l’espérance, bien préciser « en moyenne sur un grand nombre de lots ».",
        commonError: "Dire seulement « il y a deux issues donc c’est une loi binomiale » en oubliant l’indépendance, ou interpréter E(X) = 1,6 comme un nombre observé sur un lot unique.",
      },
      {
        id: "ex1-q5a",
        label: "Question 5.a",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "Calculer la probabilité qu’exactement 2 tablettes du lot nécessitent une maintenance. Donner la formule exacte puis un arrondi à 10^{−4} près.",
        answer: "P(X = 2) = (20 parmi 2) × 0,08^{2} × 0,92^{18} = 190 × 0,08^{2} × 0,92^{18} ≈ 0,2711.",
        steps: [
          "Pour X ~ B(20 ; 0,08), la formule du cours donne P(X = 2) = (20 parmi 2) × 0,08^{2} × 0,92^{18}.",
          "On calcule le coefficient binomial : (20 parmi 2) = (20 × 19) / 2 = 190.",
          "Ainsi P(X = 2) = 190 × 0,0064 × 0,92^{18} ≈ 0,271091, soit environ 0,2711 à 10^{−4} près.",
        ],
        graderExpectations: "Écrire l’expression exacte avec le coefficient binomial avant de donner la valeur approchée à quatre décimales.",
        commonError: "Oublier le coefficient binomial (20 parmi 2) = 190 ou arrondir 0,92^{18} trop tôt en cours de calcul.",
      },
      {
        id: "ex1-q5b",
        label: "Question 5.b",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "Calculer la probabilité qu’au moins 2 tablettes du lot nécessitent une maintenance. Donner l’expression exacte puis un arrondi à 10^{−4} près.",
        answer: "P(X ⩾ 2) = 1 − 0,92^{20} − 20 × 0,08 × 0,92^{19} ≈ 0,4831.",
        steps: [
          "On passe par l’événement contraire : l’événement « X ⩾ 2 » est le contraire de « X ⩽ 1 », c’est-à-dire « X = 0 ou X = 1 ».",
          "Donc P(X ⩾ 2) = 1 − P(X ⩽ 1) = 1 − P(X = 0) − P(X = 1).",
          "Or P(X = 0) = 0,92^{20} ≈ 0,188693 et P(X = 1) = 20 × 0,08 × 0,92^{19} ≈ 0,328162.",
          "D’où P(X ⩾ 2) = 1 − 0,92^{20} − 20 × 0,08 × 0,92^{19} ≈ 0,483144, soit environ 0,4831 à 10^{−4} près.",
        ],
        graderExpectations: "Justifier le passage à l’événement contraire P(X ⩾ 2) = 1 − P(X ⩽ 1) (et non 1 − P(X ⩽ 2)) et conserver les valeurs exactes jusqu’à l’arrondi final.",
        commonError: "Retrancher P(X = 2) au lieu de s’arrêter à P(X ⩽ 1), ce qui calcule P(X ⩾ 3).",
      },
      {
        id: "ex1-q6",
        label: "Question 6",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "On prélève désormais un lot de k tablettes (k entier naturel non nul) dans les mêmes conditions d’indépendance. Déterminer, à l’aide du logarithme népérien, le plus petit entier k tel que la probabilité qu’au moins une tablette du lot nécessite une maintenance soit supérieure ou égale à 0,95.",
        answer: "Le plus petit entier naturel est k = 36.",
        steps: [
          "Soit Y_{k} le nombre de tablettes nécessitant une maintenance dans un lot de k tablettes : Y_{k} ~ B(k ; 0,08).",
          "La probabilité qu’au moins une tablette nécessite une maintenance vaut P(Y_{k} ⩾ 1) = 1 − P(Y_{k} = 0) = 1 − 0,92^{k}.",
          "On résout 1 − 0,92^{k} ⩾ 0,95 ⇔ 0,92^{k} ⩽ 0,05.",
          "La fonction ln étant strictement croissante sur ]0 ; +∞[, cela équivaut à ln(0,92^{k}) ⩽ ln(0,05), soit k · ln(0,92) ⩽ ln(0,05).",
          "Comme 0 < 0,92 < 1, on a ln(0,92) < 0 : en divisant par ln(0,92), le sens de l’inégalité change, donc k ⩾ ln(0,05) / ln(0,92).",
          "Or la borne réelle vaut ln(0,05) / ln(0,92) ≈ 35,928. Comme k est un entier naturel, l’inégalité est vérifiée à partir de k = 36 (contrôle : 1 − 0,92^{35} ≈ 0,9460 < 0,95 et 1 − 0,92^{36} ≈ 0,9503 ⩾ 0,95).",
        ],
        graderExpectations: "Justifier explicitement le changement de sens de l’inégalité par le signe strictement négatif de ln(0,92), puis distinguer la borne réelle (≈ 35,93) du plus petit entier qui répond au problème (k = 36).",
        commonError: "Oublier d’inverser le sens de l’inégalité en divisant par ln(0,92) < 0, ou arrondir à l’entier inférieur 35.",
      },
    ],
  },
  {
    id: "ex2-fonctions",
    number: 2,
    title: "Étude de fonction : exponentielle, limites, TVI et convexité",
    shortTheme: "Fonctions",
    points: "5 points",
    pointsValue: 5,
    chapters: "Limites et croissances comparées · Dérivation · Tableau de variations · Théorème des valeurs intermédiaires · Convexité et point d’inflexion · Tangente",
    context: [
      "On considère la fonction f définie sur ℝ par :",
    ],
    contextBullets: [
      "f(x) = e^{2x} − 6e^{x} + 4x + 4.",
    ],
    contextAfterBullets: [
      "On note C_{f} sa courbe représentative dans un repère orthogonal.",
    ],
    questions: [
      {
        id: "ex2-q1",
        label: "Question 1",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "Déterminer les limites de f en −∞ et en +∞.",
        answer: "lim (x → −∞) f(x) = −∞ et lim (x → +∞) f(x) = +∞.",
        steps: [
          "En −∞ : lim (x → −∞) e^{2x} = 0, lim (x → −∞) (−6e^{x}) = 0 et lim (x → −∞) (4x + 4) = −∞. Par somme, lim (x → −∞) f(x) = −∞.",
          "En +∞ : l’expression e^{2x} − 6e^{x} + 4x + 4 présente une forme indéterminée « +∞ − ∞ ». On factorise par le terme prépondérant e^{2x} (pour tout réel x) :",
          "f(x) = e^{2x} × (1 − 6e^{−x} + 4(x / e^{2x}) + 4e^{−2x}).",
          "En +∞ : lim e^{−x} = 0 et lim e^{−2x} = 0. De plus, x / e^{2x} = (1/2) × (2x / e^{2x}) ; en posant t = 2x (qui tend vers +∞), les croissances comparées donnent lim (t → +∞) (e^{t} / t) = +∞, donc lim (x → +∞) (x / e^{2x}) = 0.",
          "Par somme, la parenthèse tend vers 1, et comme lim (x → +∞) e^{2x} = +∞, par produit lim (x → +∞) f(x) = +∞.",
        ],
        graderExpectations: "Rédiger séparément les deux limites, identifier explicitement la forme indéterminée en +∞, factoriser proprement par e^{2x} et invoquer les croissances comparées.",
        commonError: "Écrire « e^{2x} l’emporte sur 6e^{x} » sans factorisation, ou conclure directement en +∞ malgré la forme indéterminée ∞ − ∞.",
      },
      {
        id: "ex2-q2",
        label: "Question 2",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "Justifier que f est dérivable sur ℝ et montrer que, pour tout réel x, f′(x) = 2(e^{x} − 1)(e^{x} − 2).",
        answer: "Pour tout réel x, f′(x) = 2e^{2x} − 6e^{x} + 4 = 2(e^{x} − 1)(e^{x} − 2).",
        steps: [
          "La fonction f est dérivable sur ℝ comme somme et composée de fonctions dérivables sur ℝ (polynôme et exponentielle).",
          "Comme (e^{2x})′ = 2e^{2x}, on obtient pour tout réel x : f′(x) = 2e^{2x} − 6e^{x} + 4 = 2(e^{2x} − 3e^{x} + 2).",
          "En développant 2(e^{x} − 1)(e^{x} − 2) = 2(e^{2x} − 2e^{x} − e^{x} + 2) = 2(e^{2x} − 3e^{x} + 2), on retrouve bien f′(x) = 2(e^{x} − 1)(e^{x} − 2) pour tout x ∈ ℝ.",
        ],
        graderExpectations: "Mentionner la dérivabilité sur ℝ avant de dériver, appliquer (e^{u(x)})′ = u′(x)e^{u(x)} pour e^{2x}, puis vérifier explicitement l’égalité avec la forme factorisée.",
        commonError: "Dériver e^{2x} en e^{2x} au lieu de 2e^{2x}.",
      },
      {
        id: "ex2-q3",
        label: "Question 3",
        points: "1 pt",
        pointsValue: 1,
        statement: "Étudier le signe de f′(x) sur ℝ, puis dresser le tableau de variations complet de f sur ℝ en indiquant les valeurs exactes des extrema locaux.",
        answer: "f est strictement croissante sur ]−∞ ; 0], strictement décroissante sur [0 ; ln(2)] et strictement croissante sur [ln(2) ; +∞[, avec f(0) = −1 et f(ln 2) = 4 ln(2) − 4.",
        steps: [
          "On résout chaque facteur de f′(x) = 2(e^{x} − 1)(e^{x} − 2) :",
          "Premier facteur : e^{x} − 1 ⩾ 0 ⇔ e^{x} ⩾ 1 ⇔ x ⩾ 0 (par stricte croissance de ln sur ]0 ; +∞[).",
          "Second facteur : e^{x} − 2 ⩾ 0 ⇔ e^{x} ⩾ 2 ⇔ x ⩾ ln(2) (avec 0 < ln(2) ≈ 0,693).",
          "Par produit des signes (et puisque 2 > 0) : f′(x) > 0 sur ]−∞ ; 0[ ∪ ]ln(2) ; +∞[, f′(x) < 0 sur ]0 ; ln(2)[, et f′(0) = f′(ln 2) = 0.",
          "Valeurs exactes des extrema locaux : f(0) = e^{0} − 6e^{0} + 0 + 4 = 1 − 6 + 4 = −1, et f(ln 2) = (e^{ln 2})^{2} − 6e^{ln 2} + 4 ln(2) + 4 = 4 − 12 + 4 ln(2) + 4 = 4 ln(2) − 4 (≈ −1,23).",
        ],
        graderExpectations: "Justifier le signe de chacun des deux facteurs par croissance de la fonction exponentielle (ou du logarithme), placer les limites et les valeurs exactes dans le tableau, et conclure par une phrase sur les variations.",
        commonError: "Oublier que e^{2 ln 2} = (e^{ln 2})^{2} = 2^{2} = 4, ou remplacer 4 ln(2) − 4 uniquement par une valeur approchée.",
        figure: "variation-table",
      },
      {
        id: "ex2-q4",
        label: "Question 4",
        points: "1 pt",
        pointsValue: 1,
        statement: "Démontrer que l’équation f(x) = 0 admet une unique solution α sur ℝ. Vérifier que α ∈ ]1 ; 2[, puis donner un encadrement de α d’amplitude 10^{−2} à l’aide de la calculatrice.",
        answer: "Unique solution α sur ℝ ; α ∈ ]1 ; 2[ et 1,21 < α < 1,22 (α ≈ 1,215).",
        steps: [
          "Sur ]−∞ ; ln(2)], d’après le tableau de variations, f atteint son maximum en x = 0 et ce maximum vaut f(0) = −1 < 0. Donc pour tout x ∈ ]−∞ ; ln(2)], f(x) ⩽ −1 < 0 : l’équation f(x) = 0 n’admet aucune solution sur ]−∞ ; ln(2)].",
          "Sur [ln(2) ; +∞[, la fonction f est continue (car dérivable sur ℝ) et strictement croissante. De plus, f(ln 2) = 4 ln(2) − 4 ≈ −1,23 < 0 et lim (x → +∞) f(x) = +∞, donc 0 ∈ [f(ln 2) ; +∞[.",
          "D’après le corollaire du théorème des valeurs intermédiaires, l’équation f(x) = 0 admet une unique solution α sur [ln(2) ; +∞[, et par suite une unique solution α sur ℝ.",
          "Position dans ]1 ; 2[ : ln(2) < 1 < 2, f(1) = e^{2} − 6e + 8 ≈ −0,921 < 0 et f(2) = e^{4} − 6e^{2} + 12 ≈ 22,264 > 0. Par stricte croissance de f sur [1 ; 2], on a α ∈ ]1 ; 2[.",
          "Encadrement à 10^{−2} près : f(1,21) ≈ −0,035 < 0 et f(1,22) ≈ 0,030 > 0. Comme f est strictement croissante sur [1,21 ; 1,22], on en déduit 1,21 < α < 1,22.",
        ],
        graderExpectations: "Ne pas oublier d’exclure explicitement l’intervalle ]−∞ ; ln(2)] ! Vérifier les trois hypothèses du corollaire du TVI (continuité, stricte monotonie, changement de signe / 0 compris entre les bornes) et justifier l’encadrement par les signes de f(1,21) et f(1,22).",
        commonError: "Appliquer le TVI sur ℝ tout entier (où f n’est pas monotone !), ou oublier de montrer qu’il n’y a aucune solution sur ]−∞ ; ln(2)].",
      },
      {
        id: "ex2-q5",
        label: "Question 5",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "Calculer f″(x) pour tout réel x, étudier la convexité de f sur ℝ et déterminer les coordonnées exactes de l’unique point d’inflexion I de la courbe C_{f}.",
        answer: "f″(x) = 2e^{x}(2e^{x} − 3). f est concave sur ]−∞ ; ln(3/2)] et convexe sur [ln(3/2) ; +∞[. Point d’inflexion I(ln(3/2) ; 4 ln(3/2) − 11/4).",
        steps: [
          "f′ est dérivable sur ℝ et, pour tout x ∈ ℝ : f″(x) = (2e^{2x} − 6e^{x} + 4)′ = 4e^{2x} − 6e^{x} = 2e^{x}(2e^{x} − 3).",
          "Pour tout réel x, 2e^{x} > 0, donc f″(x) a le même signe que 2e^{x} − 3.",
          "Or 2e^{x} − 3 ⩾ 0 ⇔ e^{x} ⩾ 3/2 ⇔ x ⩾ ln(3/2).",
          "Ainsi f″(x) ⩽ 0 sur ]−∞ ; ln(3/2)] (f est concave) et f″(x) ⩾ 0 sur [ln(3/2) ; +∞[ (f est convexe).",
          "f″ s’annule en changeant de signe uniquement en x = ln(3/2) : C_{f} admet donc un unique point d’inflexion I d’abscisse ln(3/2).",
          "Ordonnée exacte : f(ln(3/2)) = (3/2)^{2} − 6 × (3/2) + 4 ln(3/2) + 4 = 9/4 − 9 + 4 + 4 ln(3/2) = 4 ln(3/2) − 11/4 (≈ −1,13).",
        ],
        graderExpectations: "Relier rigoureusement le signe de f″ à la convexité de f, préciser « s’annule en changeant de signe » pour justifier le point d’inflexion, et calculer l’ordonnée exacte (9/4 − 5 = −11/4).",
        commonError: "Dire seulement « f″(x) = 0 donc c’est un point d’inflexion » sans vérifier le changement de signe, ou oublier l’ordonnée de I.",
        figure: "convexity-table",
      },
      {
        id: "ex2-q6",
        label: "Question 6",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "Déterminer l’équation réduite de la tangente T à la courbe C_{f} au point d’abscisse ln(3). En déduire, à l’aide de la convexité de f, que pour tout réel x ⩾ ln(3/2), f(x) ⩾ 4x − 5.",
        answer: "T : y = 4x − 5. Comme f est convexe sur [ln(3/2) ; +∞[ et ln(3) ∈ [ln(3/2) ; +∞[, C_{f} est au-dessus de T sur cet intervalle, donc f(x) ⩾ 4x − 5.",
        steps: [
          "L’équation de la tangente T au point d’abscisse a = ln(3) est y = f′(ln 3)(x − ln 3) + f(ln 3).",
          "On calcule : f′(ln 3) = 2(e^{ln 3} − 1)(e^{ln 3} − 2) = 2(3 − 1)(3 − 2) = 2 × 2 × 1 = 4.",
          "Et f(ln 3) = (e^{ln 3})^{2} − 6e^{ln 3} + 4 ln(3) + 4 = 9 − 18 + 4 ln(3) + 4 = 4 ln(3) − 5.",
          "D’où T : y = 4(x − ln 3) + 4 ln(3) − 5 = 4x − 4 ln(3) + 4 ln(3) − 5 = 4x − 5.",
          "Comme 3 > 3/2 et ln est strictement croissante, on a ln(3) > ln(3/2), donc ln(3) ∈ [ln(3/2) ; +∞[.",
          "D’après la question 5, f est convexe sur [ln(3/2) ; +∞[. Sur cet intervalle, la courbe C_{f} est entièrement située au-dessus de chacune de ses tangentes, en particulier de T : donc pour tout x ⩾ ln(3/2), f(x) ⩾ 4x − 5.",
        ],
        graderExpectations: "Simplifier complètement l’équation de T (les termes 4 ln(3) s’annulent), vérifier que le point de tangence ln(3) appartient bien à l’intervalle de convexité [ln(3/2) ; +∞[, puis citer la propriété géométrique (courbe au-dessus de ses tangentes).",
        commonError: "Oublier de vérifier que ln(3) ⩾ ln(3/2) avant d’appliquer la propriété de convexité sur [ln(3/2) ; +∞[.",
      },
    ],
  },
  {
    id: "ex3-suites",
    number: 3,
    title: "Suites numériques, récurrence, convergence et algorithme Python",
    shortTheme: "Suites & Python",
    points: "4 points",
    pointsValue: 4,
    chapters: "Suite récurrente · Monotonie par récurrence · Théorème de convergence monotone · Suite auxiliaire géométrique · Algorithme Python de seuil",
    context: [
      "On considère la suite (u_{n}) définie par u_{0} = 8 et, pour tout entier naturel n :",
    ],
    contextBullets: [
      "u_{n+1} = (8u_{n} + 6) / (u_{n} + 7).",
    ],
    questions: [
      {
        id: "ex3-q1",
        label: "Question 1",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "Calculer les valeurs exactes de u_{1} et u_{2} sous forme de fractions irréductibles.",
        answer: "u_{1} = 14/3 et u_{2} = 26/7.",
        steps: [
          "u_{1} = (8 × 8 + 6) / (8 + 7) = 70 / 15 = 14 / 3 (en simplifiant par 5).",
          "u_{2} = (8 × (14/3) + 6) / (14/3 + 7) = ((112 + 18) / 3) / ((14 + 21) / 3) = 130 / 35 = 26 / 7 (en simplifiant par 5).",
        ],
        graderExpectations: "Détailler le calcul fractionnaire et rendre chaque fraction irréductible (sans remplacer par un arrondi décimal).",
        commonError: "Calculer u_{2} avec une valeur approchée de u_{1} (par exemple 4,67), ce qui empêche d’obtenir la fraction exacte 26/7.",
      },
      {
        id: "ex3-q2",
        label: "Question 2",
        points: "1 pt",
        pointsValue: 1,
        statement: "On introduit la fonction h définie sur [0 ; +∞[ par h(x) = (8x + 6) / (x + 7). Justifier que h est strictement croissante sur [0 ; +∞[, puis démontrer par récurrence que, pour tout entier naturel n, 3 ⩽ u_{n+1} ⩽ u_{n}.",
        answer: "h′(x) = 50 / (x + 7)^{2} > 0 sur [0 ; +∞[, et par récurrence 3 ⩽ u_{n+1} ⩽ u_{n} pour tout n ∈ ℕ.",
        steps: [
          "Variations de h : h est dérivable sur [0 ; +∞[ comme quotient de fonctions dérivables dont le dénominateur x + 7 ne s’annule pas sur [0 ; +∞[.",
          "Pour tout x ∈ [0 ; +∞[ : h′(x) = [8(x + 7) − (8x + 6) × 1] / (x + 7)^{2} = (8x + 56 − 8x − 6) / (x + 7)^{2} = 50 / (x + 7)^{2} > 0. Donc h est strictement croissante sur [0 ; +∞[.",
          "Récurrence : pour tout n ∈ ℕ, on note P(n) la propriété « 3 ⩽ u_{n+1} ⩽ u_{n} ».",
          "Initialisation (n = 0) : u_{0} = 8 et u_{1} = 14/3 ≈ 4,67, donc 3 ⩽ 14/3 ⩽ 8 : P(0) est vraie.",
          "Hérédité : soit n ∈ ℕ tel que P(n) soit vraie, c’est-à-dire 3 ⩽ u_{n+1} ⩽ u_{n}. Comme ces trois réels appartiennent à [0 ; +∞[ et que h est croissante sur [0 ; +∞[, on obtient h(3) ⩽ h(u_{n+1}) ⩽ h(u_{n}).",
          "Or h(3) = (8 × 3 + 6) / (3 + 7) = 30 / 10 = 3, h(u_{n+1}) = u_{n+2} et h(u_{n}) = u_{n+1}. On en déduit 3 ⩽ u_{n+2} ⩽ u_{n+1}, donc P(n + 1) est vraie.",
          "Conclusion : P(0) est vraie et P est héréditaire ; par le principe de récurrence, pour tout n ∈ ℕ, 3 ⩽ u_{n+1} ⩽ u_{n}.",
        ],
        graderExpectations: "Rédiger les trois temps de la récurrence (initialisation, hérédité avec « soit n un entier fixé tel que… », conclusion) et citer explicitement la croissance de h pour conserver le sens des inégalités.",
        commonError: "Écrire « supposons P(n) vraie pour tout n » dans l’hérédité, ou oublier de vérifier h(3) = 3.",
      },
      {
        id: "ex3-q3",
        label: "Question 3",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "En déduire que la suite (u_{n}) converge vers une limite réelle ℓ telle que ℓ ⩾ 3.",
        answer: "La suite (u_{n}) est décroissante et minorée par 3, donc elle converge vers une limite finie ℓ ⩾ 3.",
        steps: [
          "D’après la question 2, pour tout n ∈ ℕ, u_{n+1} ⩽ u_{n} : la suite (u_{n}) est décroissante.",
          "De plus, pour tout n ∈ ℕ, u_{n} ⩾ 3 : la suite (u_{n}) est minorée par 3.",
          "D’après le théorème de convergence monotone, toute suite décroissante et minorée converge vers une limite finie ℓ. Par passage à la limite dans l’inégalité u_{n} ⩾ 3, on obtient ℓ ⩾ 3.",
        ],
        graderExpectations: "Citer les deux hypothèses (décroissante ET minorée) puis nommer le théorème de convergence monotone. Ne pas affirmer ici que ℓ = 3 sans preuve supplémentaire.",
        commonError: "Conclure directement que la limite vaut 3 simplement parce que 3 est un minorant (un minorant n’est pas automatiquement la limite).",
      },
      {
        id: "ex3-q4a",
        label: "Question 4.a",
        partIntro: "Pour tout entier naturel n, on pose v_{n} = (u_{n} − 3) / (u_{n} + 2).",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "Justifier que la suite (v_{n}) est bien définie, puis démontrer qu’elle est géométrique de raison 1/2 et préciser son premier terme v_{0}.",
        answer: "(v_{n}) est bien définie (u_{n} + 2 ⩾ 5 > 0) et géométrique de raison 1/2 et de premier terme v_{0} = 1/2.",
        steps: [
          "Pour tout n ∈ ℕ, u_{n} ⩾ 3, donc u_{n} + 2 ⩾ 5 > 0 : le dénominateur ne s’annule jamais et la suite (v_{n}) est bien définie.",
          "Pour tout n ∈ ℕ, on calcule v_{n+1} :",
          "Numérateur : u_{n+1} − 3 = (8u_{n} + 6) / (u_{n} + 7) − 3 = (8u_{n} + 6 − 3u_{n} − 21) / (u_{n} + 7) = (5u_{n} − 15) / (u_{n} + 7) = 5(u_{n} − 3) / (u_{n} + 7).",
          "Dénominateur : u_{n+1} + 2 = (8u_{n} + 6) / (u_{n} + 7) + 2 = (8u_{n} + 6 + 2u_{n} + 14) / (u_{n} + 7) = (10u_{n} + 20) / (u_{n} + 7) = 10(u_{n} + 2) / (u_{n} + 7).",
          "En effectuant le quotient (u_{n} + 7 > 0 se simplifie) : v_{n+1} = [5(u_{n} − 3)] / [10(u_{n} + 2)] = (1/2) × [(u_{n} − 3) / (u_{n} + 2)] = (1/2) v_{n}.",
          "Donc (v_{n}) est une suite géométrique de raison q = 1/2 et de premier terme v_{0} = (u_{0} − 3) / (u_{0} + 2) = (8 − 3) / (8 + 2) = 5 / 10 = 1/2.",
        ],
        graderExpectations: "Ne pas oublier de justifier u_{n} + 2 ≠ 0, puis prouver v_{n+1} = (1/2)v_{n} pour tout n (sans diviser par v_{n} si l’on n’a pas prouvé v_{n} ≠ 0).",
        commonError: "Calculer seulement v_{1} / v_{0} = 1/2 sur deux termes au lieu d’établir la relation pour un entier n quelconque.",
      },
      {
        id: "ex3-q4b",
        label: "Question 4.b",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "En déduire que, pour tout entier naturel n, u_{n} = 3 + 5 / (2^{n+1} − 1), puis déterminer la limite ℓ de la suite (u_{n}).",
        answer: "Pour tout n ∈ ℕ, u_{n} = 3 + 5 / (2^{n+1} − 1), et lim (n → +∞) u_{n} = 3.",
        steps: [
          "Comme (v_{n}) est géométrique de premier terme v_{0} = 1/2 et de raison 1/2, pour tout n ∈ ℕ : v_{n} = (1/2) × (1/2)^{n} = (1/2)^{n+1} = 1 / 2^{n+1}.",
          "De v_{n} = (u_{n} − 3) / (u_{n} + 2), on tire v_{n}(u_{n} + 2) = u_{n} − 3 ⇔ u_{n}(1 − v_{n}) = 3 + 2v_{n}.",
          "Comme 0 < v_{n} ⩽ 1/2, on a 1 − v_{n} ≠ 0, donc u_{n} = (3 + 2v_{n}) / (1 − v_{n}) = [3(1 − v_{n}) + 5v_{n}] / (1 − v_{n}) = 3 + 5v_{n} / (1 − v_{n}).",
          "En remplaçant v_{n} par 1 / 2^{n+1} et en multipliant numérateur et dénominateur par 2^{n+1} : u_{n} = 3 + 5 / (2^{n+1} − 1).",
          "Limite : comme 2 > 1, lim (n → +∞) 2^{n+1} = +∞, donc lim (n → +∞) 5 / (2^{n+1} − 1) = 0, et par somme ℓ = lim (n → +∞) u_{n} = 3.",
        ],
        graderExpectations: "Vérifier 1 − v_{n} ≠ 0 avant de diviser, puis justifier lim 2^{n+1} = +∞ (suite géométrique de raison 2 > 1) pour conclure ℓ = 3.",
        commonError: "Oublier le « + 1 » dans l’exposant (écrire v_{n} = (1/2)^{n} au lieu de v_{0} × (1/2)^{n} = (1/2)^{n+1}).",
      },
      {
        id: "ex3-q5a",
        label: "Question 5.a",
        partIntro: "On considère la fonction Python ci-dessous, où eps désigne un réel strictement positif.",
        points: "0,25 pt",
        pointsValue: 0.25,
        statement: "Recopier et compléter les deux lignes pointillées de la fonction rang_seuil(eps) afin qu’elle renvoie le plus petit entier naturel n tel que u_{n} − 3 ⩽ eps.",
        codeBlock: [
          "def rang_seuil(eps):",
          "    n = 0",
          "    u = 8",
          "    while ........ :",
          "        u = ........",
          "        n = n + 1",
          "    return n",
        ].join("\n"),
        answer: "while u - 3 > eps: et u = (8 * u + 6) / (u + 7)",
        steps: [
          "On souhaite sortir de la boucle dès que u_{n} − 3 ⩽ eps. On continue donc tant que la condition contraire est vérifiée : while u - 3 > eps:.",
          "À chaque itération, on calcule le terme suivant de la suite à l’aide de la relation de récurrence : u = (8 * u + 6) / (u + 7), puis on incrémente n.",
        ],
        graderExpectations: "Utiliser l’inégalité stricte > (négation exacte de ⩽) dans la condition while, et parenthéser correctement le numérateur et le dénominateur en Python.",
        commonError: "Écrire while u - 3 <= eps: (la boucle ne s’exécuterait même pas pour eps < 5) ou oublier les parenthèses autour de 8 * u + 6 et u + 7.",
      },
      {
        id: "ex3-q5b",
        label: "Question 5.b",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "Justifier que cette boucle while se termine nécessairement pour tout réel eps > 0, puis déterminer par le calcul la valeur renvoyée par l’appel rang_seuil(0.01).",
        answer: "La boucle se termine car lim (n → +∞) (u_{n} − 3) = 0 ; rang_seuil(0.01) renvoie 8.",
        steps: [
          "Terminaison : on a démontré que lim (n → +∞) u_{n} = 3, donc lim (n → +∞) (u_{n} − 3) = 0. Par définition de la limite, pour tout réel eps > 0, il existe un rang N à partir duquel 0 ⩽ u_{n} − 3 ⩽ eps : la condition u − 3 > eps devient donc fausse en un nombre fini d’étapes.",
          "Calcul pour eps = 0,01 = 1/100 : pour tout n ∈ ℕ, u_{n} − 3 = 5 / (2^{n+1} − 1) (avec 2^{n+1} − 1 > 0).",
          "u_{n} − 3 ⩽ 0,01 ⇔ 5 / (2^{n+1} − 1) ⩽ 1/100 ⇔ 2^{n+1} − 1 ⩾ 500 ⇔ 2^{n+1} ⩾ 501.",
          "Par stricte croissance de ln sur ]0 ; +∞[ : (n + 1) ln(2) ⩾ ln(501) ⇔ n ⩾ ln(501) / ln(2) − 1 (car ln(2) > 0).",
          "La borne réelle vaut ln(501) / ln(2) − 1 ≈ 7,969 (on peut aussi observer directement que 2^{8} = 256 < 501 et 2^{9} = 512 ⩾ 501, soit n + 1 ⩾ 9).",
          "Comme n est un entier naturel, le plus petit entier vérifiant la condition est n = 8 (contrôle : u_{7} − 3 = 5/255 = 1/51 ≈ 0,0196 > 0,01 et u_{8} − 3 = 5/511 ≈ 0,0098 ⩽ 0,01). L’appel rang_seuil(0.01) renvoie donc 8.",
        ],
        graderExpectations: "Relier la terminaison à la définition de la limite 3, résoudre exactement l’inéquation et distinguer clairement la borne réelle (≈ 7,97) du plus petit entier renvoyé (8).",
        commonError: "Répondre 9 en oubliant de soustraire 1 à l’exposant n + 1, ou confondre la borne réelle 7,97 avec un rang entier.",
      },
    ],
  },
  {
    id: "ex4-geometrie-espace",
    number: 4,
    title: "Géométrie dans l’espace, orthogonalité et positions relatives",
    shortTheme: "Géométrie espace",
    points: "5 points",
    pointsValue: 5,
    chapters: "Vecteurs de l’espace · Produit scalaire · Équation cartésienne de plan · Représentation paramétrique de droite · Projeté orthogonal · Volume · Coplanarité · Angle",
    context: [
      "L’espace est muni d’un repère orthonormé (O ; \\vec{i}, \\vec{j}, \\vec{k}). On considère les quatre points :",
    ],
    contextBullets: [
      "A(2 ; 1 ; 3),   B(4 ; 2 ; 3),   C(3 ; −1 ; −2)   et   S(5 ; −3 ; 4).",
    ],
    questions: [
      {
        id: "ex4-q1",
        label: "Question 1",
        points: "1 pt",
        pointsValue: 1,
        statement: "Calculer les coordonnées des vecteurs \\vec{AB} et \\vec{AC}. Justifier que les points A, B et C définissent un plan, démontrer que le triangle ABC est rectangle en A, puis calculer la valeur exacte de son aire A_{ABC}.",
        answer: "\\vec{AB}(2 ; 1 ; 0), \\vec{AC}(1 ; −2 ; −5), non colinéaires, \\vec{AB} · \\vec{AC} = 0 (rectangle en A), A_{ABC} = (5√6) / 2 unités d’aire.",
        steps: [
          "\\vec{AB}(4 − 2 ; 2 − 1 ; 3 − 3) = (2 ; 1 ; 0) et \\vec{AC}(3 − 2 ; −1 − 1 ; −2 − 3) = (1 ; −2 ; −5).",
          "Les deux vecteurs ne sont pas colinéaires : la troisième coordonnée de \\vec{AB} est nulle alors que celle de \\vec{AC} vaut −5 ≠ 0 (ou 2/1 ≠ 1/(−2)). Les points A, B et C ne sont donc pas alignés : ils définissent un unique plan (ABC).",
          "Dans le repère orthonormé, le produit scalaire vaut \\vec{AB} · \\vec{AC} = 2 × 1 + 1 × (−2) + 0 × (−5) = 2 − 2 + 0 = 0. Les vecteurs \\vec{AB} et \\vec{AC} sont orthogonaux, donc le triangle ABC est rectangle en A.",
          "Longueurs : AB = √(2^{2} + 1^{2} + 0^{2}) = √5 et AC = √(1^{2} + (−2)^{2} + (−5)^{2}) = √(1 + 4 + 25) = √30.",
          "Aire du triangle rectangle en A : A_{ABC} = (1/2) × AB × AC = (1/2) × √5 × √30 = (1/2) × √150 = (5√6) / 2 unités d’aire.",
        ],
        graderExpectations: "Justifier la non-colinéarité avant de parler du plan (ABC), utiliser explicitement le caractère orthonormé du repère pour le produit scalaire et les normes, et simplifier √150 en 5√6.",
        commonError: "Oublier le facteur 1/2 dans l’aire du triangle, ou calculer le produit scalaire avec les coordonnées des points au lieu des vecteurs.",
      },
      {
        id: "ex4-q2",
        label: "Question 2",
        points: "1 pt",
        pointsValue: 1,
        statement: "On considère le vecteur \\vec{n}(1 ; −2 ; 1). Démontrer que \\vec{n} est un vecteur normal au plan (ABC), en déduire qu’une équation cartésienne du plan (ABC) est x − 2y + z − 3 = 0, puis vérifier que le point S n’appartient pas au plan (ABC).",
        answer: "\\vec{n} orthogonal à \\vec{AB} et \\vec{AC} non colinéaires ; (ABC) : x − 2y + z − 3 = 0 ; S ∉ (ABC) car 5 − 2(−3) + 4 − 3 = 12 ≠ 0.",
        steps: [
          "On calcule les produits scalaires : \\vec{n} · \\vec{AB} = 1 × 2 + (−2) × 1 + 1 × 0 = 2 − 2 + 0 = 0, et \\vec{n} · \\vec{AC} = 1 × 1 + (−2) × (−2) + 1 × (−5) = 1 + 4 − 5 = 0.",
          "Le vecteur \\vec{n} est orthogonal à deux vecteurs directeurs non colinéaires du plan (ABC) : il est donc normal au plan (ABC).",
          "Une équation cartésienne du plan (ABC) est de la forme x − 2y + z + δ = 0 (avec δ ∈ ℝ). Comme A(2 ; 1 ; 3) ∈ (ABC), on a 2 − 2 × 1 + 3 + δ = 0, soit 3 + δ = 0, d’où δ = −3.",
          "Une équation cartésienne de (ABC) est donc x − 2y + z − 3 = 0.",
          "Test pour S(5 ; −3 ; 4) : x_{S} − 2y_{S} + z_{S} − 3 = 5 − 2 × (−3) + 4 − 3 = 5 + 6 + 4 − 3 = 12 ≠ 0. Ainsi S ∉ (ABC).",
        ],
        graderExpectations: "Rappeler que \\vec{AB} et \\vec{AC} sont non colinéaires (c’est indispensable pour conclure que \\vec{n} est normal au plan) et déterminer la constante en substituant les coordonnées d’un point du plan.",
        commonError: "Vérifier seulement \\vec{n} · \\vec{AB} = 0 (un seul vecteur ne suffit pas), ou faire une erreur de signe dans −2 × (−3) = +6.",
      },
      {
        id: "ex4-q3",
        label: "Question 3",
        points: "1 pt",
        pointsValue: 1,
        statement: "Déterminer une représentation paramétrique de la droite Δ passant par S et orthogonale au plan (ABC), puis calculer les coordonnées du projeté orthogonal H du point S sur le plan (ABC).",
        answer: "Δ : x = 5 + t, y = −3 − 2t, z = 4 + t (t ∈ ℝ) ; H(3 ; 1 ; 2).",
        steps: [
          "La droite Δ étant orthogonale au plan (ABC), le vecteur normal \\vec{n}(1 ; −2 ; 1) est un vecteur directeur de Δ. Comme S(5 ; −3 ; 4) ∈ Δ, une représentation paramétrique de Δ est :",
          "x = 5 + t,   y = −3 − 2t,   z = 4 + t   (t ∈ ℝ).",
          "Le projeté orthogonal H de S sur (ABC) est l’unique point d’intersection de Δ et de (ABC). Ses coordonnées vérifient donc à la fois le système paramétrique de Δ et l’équation de (ABC) :",
          "(5 + t) − 2(−3 − 2t) + (4 + t) − 3 = 0 ⇔ 5 + t + 6 + 4t + 4 + t − 3 = 0 ⇔ 6t + 12 = 0 ⇔ t = −2.",
          "En remplaçant t = −2 dans la représentation paramétrique de Δ : x_{H} = 5 − 2 = 3, y_{H} = −3 − 2(−2) = 1 et z_{H} = 4 − 2 = 2. Donc H(3 ; 1 ; 2).",
        ],
        graderExpectations: "Préciser « t ∈ ℝ » dans la représentation paramétrique, justifier que H est l’intersection de Δ avec (ABC), et contrôler mentalement que H vérifie 3 − 2(1) + 2 − 3 = 0.",
        commonError: "Oublier de distribuer le signe − dans −2(−3 − 2t) = +6 + 4t, ou s’arrêter à t = −2 sans donner les coordonnées de H.",
      },
      {
        id: "ex4-q4",
        label: "Question 4",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "Calculer la valeur exacte de la distance SH, puis démontrer que le volume V du tétraèdre ABCS est égal à 10 unités de volume. (On rappelle que le volume d’un tétraèdre vaut V = (1/3) × aire de la base × hauteur.)",
        answer: "SH = 2√6 et V = 10 unités de volume.",
        steps: [
          "Le vecteur \\vec{SH} a pour coordonnées (3 − 5 ; 1 − (−3) ; 2 − 4) = (−2 ; 4 ; −2) = −2\\vec{n}.",
          "Sa norme vaut SH = √((−2)^{2} + 4^{2} + (−2)^{2}) = √(4 + 16 + 4) = √24 = 2√6.",
          "Comme H est le projeté orthogonal de S sur le plan (ABC), la distance SH est la hauteur du tétraèdre ABCS relative à la base ABC.",
          "Donc V = (1/3) × A_{ABC} × SH = (1/3) × ((5√6) / 2) × 2√6 = (1/3) × 5 × 6 = 10 unités de volume.",
        ],
        graderExpectations: "Expliquer pourquoi SH est la hauteur relative à la base ABC (projeté orthogonal sur le plan de la base) et effectuer le calcul en valeurs exactes (√6 × √6 = 6).",
        commonError: "Oublier le facteur 1/3 dans le volume du tétraèdre, ou remplacer √6 par 2,45 au lieu de simplifier exactement.",
      },
      {
        id: "ex4-q5",
        label: "Question 5",
        points: "0,75 pt",
        pointsValue: 0.75,
        statement: "On considère la droite d de représentation paramétrique :",
        formulaBlock: [
          "x = −1 + 2s",
          "y = 4 − s",
          "z = 2 + s",
        ],
        formulaSuffix: "(s ∈ ℝ)",
        statementAfterFormula: "Étudier la position relative de la droite d et du plan (ABC), déterminer les coordonnées de leur point d’intersection K, puis démontrer que les droites d et (AB) ne sont pas coplanaires.",
        answer: "d et (ABC) sont sécants au point K(3 ; 2 ; 4) ; les droites d et (AB) ne sont pas coplanaires.",
        steps: [
          "Un vecteur directeur de d est \\vec{u}(2 ; −1 ; 1). On calcule \\vec{u} · \\vec{n} = 2 × 1 + (−1) × (−2) + 1 × 1 = 2 + 2 + 1 = 5 ≠ 0.",
          "Comme \\vec{u} n’est pas orthogonal au vecteur normal \\vec{n}, la droite d n’est pas parallèle au plan (ABC) : elle lui est sécante en un unique point K.",
          "On substitue les coordonnées paramétriques de d dans l’équation de (ABC) : (−1 + 2s) − 2(4 − s) + (2 + s) − 3 = 0 ⇔ 5s − 10 = 0 ⇔ s = 2.",
          "Pour s = 2, on obtient K(−1 + 4 ; 4 − 2 ; 2 + 2) = (3 ; 2 ; 4). (Contrôle : 3 − 2 × 2 + 4 − 3 = 0.)",
          "Position relative de d et (AB) : leurs vecteurs directeurs \\vec{u}(2 ; −1 ; 1) et \\vec{AB}(2 ; 1 ; 0) ne sont pas colinéaires (troisième coordonnée 1 contre 0), donc d et (AB) ne sont pas parallèles.",
          "Si elles étaient sécantes en un point, celui-ci appartiendrait à la fois à d et à (ABC) (car (AB) ⊂ (ABC)), donc ce serait nécessairement K(3 ; 2 ; 4). Or tous les points de la droite (AB) ont une cote égale à 3 (car z_{A} = z_{B} = 3), tandis que z_{K} = 4 ≠ 3 : donc K ∉ (AB).",
          "Les droites d et (AB) ne sont ni parallèles ni sécantes : elles ne sont donc pas coplanaires.",
        ],
        graderExpectations: "Bien distinguer les deux parties : (1) prouver que d et (ABC) sont sécants puis trouver K ; (2) pour la non-coplanarité de deux droites, écarter à la fois le parallélisme (vecteurs directeurs non colinéaires) ET l’intersection.",
        commonError: "Conclure que deux droites ne sont pas coplanaires en montrant seulement qu’elles ne sont pas parallèles (deux droites non parallèles peuvent être sécantes, donc coplanaires !).",
      },
      {
        id: "ex4-q6",
        label: "Question 6",
        points: "0,5 pt",
        pointsValue: 0.5,
        statement: "Calculer le produit scalaire \\vec{SA} · \\vec{SB}, puis déterminer une mesure de l’angle géométrique \\hat{ASB} arrondie au dixième de degré près.",
        answer: "\\vec{SA} · \\vec{SB} = 24 ; cos(\\hat{ASB}) = 8 / √78 ≈ 0,9058, soit \\hat{ASB} ≈ 25,1°.",
        steps: [
          "Coordonnées des vecteurs : \\vec{SA}(2 − 5 ; 1 − (−3) ; 3 − 4) = (−3 ; 4 ; −1) et \\vec{SB}(4 − 5 ; 2 − (−3) ; 3 − 4) = (−1 ; 5 ; −1).",
          "Produit scalaire : \\vec{SA} · \\vec{SB} = (−3) × (−1) + 4 × 5 + (−1) × (−1) = 3 + 20 + 1 = 24.",
          "Normes : SA = √((−3)^{2} + 4^{2} + (−1)^{2}) = √(9 + 16 + 1) = √26 et SB = √((−1)^{2} + 5^{2} + (−1)^{2}) = √(1 + 25 + 1) = √27 = 3√3.",
          "Par définition du produit scalaire : cos(\\hat{ASB}) = (\\vec{SA} · \\vec{SB}) / (SA × SB) = 24 / (√26 × 3√3) = 8 / √78 ≈ 0,905822.",
          "À la calculatrice réglée en degrés : \\hat{ASB} = arccos(8 / √78) ≈ 25,07°, soit environ 25,1° au dixième de degré près.",
        ],
        graderExpectations: "Utiliser deux vecteurs issus du même sommet S (\\vec{SA} et \\vec{SB}), indiquer la valeur exacte du cosinus avant l’arrondi, et vérifier le mode degrés de la calculatrice.",
        commonError: "Laisser la calculatrice en radians (ce qui donnerait 0,4 rad au lieu de 25,1°), ou prendre \\vec{AS} et \\vec{SB} (ce qui change le signe du produit scalaire et donne l’angle supplémentaire 154,9°).",
      },
    ],
  },
];

export const bacBlancLanguagePoints = 2;
export const bacBlancTotalPoints =
  bacBlancExercises.reduce((sum, exercise) => sum + exercise.pointsValue, 0) +
  bacBlancLanguagePoints;
