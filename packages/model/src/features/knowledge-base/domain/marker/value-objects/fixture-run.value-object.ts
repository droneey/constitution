import type { FindingReason } from '../../finding/value-objects';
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
 * What `SyntaxTrees` is asked: a grammar by its name and the bytes of its `.wasm` file,
 * none where the file could not be read,
 * the tree-sitter queries to run in it,
 * and the texts to read in it, each text parsed once for all the queries.
 */
interface GrammarQuestion {
  readonly grammar: string;
  readonly queries: readonly string[];
  readonly texts: readonly string[];
  readonly wasm: Uint8Array | undefined;
}

/** Whether the parser reads a grammar `SyntaxTrees` is asked of. */
enum GrammarStatus {
  Read = 'read',
  Refused = 'refused',
}

/**
 * Why a grammar a book brings is refused: its file could not be read, or is no WebAssembly module;
 * it holds no language, or asks for more than a parser needs;
 * or the parser does not read it, or fails as it reads a text by it.
 */
type GrammarRefusal =
  | FindingReason.GrammarIncompatible
  | FindingReason.GrammarNotAlone
  | FindingReason.GrammarNotWasm
  | FindingReason.GrammarUnread;

/**
 * What `SyntaxTrees` answers of a grammar: refused, with why;
 * or read, with how many syntax errors each text's tree holds, in the question's order,
 * and for each query in its order whether it marked each text, none where it did not load.
 */
type GrammarReading =
  | {
      readonly refusal: GrammarRefusal;
      readonly status: GrammarStatus.Refused;
    }
  | {
      readonly queries: readonly (readonly boolean[] | undefined)[];
      readonly status: GrammarStatus.Read;
      readonly syntaxErrors: readonly number[];
    };

interface QueryReading {
  readonly isLoaded: boolean;
  readonly status: GrammarStatus.Read;
  readonly texts: readonly {
    readonly isMarked: boolean;
    readonly syntaxErrors: number;
  }[];
}

type RefusedReading = Extract<
  GrammarReading,
  {
    readonly status: GrammarStatus.Refused;
  }
>;

type GrammarRun = QueryReading | RefusedReading | undefined;

interface TreeRun {
  readonly missingGrammars: readonly string[];
  readonly negatives: readonly FixtureOutcome[];
  readonly positives: readonly FixtureOutcome[];
}

const listFixtures = (query: TreeQuery): readonly string[] => [
  ...query.positives,
  ...query.negatives,
];

interface BroughtGrammar {
  readonly wasm: Uint8Array | undefined;
}

const listGrammarQuestions = (
  queries: readonly TreeQuery[],
  brought: ReadonlyMap<string, BroughtGrammar>,
): readonly GrammarQuestion[] =>
  [
    ...new Set(queries.flatMap(({ grammars }) => grammars)),
  ].flatMap((grammar) => {
    const found = brought.get(grammar);

    if (found === undefined) {
      return [];
    }

    const asking = queries.filter(({ grammars }) => grammars.includes(grammar));

    return [
      {
        grammar,
        queries: [
          ...new Set(asking.map(({ query }) => query)),
        ],
        texts: [
          ...new Set(asking.flatMap(listFixtures)),
        ],
        wasm: found.wasm,
      },
    ];
  });

// Why: the port answers a text for each text it is asked, in order,
// so a reading without one is a defect.
const readQuery = (
  question: {
    readonly indexes: ReadonlyMap<string, number>;
    readonly queries: readonly string[];
  },
  reading: Extract<
    GrammarReading,
    {
      readonly status: GrammarStatus.Read;
    }
  >,
  query: TreeQuery,
): QueryReading => {
  const marks = reading.queries[question.queries.indexOf(query.query)];

  return {
    isLoaded: marks !== undefined,
    status: GrammarStatus.Read,
    texts: listFixtures(query).map((text) => {
      const index = question.indexes.get(text) ?? -1;

      return {
        isMarked: marks?.[index] === true,
        syntaxErrors: requireDefined(
          reading.syntaxErrors[index],
          // Stryker disable next-line StringLiteral: the message only a person reads
          'a grammar reading lacks a text it was asked',
        ),
      };
    }),
  };
};

// Why: a text is read in the grammar whose tree holds the fewest syntax errors,
// the first among equals, and a query that does not load there marks nothing.
const decideTreeRun = (query: TreeQuery, readings: readonly GrammarRun[]): TreeRun => {
  const missingGrammars = query.grammars.filter((_, index) => readings[index] === undefined);
  const read = readings.filter((reading) => reading?.status === GrammarStatus.Read);
  const isRunnable =
    read.length === query.grammars.length && read.some((reading) => reading.isLoaded);

  const decide = (index: number): FixtureOutcome => {
    if (!isRunnable) {
      return FixtureOutcome.Error;
    }

    // Why: each grammar reads every fixture,
    // so each slice holds one grammar's reading of the text at the index.
    const best = read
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

          return each?.reading?.status === GrammarStatus.Read
            ? readQuery(each, each.reading, query)
            : each?.reading;
        }),
      ),
    ]),
  );
};

const TreeQuery = {
  decideRuns: decideTreeRuns,
  listGrammarQuestions,
  replaceTexts: (query: TreeQuery, texts: readonly string[]): TreeQuery => ({
    ...query,
    negatives: [],
    positives: texts,
  }),
};

const checkIsSyntaxError = (error: unknown): boolean => error instanceof SyntaxError;

interface RegexMarking {
  readonly pattern: string;
  readonly text: string;
}

const RegexMarker = {
  checkMarks: ({ pattern, text }: RegexMarking): boolean | undefined =>
    buildRefusable(() => new RegExp(pattern, 'm'), checkIsSyntaxError)?.test(text),
};

export type { BroughtGrammar, GrammarQuestion, GrammarReading, GrammarRefusal, TreeRun };
export { FixtureOutcome, GrammarStatus, RegexMarker, TreeQuery };
