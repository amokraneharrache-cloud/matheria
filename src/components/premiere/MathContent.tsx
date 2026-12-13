import * as React from "react";
import type {
  ContentBlock,
  MathInline,
  MathSegment,
  ProbabilityTreeBranch,
} from "@/lib/premiere/guidedExerciseTypes";

function renderSegment(segment: MathSegment, key: number): React.ReactNode {
  if (typeof segment === "string") {
    return <React.Fragment key={key}>{segment}</React.Fragment>;
  }

  switch (segment.kind) {
    case "strong":
      return (
        <strong key={key} className="font-semibold text-slate-900">
          {segment.text}
        </strong>
      );
    case "em":
      return (
        <em key={key} className="italic">
          {segment.text}
        </em>
      );
    case "code":
      return (
        <code
          key={key}
          className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.86em] text-slate-900"
        >
          {segment.text}
        </code>
      );
    case "sup":
      return (
        <span key={key} className="whitespace-nowrap">
          {segment.base}
          <sup className="text-[0.72em] leading-none">{segment.exp}</sup>
        </span>
      );
    case "sub":
      return (
        <span key={key} className="whitespace-nowrap">
          {segment.base}
          <sub className="text-[0.72em] leading-none">
            {typeof segment.sub === "string" ? (
              segment.sub
            ) : (
              <MathInlineText content={segment.sub} />
            )}
          </sub>
        </span>
      );
    case "frac":
      return (
        <span
          key={key}
          className="inline-flex flex-col items-center align-middle mx-0.5 leading-tight text-[0.9em]"
        >
          <span className="px-0.5 pb-0.5">
            <MathInlineText content={segment.num} />
          </span>
          <span
            aria-hidden="true"
            className="w-full border-t border-current"
          />
          <span className="px-0.5 pt-0.5">
            <MathInlineText content={segment.den} />
          </span>
        </span>
      );
    case "vec":
      return (
        <span
          key={key}
          className="relative inline-block mx-[0.15em] pt-[0.55em] leading-none"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 text-[0.65em] leading-none select-none"
          >
            →
          </span>
          <span>{segment.label}</span>
        </span>
      );
    case "overline":
      return (
        <span
          key={key}
          className="inline-block border-t border-current leading-none pt-[1px]"
        >
          {segment.text}
        </span>
      );
    case "hat":
      return (
        <span
          key={key}
          className="relative inline-block mx-0.5 pt-[0.42em] leading-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 6"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 left-0 h-[0.38em] w-full text-current"
            fill="none"
          >
            <path
              d="M1.5 5L12 1L22.5 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{segment.text}</span>
        </span>
      );
    case "sqrt":
      return (
        <span key={key} className="inline-flex items-baseline whitespace-nowrap">
          <span aria-hidden="true" className="mr-0.5">
            √
          </span>
          <span className="border-t border-current px-0.5 leading-tight">
            <MathInlineText content={segment.content} />
          </span>
        </span>
      );
  }
}

export function MathInlineText({ content }: { content: MathInline }) {
  return (
    <>
      {content.map((segment, index) => renderSegment(segment, index))}
    </>
  );
}

function ProbabilityTreeDiagram({
  caption,
  ariaLabel,
  branches,
}: {
  caption: string;
  ariaLabel: string;
  branches: readonly ProbabilityTreeBranch[];
}) {
  // Coordonnées calibrées pour 2 branches de niveau 1 × 2 feuilles chacune
  const firstY = [54, 146];
  const leafY = [
    [28, 80],
    [120, 172],
  ];
  const hasOutcomes = branches.some((branch) =>
    branch.children.some((child) => child.outcome.trim().length > 0),
  );

  return (
    <figure className="my-3 rounded-xl border border-slate-200 bg-white p-3">
      <svg
        viewBox={hasOutcomes ? "0 0 340 200" : "0 0 280 200"}
        className="w-full h-auto block"
        role="img"
        aria-label={ariaLabel}
      >
        {/* Racine */}
        <circle cx="14" cy="100" r="4" fill="#1e3a8a" />

        {branches.map((branch, i) => {
          const y1 = firstY[i] ?? 100;
          const midX1 = 62;
          const midY1 = (100 + y1) / 2 + (i === 0 ? -9 : 14);
          const childYs = leafY[i] ?? [y1 - 24, y1 + 24];

          return (
            <g key={`${branch.firstLabel}-${branch.firstSub}-${i}`}>
              {/* Branche niveau 1 */}
              <line
                x1="18"
                y1="100"
                x2="108"
                y2={y1}
                stroke="#64748b"
                strokeWidth="1.6"
              />
              <text
                x={midX1}
                y={midY1}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#1e3a8a"
              >
                {branch.firstProb}
              </text>
              {/* Nœud niveau 1 */}
              <rect
                x="110"
                y={y1 - 13}
                width="30"
                height="26"
                rx="6"
                fill="#eff6ff"
                stroke="#93c5fd"
              />
              <text
                x="125"
                y={y1 + 4}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="#0f172a"
              >
                {branch.firstLabel}
                {branch.firstSub ? (
                  <tspan dy="3" fontSize="9">
                    {branch.firstSub}
                  </tspan>
                ) : null}
              </text>
              {branch.firstOverline ? (
                <line
                  x1="120"
                  y1={y1 - 8}
                  x2="130"
                  y2={y1 - 8}
                  stroke="#0f172a"
                  strokeWidth="1.3"
                />
              ) : null}

              {/* Branches niveau 2 */}
              {branch.children.map((child, j) => {
                const y2 = childYs[j] ?? y1;
                const midX2 = 186;
                const midY2 = (y1 + y2) / 2 + (j === 0 ? -6 : 13);

                return (
                  <g key={`${child.secondLabel}-${child.secondSub}-${j}`}>
                    <line
                      x1="140"
                      y1={y1}
                      x2="230"
                      y2={y2}
                      stroke="#64748b"
                      strokeWidth="1.6"
                    />
                    <text
                      x={midX2}
                      y={midY2}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="600"
                      fill="#1e3a8a"
                    >
                      {child.secondProb}
                    </text>
                    {/* Nœud feuille */}
                    <rect
                      x="232"
                      y={y2 - 13}
                      width="30"
                      height="26"
                      rx="6"
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                    />
                    <text
                      x="247"
                      y={y2 + 4}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="700"
                      fill="#0f172a"
                    >
                      {child.secondLabel}
                      {child.secondSub ? (
                        <tspan dy="3" fontSize="9">
                          {child.secondSub}
                        </tspan>
                      ) : null}
                    </text>
                    {child.secondOverline ? (
                      <line
                        x1="242"
                        y1={y2 - 8}
                        x2="252"
                        y2={y2 - 8}
                        stroke="#0f172a"
                        strokeWidth="1.3"
                      />
                    ) : null}
                    {child.outcome ? (
                      <text
                        x="272"
                        y={y2 + 4}
                        fontSize="12"
                        fontWeight="600"
                        fill="#334155"
                      >
                        {child.outcome}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-center text-xs text-slate-600">
        {caption}
      </figcaption>
    </figure>
  );
}

const noteStyles = {
  vigilance: "border-amber-200 bg-amber-50 text-amber-950",
  control: "border-emerald-200 bg-emerald-50 text-emerald-950",
  alt: "border-slate-200 bg-slate-50 text-slate-800",
  interpretation: "border-blue-200 bg-blue-50 text-blue-950",
} as const;

export function ContentBlocks({
  blocks,
}: {
  blocks: readonly ContentBlock[];
}) {
  return (
    <div className="space-y-3 text-sm leading-6 text-slate-800">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={index} className="break-words">
                <MathInlineText content={block.content} />
              </p>
            );

          case "formula":
            return (
              <div
                key={index}
                className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-center font-medium text-slate-900"
              >
                <div className="inline-block min-w-0 leading-relaxed">
                  <MathInlineText content={block.content} />
                </div>
              </div>
            );

          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag
                key={index}
                className={
                  block.ordered
                    ? "list-decimal pl-5 space-y-1.5"
                    : "list-disc pl-5 space-y-1.5"
                }
              >
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="break-words">
                    <MathInlineText content={item} />
                  </li>
                ))}
              </ListTag>
            );
          }

          case "note":
            return (
              <div
                key={index}
                className={`rounded-lg border px-3 py-2 text-xs leading-5 ${noteStyles[block.tone]}`}
              >
                <span className="font-semibold">{block.label} : </span>
                <MathInlineText content={block.content} />
              </div>
            );

          case "system":
            return (
              <div
                key={index}
                className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5"
              >
                <div className="mx-auto inline-flex items-center gap-2.5 text-slate-900 font-medium">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 14 52"
                    className="h-12 w-3.5 shrink-0 text-slate-700"
                    fill="none"
                  >
                    <path
                      d="M12 2C7 2 7 6 7 12V20C7 24 4 26 2 26C4 26 7 28 7 32V40C7 46 7 50 12 50"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="space-y-1.5 text-left">
                    {block.equations.map((eq, eqIdx) => (
                      <div
                        key={eqIdx}
                        className="flex items-center justify-between gap-4 whitespace-nowrap"
                      >
                        <span>
                          <MathInlineText content={eq.expr} />
                        </span>
                        {eq.tag ? (
                          <span className="text-xs text-slate-500">
                            <MathInlineText content={eq.tag} />
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );

          case "variation-table":
            return (
              <div key={index} className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full border-collapse text-center text-xs">
                  <caption className="sr-only">{block.caption}</caption>
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-800">
                      <th
                        scope="row"
                        className="border-r border-slate-200 px-2 py-2 font-semibold text-left whitespace-nowrap"
                      >
                        <MathInlineText content={block.headerLabel} />
                      </th>
                      {block.values.map((val, valIdx) => (
                        <th
                          key={valIdx}
                          scope="col"
                          className="px-1.5 py-2 font-semibold whitespace-nowrap"
                        >
                          <MathInlineText content={val} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.signLabel && block.signs ? (
                      <tr className="border-b border-slate-200">
                        <th
                          scope="row"
                          className="border-r border-slate-200 bg-slate-50 px-2 py-2 font-semibold text-left text-slate-700 whitespace-nowrap"
                        >
                          <MathInlineText content={block.signLabel} />
                        </th>
                        {block.signs.map((sign, signIdx) => (
                          <td
                            key={signIdx}
                            className="px-1.5 py-2 font-semibold text-slate-900"
                          >
                            {sign}
                          </td>
                        ))}
                      </tr>
                    ) : null}
                    <tr>
                      <th
                        scope="row"
                        className="border-r border-slate-200 bg-slate-50 px-2 py-2.5 font-semibold text-left text-slate-700 whitespace-nowrap"
                      >
                        <MathInlineText content={block.variationLabel} />
                      </th>
                      {block.variations.map((cell, cellIdx) => (
                        <td key={cellIdx} className="px-1.5 py-2.5 align-middle">
                          {cell.kind === "up" ? (
                            <span
                              aria-label="strictement croissante"
                              className="text-base font-bold text-emerald-700"
                            >
                              ↗
                            </span>
                          ) : cell.kind === "down" ? (
                            <span
                              aria-label="strictement décroissante"
                              className="text-base font-bold text-indigo-700"
                            >
                              ↘
                            </span>
                          ) : (
                            <span className="font-semibold text-slate-900">
                              <MathInlineText content={cell.value} />
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            );

          case "data-table":
            return (
              <div key={index} className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full border-collapse text-center text-xs">
                  <caption className="sr-only">{block.caption}</caption>
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-800">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          scope="col"
                          className={`px-2 py-2 font-semibold whitespace-nowrap ${
                            hIdx === 0
                              ? "border-r border-slate-200 text-left"
                              : ""
                          }`}
                        >
                          <MathInlineText content={header} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-t border-slate-100 text-slate-900"
                      >
                        {row.map((cell, cIdx) =>
                          cIdx === 0 ? (
                            <th
                              key={cIdx}
                              scope="row"
                              className="border-r border-slate-200 bg-slate-50 px-2 py-2 font-semibold text-left text-slate-700 whitespace-nowrap"
                            >
                              <MathInlineText content={cell} />
                            </th>
                          ) : (
                            <td
                              key={cIdx}
                              className="px-2 py-2 font-medium whitespace-nowrap"
                            >
                              <MathInlineText content={cell} />
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "probability-tree":
            return (
              <ProbabilityTreeDiagram
                key={index}
                caption={block.caption}
                ariaLabel={block.ariaLabel}
                branches={block.branches}
              />
            );

          case "code":
            return (
              <div
                key={index}
                className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden print:break-inside-avoid print:rounded-md print:border-slate-500 print:bg-white print:text-black"
              >
                {block.label ? (
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-300 print:border-slate-400 print:bg-white print:text-black">
                    <span>{block.label}</span>
                    {block.language ? (
                      <span className="font-mono lowercase text-slate-400 print:text-black">
                        {block.language}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                <pre className="overflow-x-auto p-3 text-xs leading-5 font-mono text-slate-100 print:p-2 print:text-[11px] print:leading-4 print:text-black">
                  <code className="block whitespace-pre">{block.code}</code>
                </pre>
              </div>
            );
        }
      })}
    </div>
  );
}
