import type { ContentBlock, MathInline } from "@/lib/premiere/guidedExerciseTypes";

export type MockExamPart1Question = {
  readonly number: number;
  readonly pointsLabel: string;
  readonly statement: MathInline;
  readonly expectedAnswer: MathInline;
  readonly calculation: MathInline;
  readonly commonError: MathInline;
};

export type MockExamPart2Question = {
  readonly number: number;
  readonly pointsLabel: string;
  /** Blocs affichés au-dessus de la question (titre de partie, mise en situation). */
  readonly statementLead?: readonly ContentBlock[];
  readonly statement: MathInline;
  /** Blocs affichés sous l'énoncé (code, sous-questions…), imprimés avec l'énoncé. */
  readonly statementBlocks?: readonly ContentBlock[];
  readonly solution: readonly ContentBlock[];
  readonly bareme: MathInline;
  readonly altMethod?: MathInline;
  readonly commonError: MathInline;
};

export type MockExamPart2Exercise = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly pointsLabel: string;
  readonly context: readonly ContentBlock[];
  readonly questions: readonly MockExamPart2Question[];
};

export type MockExamSummaryRow = {
  readonly block: string;
  readonly points: string;
};

export type MockExamLanguageCriterion = {
  readonly name: string;
  readonly detail?: string;
  readonly levels: readonly [string, string, string, string];
};

export type MockExamLanguageConversion = {
  readonly scoreRange: string;
  readonly points: string;
};

export type PremiereMockExam = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly subtitle: string;
  readonly authorship: string;
  readonly examInfo: {
    readonly targetExam: string;
    readonly officialTexts: string;
    readonly duration: string;
    readonly coefficient: string;
    readonly calculator: string;
    readonly part1Summary: string;
    readonly part2Summary: string;
    readonly languageNote: string;
    readonly writingInstruction: string;
    readonly sprintMathsNote: string;
  };
  readonly part1: {
    readonly title: string;
    readonly pointsLabel: string;
    readonly instruction: string;
    readonly correctionIntro: string;
    readonly questions: readonly MockExamPart1Question[];
  };
  readonly part2: {
    readonly title: string;
    readonly pointsLabel: string;
    readonly instruction: string;
    readonly exercises: readonly MockExamPart2Exercise[];
  };
  readonly bareme: {
    readonly summaryRows: readonly MockExamSummaryRow[];
    readonly totalPoints: string;
    readonly officialContext: string;
    readonly nonDoubleCountingRules: readonly {
      readonly title: string;
      readonly body: string;
    }[];
    readonly applicationExample: MathInline;
    readonly languageGridIntro: string;
    readonly languageCriteria: readonly MockExamLanguageCriterion[];
    readonly conversionIntro: MathInline;
    readonly conversionTable: readonly MockExamLanguageConversion[];
    readonly conversionNote: MathInline;
  };
};
