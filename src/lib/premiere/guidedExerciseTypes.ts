export type PremiereChapterId =
  | "derivation"
  | "probabilites"
  | "geometrie-reperage"
  | "second-degre"
  | "suites";

export type MathSegment =
  | string
  | { readonly kind: "strong"; readonly text: string }
  | { readonly kind: "em"; readonly text: string }
  | { readonly kind: "code"; readonly text: string }
  | { readonly kind: "sup"; readonly base: string; readonly exp: string }
  | {
      readonly kind: "sub";
      readonly base: string;
      readonly sub: string | MathInline;
    }
  | {
      readonly kind: "frac";
      readonly num: MathInline;
      readonly den: MathInline;
    }
  | { readonly kind: "vec"; readonly label: string }
  | { readonly kind: "overline"; readonly text: string }
  | { readonly kind: "hat"; readonly text: string }
  | { readonly kind: "sqrt"; readonly content: MathInline };

export type MathInline = readonly MathSegment[];

export type VariationCell =
  | { readonly kind: "value"; readonly value: MathInline }
  | { readonly kind: "up" }
  | { readonly kind: "down" };

export type ProbabilityTreeBranch = {
  readonly firstLabel: string;
  readonly firstSub: string;
  readonly firstOverline?: boolean;
  readonly firstProb: string;
  readonly children: readonly {
    readonly secondLabel: string;
    readonly secondSub: string;
    readonly secondOverline?: boolean;
    readonly secondProb: string;
    readonly outcome: string;
  }[];
};

export type ContentBlock =
  | { readonly type: "paragraph"; readonly content: MathInline }
  | { readonly type: "formula"; readonly content: MathInline }
  | {
      readonly type: "list";
      readonly ordered?: boolean;
      readonly items: readonly MathInline[];
    }
  | {
      readonly type: "note";
      readonly tone: "vigilance" | "control" | "alt" | "interpretation";
      readonly label: string;
      readonly content: MathInline;
    }
  | {
      readonly type: "system";
      readonly equations: readonly {
        readonly expr: MathInline;
        readonly tag?: MathInline;
      }[];
    }
  | {
      readonly type: "variation-table";
      readonly caption: string;
      readonly headerLabel: MathInline;
      readonly values: readonly MathInline[];
      readonly signLabel?: MathInline;
      readonly signs?: readonly ("" | "+" | "−" | "0")[];
      readonly variationLabel: MathInline;
      readonly variations: readonly VariationCell[];
    }
  | {
      readonly type: "data-table";
      readonly caption: string;
      readonly headers: readonly MathInline[];
      readonly rows: readonly (readonly MathInline[])[];
    }
  | {
      readonly type: "probability-tree";
      readonly caption: string;
      readonly ariaLabel: string;
      readonly branches: readonly ProbabilityTreeBranch[];
    }
  | {
      readonly type: "code";
      readonly language?: string;
      readonly label?: string;
      readonly code: string;
    };

export type StatementQuestion =
  | MathInline
  | {
      readonly content: MathInline;
      readonly blocks?: readonly ContentBlock[];
      readonly after?: MathInline;
    };

export type PremiereGuidedStep = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly question: MathInline;
  readonly questionBlocks?: readonly ContentBlock[];
  readonly hints: readonly [MathInline, MathInline];
  readonly answer: readonly ContentBlock[];
  readonly correction: readonly ContentBlock[];
};

export type PremiereGuidedExercise = {
  readonly id: string;
  readonly order: number;
  readonly chapterId: PremiereChapterId;
  readonly chapterLabel: string;
  readonly focusLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly objectives: readonly MathInline[];
  readonly statementContext: readonly ContentBlock[];
  readonly statementQuestions: readonly StatementQuestion[];
  readonly steps: readonly PremiereGuidedStep[];
  readonly sampleWriting: {
    readonly title: string;
    readonly blocks: readonly ContentBlock[];
  };
  readonly methodTakeaways: readonly MathInline[];
};

export type PremiereGuidedExerciseSummary = Pick<
  PremiereGuidedExercise,
  | "id"
  | "order"
  | "chapterId"
  | "chapterLabel"
  | "focusLabel"
  | "title"
  | "subtitle"
  | "objectives"
> & {
  readonly stepCount: number;
};
