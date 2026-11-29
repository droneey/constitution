import { buildRefusable, requireDefined } from '../../shared/utils';

enum FixtureOutcome {
  Error = 'error',
  Marked = 'marked',
  Unmarked = 'unmarked',
}

interface TreeQuery {
  readonly grammars: readonly string[];
  readonly marker: string;
  readonly negatives: readonly string[];
  readonly positives: readonly string[];
  readonly query: string;
}

/**
 * What `SyntaxTrees` is asked: a grammar by its name, the tree-sitter queries to run in it, and the texts to read in it,
 * each text parsed once for every query.
 */
interface GrammarQuestion {
  readonly grammar: string;
  readonly queries: readonly string[];
  readonly texts: readonly string[];
}

/** Whether a grammar `SyntaxTrees` is asked of is installed. */
enum GrammarStatus {
  Installed = 'installed',
  Missing = 'missing',
}

/**
 * What `SyntaxTrees` answers of a grammar: missing; or installed, with how many syntax errors each text's tree holds,
 * in the question's order, and for each query in its order whether it marked each text, none where it did not load.
 */
type GrammarReading =
  | {
      readonly status: GrammarStatus.Missing;
    }
  | {
      readonly queries: readonly (readonly boolean[] | undefined)[];
      readonly status: GrammarStatus.Installed;
      readonly syntaxErrors: readonly number[];
    };

/** A grammar's reading of one query: whether it loaded, and each fixture's mark and syntax errors in that grammar. */
interface QueryReading {
  readonly isQueryLoaded: boolean;
  readonly texts: readonly {
    readonly isMarked: boolean;
    readonly syntaxErrors: number;
  }[];
}

interface TreeRun {
  readonly missingGrammars: readonly string[];
  readonly negatives: readonly FixtureOutcome[];
  readonly positives: readonly FixtureOutcome[];
}

const listFixtures = (query: TreeQuery): readonly string[] => [
  ...query.positives,
  ...query.negatives,
];

const listGrammarQuestions = (queries: readonly TreeQuery[]): readonly GrammarQuestion[] =>
  [
    ...new Set(queries.flatMap(({ grammars }) => grammars)),
  ].map((grammar) => {
    const asking = queries.filter(({ grammars }) => grammars.includes(grammar));

    return {
      grammar,
      queries: [
        ...new Set(asking.map(({ query }) => query)),
      ],
      texts: [
        ...new Set(asking.flatMap(listFixtures)),
      ],
    };
  });

// Why: the port answers a text for each text it is asked, in order, so a reading without one is a defect.
const readQuery = (
  question: {
    readonly indexes: ReadonlyMap<string, number>;
    readonly queries: readonly string[];
  },
  reading: Extract<
    GrammarReading,
    {
      readonly status: GrammarStatus.Installed;
    }
  >,
  query: TreeQuery,
): QueryReading => {
  const marks = reading.queries[question.queries.indexOf(query.query)];

  return {
    isQueryLoaded: marks !== undefined,
    texts: listFixtures(query).map((text) => {
      const index = question.indexes.get(text) ?? -1;

      return {
        isMarked: marks?.[index] === true,
        syntaxErrors: requireDefined(
          reading.syntaxErrors[index],
          'a grammar reading lacks a text it was asked',
        ),
      };
    }),
  };
};

// Why: a text is read in the grammar whose tree holds the fewest syntax errors, the first among equals, and a query
// that does not load there marks nothing (MODEL, Marker, tree-sitter).
const decideTreeRun = (
  query: TreeQuery,
  readings: readonly (QueryReading | undefined)[],
): TreeRun => {
  const missingGrammars = query.grammars.filter((_, index) => readings[index] === undefined);
  const installed = readings.filter((reading): reading is QueryReading => reading !== undefined);
  const isRunnable =
    installed.length === query.grammars.length &&
    installed.some((reading) => reading.isQueryLoaded);

  const decide = (index: number): FixtureOutcome => {
    if (!isRunnable) {
      return FixtureOutcome.Error;
    }

    // Why: each grammar reads every fixture, so each slice holds one grammar's reading of the text at the index.
    const best = installed
      .flatMap(({ texts }) => texts.slice(index, index + 1))
      .reduce((chosen, each) => (each.syntaxErrors < chosen.syntaxErrors ? each : chosen));

    return best.isMarked ? FixtureOutcome.Marked : FixtureOutcome.Unmarked;
  };

  const outcomes = listFixtures(query).map((_, index) => decide(index));

  return {
    missingGrammars,
    negatives: outcomes.slice(query.positives.length),
    positives: outcomes.slice(0, query.positives.length),
  };
};

/** Decides each query's run, by its marker, from what each grammar it names answered of the question asked of it. */
const decideTreeRuns = (
  queries: readonly TreeQuery[],
  questions: readonly GrammarQuestion[],
  readings: readonly GrammarReading[],
): ReadonlyMap<string, TreeRun> => {
  const asked = new Map(
    questions.map((question, at) => [
      question.grammar,
      {
        indexes: new Map(
          question.texts.map((text, index) => [
            text,
            index,
          ]),
        ),
        queries: question.queries,
        reading: readings[at],
      },
    ]),
  );

  return new Map(
    queries.map((query) => [
      query.marker,
      decideTreeRun(
        query,
        query.grammars.map((grammar) => {
          const each = asked.get(grammar);

          return each?.reading?.status === GrammarStatus.Installed
            ? readQuery(each, each.reading, query)
            : undefined;
        }),
      ),
    ]),
  );
};

const TreeQuery = {
  decideRuns: decideTreeRuns,
  listGrammarQuestions,
  withTexts: (query: TreeQuery, texts: readonly string[]): TreeQuery => ({
    ...query,
    negatives: [],
    positives: texts,
  }),
};

const checkIsSyntaxError = (error: unknown): boolean => error instanceof SyntaxError;

const RegexMarker = {
  marks: (rendered: string, text: string): boolean | undefined =>
    buildRefusable(() => new RegExp(rendered, 'm'), checkIsSyntaxError)?.test(text),
};

export type { GrammarQuestion, GrammarReading, TreeRun };
export { FixtureOutcome, GrammarStatus, RegexMarker, TreeQuery };
