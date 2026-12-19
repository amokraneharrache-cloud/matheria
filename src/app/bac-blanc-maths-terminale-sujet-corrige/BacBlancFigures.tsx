// Figures mathématiques exactes générées en SVG (code déterministe, responsive sans débordement).

export function ProbabilityTreeSvg() {
  // Coordonnées géométriques calculées explicitement
  const root = { x: 24, y: 120 };
  const lvl1 = [
    { x: 200, y: 60, label: "S", overbar: false, prob: "0,70", probX: 106, probY: 78 },
    { x: 200, y: 180, label: "S", overbar: true, prob: "0,30", probX: 106, probY: 168 },
  ] as const;

  const lvl2 = [
    { parentIdx: 0, x: 400, y: 28, label: "M", overbar: false, prob: "0,05", probX: 294, probY: 34, pathProb: "P(S ∩ M) = 0,035" },
    { parentIdx: 0, x: 400, y: 92, label: "M", overbar: true, prob: "0,95", probX: 294, probY: 94, pathProb: "P(S ∩ M̄) = 0,665" },
    { parentIdx: 1, x: 400, y: 148, label: "M", overbar: false, prob: "0,15", probX: 294, probY: 154, pathProb: "P(S̄ ∩ M) = 0,045" },
    { parentIdx: 1, x: 400, y: 212, label: "M", overbar: true, prob: "0,85", probX: 294, probY: 214, pathProb: "P(S̄ ∩ M̄) = 0,255" },
  ] as const;

  return (
    <figure className="my-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <svg
        viewBox="0 0 600 240"
        className="mx-auto block h-auto w-full max-w-[600px]"
        role="img"
        aria-labelledby="tree-title tree-desc"
      >
        <title id="tree-title">Arbre pondéré de l’exercice 1</title>
        <desc id="tree-desc">
          Arbre pondéré à deux niveaux : S (0,70) puis M (0,05) et non M (0,95) ; non S (0,30) puis M (0,15) et non M (0,85). Probabilités des quatre chemins : 0,035 ; 0,665 ; 0,045 ; 0,255.
        </desc>

        {/* Point racine */}
        <circle cx={root.x} cy={root.y} r="4" fill="#1e3a8a" />

        {/* Branches niveau 1 */}
        {lvl1.map((node, idx) => (
          <g key={`lvl1-${idx}`}>
            <line
              x1={root.x + 4}
              y1={root.y}
              x2={node.x - 18}
              y2={node.y}
              stroke="#334155"
              strokeWidth="2"
            />
            <text
              x={node.probX}
              y={node.probY}
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill="#1e3a8a"
            >
              {node.prob}
            </text>
            <text
              x={node.x}
              y={node.y + 6}
              textAnchor="middle"
              fontSize="17"
              fontWeight="700"
              fill="#0f172a"
            >
              {node.label}
            </text>
            {node.overbar ? (
              <line
                x1={node.x - 7}
                y1={node.y - 12}
                x2={node.x + 7}
                y2={node.y - 12}
                stroke="#0f172a"
                strokeWidth="1.8"
              />
            ) : null}
          </g>
        ))}

        {/* Branches niveau 2 */}
        {lvl2.map((leaf, idx) => {
          const parent = lvl1[leaf.parentIdx];
          return (
            <g key={`lvl2-${idx}`}>
              <line
                x1={parent.x + 18}
                y1={parent.y}
                x2={leaf.x - 18}
                y2={leaf.y}
                stroke="#334155"
                strokeWidth="2"
              />
              <text
                x={leaf.probX}
                y={leaf.probY}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#047857"
              >
                {leaf.prob}
              </text>
              <text
                x={leaf.x}
                y={leaf.y + 6}
                textAnchor="middle"
                fontSize="17"
                fontWeight="700"
                fill="#0f172a"
              >
                {leaf.label}
              </text>
              {leaf.overbar ? (
                <line
                  x1={leaf.x - 8}
                  y1={leaf.y - 12}
                  x2={leaf.x + 8}
                  y2={leaf.y - 12}
                  stroke="#0f172a"
                  strokeWidth="1.8"
                />
              ) : null}
              <text
                x={426}
                y={leaf.y + 5}
                textAnchor="start"
                fontSize="13.5"
                fontWeight="600"
                fill="#334155"
              >
                {leaf.pathProb}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-center text-xs leading-5 text-slate-600">
        Arbre pondéré complet : la somme des probabilités issues de chaque nœud vaut 1 (0,70 + 0,30 = 1 ; 0,05 + 0,95 = 1 ; 0,15 + 0,85 = 1).
      </figcaption>
    </figure>
  );
}

export function VariationTableSvg() {
  // Colonnes exactes : étiquette [0..140], contenu [140..630]
  // Repères x : -∞ à 165, 0 à 315, ln(2) à 475, +∞ à 605
  const xLabelEnd = 140;
  const xNegInf = 172;
  const xZero = 316;
  const xLn2 = 472;
  const xPosInf = 602;

  const yTop = 10;
  const yRow1 = 52;
  const yRow2 = 96;
  const yBottom = 212;

  return (
    <figure className="my-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <svg
        viewBox="0 0 640 222"
        className="mx-auto block h-auto w-full max-w-[640px]"
        role="img"
        aria-labelledby="var-title var-desc"
      >
        <title id="var-title">Tableau de variations de f sur ℝ</title>
        <desc id="var-desc">
          Tableau de variations de f(x) = e^(2x) − 6e^x + 4x + 4 : f′(x) est positive sur moins l’infini à 0, nulle en 0, négative sur 0 à ln(2), nulle en ln(2), puis positive sur ln(2) à plus l’infini. f croît de moins l’infini à −1, décroît de −1 à 4 ln(2) − 4 (environ −1,23), puis croît vers plus l’infini.
        </desc>

        <defs>
          <marker
            id="var-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#1e3a8a" />
          </marker>
        </defs>

        {/* Cadre et lignes horizontales */}
        <rect x="10" y={yTop} width="620" height={yBottom - yTop} rx="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="10" y={yTop} width={xLabelEnd - 10} height={yBottom - yTop} rx="8" fill="#f8fafc" />
        <line x1={xLabelEnd} y1={yTop} x2={xLabelEnd} y2={yBottom} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="10" y1={yRow1} x2="630" y2={yRow1} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="10" y1={yRow2} x2="630" y2={yRow2} stroke="#94a3b8" strokeWidth="1.5" />

        {/* En-têtes de ligne */}
        <text x="75" y="36" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          x
        </text>
        <text x="75" y="79" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0f172a">
          Signe de f′(x)
        </text>
        <text x="75" y="150" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0f172a">
          Variations
        </text>
        <text x="75" y="170" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0f172a">
          de f
        </text>

        {/* Ligne 1 : valeurs de x */}
        <text x={xNegInf} y="36" textAnchor="middle" fontSize="15" fontWeight="600" fill="#0f172a">
          −∞
        </text>
        <text x={xZero} y="36" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          0
        </text>
        <text x={xLn2} y="36" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          ln(2)
        </text>
        <text x={xPosInf} y="36" textAnchor="middle" fontSize="15" fontWeight="600" fill="#0f172a">
          +∞
        </text>

        {/* Ligne 2 : signe de f'(x) */}
        <line x1={xZero} y1={yRow1} x2={xZero} y2={yRow2} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1={xLn2} y1={yRow1} x2={xLn2} y2={yRow2} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />

        <text x={(xNegInf + xZero) / 2} y="80" textAnchor="middle" fontSize="18" fontWeight="700" fill="#047857">
          +
        </text>
        <rect x={xZero - 10} y="63" width="20" height="22" fill="#ffffff" />
        <text x={xZero} y="80" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          0
        </text>

        <text x={(xZero + xLn2) / 2} y="80" textAnchor="middle" fontSize="18" fontWeight="700" fill="#b91c1c">
          −
        </text>
        <rect x={xLn2 - 10} y="63" width="20" height="22" fill="#ffffff" />
        <text x={xLn2} y="80" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          0
        </text>

        <text x={(xLn2 + xPosInf) / 2} y="80" textAnchor="middle" fontSize="18" fontWeight="700" fill="#047857">
          +
        </text>

        {/* Ligne 3 : valeurs extrêmes et limites */}
        <text x={xNegInf} y="196" textAnchor="middle" fontSize="15" fontWeight="600" fill="#0f172a">
          −∞
        </text>
        <text x={xZero} y="122" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          −1
        </text>
        <text x={xLn2} y="186" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0f172a">
          4 ln(2) − 4
        </text>
        <text x={xLn2} y="203" textAnchor="middle" fontSize="12" fill="#475569">
          (≈ −1,23)
        </text>
        <text x={xPosInf} y="122" textAnchor="middle" fontSize="15" fontWeight="600" fill="#0f172a">
          +∞
        </text>

        {/* Flèches de variation */}
        <line
          x1={xNegInf + 20}
          y1={184}
          x2={xZero - 20}
          y2={126}
          stroke="#1e3a8a"
          strokeWidth="2.2"
          markerEnd="url(#var-arrow)"
        />
        <line
          x1={xZero + 20}
          y1={128}
          x2={xLn2 - 42}
          y2={176}
          stroke="#1e3a8a"
          strokeWidth="2.2"
          markerEnd="url(#var-arrow)"
        />
        <line
          x1={xLn2 + 42}
          y1={174}
          x2={xPosInf - 20}
          y2={126}
          stroke="#1e3a8a"
          strokeWidth="2.2"
          markerEnd="url(#var-arrow)"
        />
      </svg>
      <figcaption className="mt-2 text-center text-xs leading-5 text-slate-600">
        Tableau de variations complet de f sur ℝ (avec f(0) = −1 et f(ln 2) = 4 ln(2) − 4 ≈ −1,23).
      </figcaption>
    </figure>
  );
}

export function ConvexityTableSvg() {
  const xLabelEnd = 148;
  const xNegInf = 186;
  const xInflect = 390;
  const xPosInf = 594;

  const yTop = 10;
  const yRow1 = 50;
  const yRow2 = 94;
  const yBottom = 146;

  return (
    <figure className="my-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <svg
        viewBox="0 0 640 156"
        className="mx-auto block h-auto w-full max-w-[640px]"
        role="img"
        aria-labelledby="conv-title conv-desc"
      >
        <title id="conv-title">Tableau de signe de f″(x) et convexité de f</title>
        <desc id="conv-desc">
          f″(x) est négative sur moins l’infini à ln(3/2), nulle en ln(3/2), puis positive sur ln(3/2) à plus l’infini. f est concave sur moins l’infini à ln(3/2), admet un point d’inflexion I en x = ln(3/2), et est convexe sur ln(3/2) à plus l’infini.
        </desc>

        <rect x="10" y={yTop} width="620" height={yBottom - yTop} rx="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="10" y={yTop} width={xLabelEnd - 10} height={yBottom - yTop} rx="8" fill="#f8fafc" />
        <line x1={xLabelEnd} y1={yTop} x2={xLabelEnd} y2={yBottom} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="10" y1={yRow1} x2="630" y2={yRow1} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="10" y1={yRow2} x2="630" y2={yRow2} stroke="#94a3b8" strokeWidth="1.5" />

        <text x="79" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          x
        </text>
        <text x="79" y="77" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0f172a">
          Signe de f″(x)
        </text>
        <text x="79" y="125" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0f172a">
          Convexité de f
        </text>

        <text x={xNegInf} y="35" textAnchor="middle" fontSize="15" fontWeight="600" fill="#0f172a">
          −∞
        </text>
        <text x={xInflect} y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          ln(3/2)
        </text>
        <text x={xPosInf} y="35" textAnchor="middle" fontSize="15" fontWeight="600" fill="#0f172a">
          +∞
        </text>

        <line x1={xInflect} y1={yRow1} x2={xInflect} y2={yBottom} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />

        <text x={(xNegInf + xInflect) / 2} y="78" textAnchor="middle" fontSize="18" fontWeight="700" fill="#b91c1c">
          −
        </text>
        <rect x={xInflect - 10} y="60" width="20" height="22" fill="#ffffff" />
        <text x={xInflect} y="78" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
          0
        </text>
        <text x={(xInflect + xPosInf) / 2} y="78" textAnchor="middle" fontSize="18" fontWeight="700" fill="#047857">
          +
        </text>

        <text x={(xNegInf + xInflect) / 2 - 8} y="125" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#991b1b">
          Concave
        </text>
        <rect x={xInflect - 34} y="106" width="68" height="28" rx="6" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1" />
        <text x={xInflect} y="125" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">
          Inflexion I
        </text>
        <text x={(xInflect + xPosInf) / 2 + 8} y="125" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#065f46">
          Convexe
        </text>
      </svg>
      <figcaption className="mt-2 text-center text-xs leading-5 text-slate-600">
        Signe de la dérivée seconde f″(x) = 2eˣ(2eˣ − 3) : changement de signe en x = ln(3/2), donc unique point d’inflexion I.
      </figcaption>
    </figure>
  );
}
