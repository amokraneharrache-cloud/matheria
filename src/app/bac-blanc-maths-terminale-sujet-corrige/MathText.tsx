import { Fragment, type ReactNode } from "react";

// Rendu léger et déterministe des notations mathématiques (vecteurs, compléments,
// indices, exposants, chapeau d'angle) sans dépendance externe ni glyphe manquant.

function Vector({ name }: { name: string }) {
  const wide = name.length >= 2;
  const shortLower = name === "n" || name === "u";
  const offsetClass = shortLower ? "bottom-[0.86em]" : "bottom-[1.04em]";
  return (
    <span className="relative inline-block leading-none">
      <svg
        viewBox={wide ? "0 0 26 6" : "0 0 14 6"}
        width={wide ? 22 : 12}
        height={5}
        className={`pointer-events-none absolute ${offsetClass} left-1/2 block -translate-x-1/2 overflow-visible`}
        aria-hidden="true"
      >
        <line
          x1="1"
          y1="3.5"
          x2={wide ? "22" : "10.5"}
          y2="3.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <polyline
          points={wide ? "18.5,1 23,3.5 18.5,6" : "7.5,1 11.5,3.5 7.5,6"}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {name}
    </span>
  );
}

function AngleHat({ name }: { name: string }) {
  return (
    <span className="relative inline-block leading-none">
      <svg
        viewBox="0 0 30 5"
        width={28}
        height={5}
        className="pointer-events-none absolute bottom-[1.04em] left-1/2 block -translate-x-1/2 overflow-visible"
        aria-hidden="true"
      >
        <polyline
          points="2,4.5 15,1 28,4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {name}
    </span>
  );
}

function Overbar({ text }: { text: string }) {
  return (
    <span className="inline-block border-t-[1.25px] border-current pt-[0.04em] leading-[1.05]">
      {text}
    </span>
  );
}

const TOKEN_RE =
  /\\vec\{([^{}]+)\}|\\bar\{([^{}]+)\}|\\hat\{([^{}]+)\}|_\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}|\^\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g;

function renderMathNodes(input: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let matchIndex = 0;

  for (const match of input.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      nodes.push(input.slice(lastIndex, start));
    }
    const key = `${keyPrefix}-${matchIndex++}`;
    const [, vecArg, barArg, hatArg, subArg, supArg] = match;

    if (vecArg !== undefined) {
      nodes.push(<Vector key={key} name={vecArg} />);
    } else if (barArg !== undefined) {
      nodes.push(<Overbar key={key} text={barArg} />);
    } else if (hatArg !== undefined) {
      nodes.push(<AngleHat key={key} name={hatArg} />);
    } else if (subArg !== undefined) {
      nodes.push(
        <sub key={key} className="text-[0.76em] leading-none">
          {renderMathNodes(subArg, `${key}-sub`)}
        </sub>,
      );
    } else if (supArg !== undefined) {
      nodes.push(
        <sup key={key} className="text-[0.76em] leading-none">
          {renderMathNodes(supArg, `${key}-sup`)}
        </sup>,
      );
    }
    lastIndex = start + match[0].length;
  }

  if (lastIndex < input.length) {
    nodes.push(input.slice(lastIndex));
  }
  return nodes;
}

export function MathText({ text }: { text: string }) {
  return <Fragment>{renderMathNodes(text, "m")}</Fragment>;
}
