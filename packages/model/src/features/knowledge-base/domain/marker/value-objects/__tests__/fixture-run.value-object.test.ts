import { describe, expect, it } from 'bun:test';

import { FindingReason } from '../../../finding/value-objects';
import type { GrammarQuestion, GrammarReading, TreeRun } from '../fixture-run.value-object';
import { FixtureOutcome, GrammarStatus, RegexMarker, TreeQuery } from '../fixture-run.value-object';

const query = {
  grammars: [
    'typescript',
    'tsx',
  ],
  marker: 'fork.assertion',
  negatives: [
    'const card = <Card>{title}</Card>;',
  ],
  positives: [
    'const order = <Order>payload;',
  ],
  query: '(type_assertion)',
};

const buildRead = (
  marks: readonly boolean[] | undefined,
  syntaxErrors: readonly number[],
): GrammarReading => ({
  queries: [
    marks,
  ],
  status: GrammarStatus.Read,
  syntaxErrors,
});

const wasm = new Uint8Array();

const brought = new Map(
  [
    'typescript',
    'tsx',
  ].map((grammar) => [
    grammar,
    {
      wasm,
    },
  ]),
);

describe('TreeQuery.listGrammarQuestions', () => {
  it('should ask each grammar once, with every query that names it and every fixture, each once, positives first, and its file, and leave out one no book brings', () => {
    // Act
    const questions = TreeQuery.listGrammarQuestions(
      [
        query,
        {
          ...query,
          grammars: [
            'typescript',
          ],
          marker: 'fork.any',
          negatives: [],
          query: '(identifier)',
        },
      ],
      brought,
    );

    // Assert
    expect(questions).toStrictEqual([
      {
        grammar: 'typescript',
        queries: [
          '(type_assertion)',
          '(identifier)',
        ],
        texts: [
          'const order = <Order>payload;',
          'const card = <Card>{title}</Card>;',
        ],
        wasm,
      },
      {
        grammar: 'tsx',
        queries: [
          '(type_assertion)',
        ],
        texts: [
          'const order = <Order>payload;',
          'const card = <Card>{title}</Card>;',
        ],
        wasm,
      },
    ]);
  });
});

const questions = TreeQuery.listGrammarQuestions(
  [
    query,
  ],
  brought,
);

const clean = buildRead(
  [
    true,
    false,
  ],
  [
    0,
    0,
  ],
);

const unloaded = buildRead(
  undefined,
  [
    0,
    0,
  ],
);

const notRun = {
  negatives: [
    FixtureOutcome.Error,
  ],
  positives: [
    FixtureOutcome.Error,
  ],
};

describe('TreeQuery.decideRuns', () => {
  it.each<{
    readonly asked: readonly GrammarQuestion[];
    readonly behaviour: string;
    readonly condition: string;
    readonly readings: readonly GrammarReading[];
    readonly run: TreeRun;
  }>([
    {
      asked: questions,
      behaviour: 'fail every fixture and list no grammar missing',
      condition: 'a grammar is refused',
      readings: [
        clean,
        {
          refusal: FindingReason.GrammarNotWasm,
          status: GrammarStatus.Refused,
        },
      ],
      run: {
        ...notRun,
        missingGrammars: [],
      },
    },
    {
      asked: questions,
      behaviour: 'take a grammar as missing',
      condition: 'it has no reading',
      readings: [
        clean,
      ],
      run: {
        ...notRun,
        missingGrammars: [
          'tsx',
        ],
      },
    },
    {
      asked: TreeQuery.listGrammarQuestions(
        [
          {
            ...query,
            grammars: [
              'typescript',
            ],
          },
        ],
        brought,
      ),
      behaviour: 'list the grammar missing and fail every fixture',
      condition: 'no book brings a grammar, so it was asked of none',
      readings: [
        clean,
      ],
      run: {
        ...notRun,
        missingGrammars: [
          'tsx',
        ],
      },
    },
    {
      asked: questions,
      behaviour: 'fail every fixture',
      condition: 'no grammar loads the query',
      readings: [
        unloaded,
        unloaded,
      ],
      run: {
        ...notRun,
        missingGrammars: [],
      },
    },
    {
      asked: questions,
      behaviour:
        'read each text in the grammar that parses it with the fewest errors, the first among equals',
      condition: 'the grammars parse the texts with different numbers of errors',
      readings: [
        buildRead(
          [
            true,
            true,
          ],
          [
            0,
            2,
          ],
        ),
        unloaded,
      ],
      run: {
        missingGrammars: [],
        negatives: [
          FixtureOutcome.Unmarked,
        ],
        positives: [
          FixtureOutcome.Marked,
        ],
      },
    },
  ])('should $behaviour when $condition', ({ asked, readings, run }) => {
    // Act
    const decided = TreeQuery.decideRuns(
      [
        query,
      ],
      asked,
      readings,
    );

    // Assert
    expect(decided).toStrictEqual(
      new Map([
        [
          'fork.assertion',
          run,
        ],
      ]),
    );
  });

  it.each<{
    readonly asked: readonly GrammarQuestion[];
    readonly condition: string;
    readonly reading: GrammarReading;
  }>([
    {
      asked: questions,
      condition: 'an installed grammar answers no reading of a text',
      reading: buildRead([], []),
    },
    {
      asked: TreeQuery.listGrammarQuestions(
        [
          {
            ...query,
            negatives: [],
          },
        ],
        brought,
      ),
      condition: "a grammar was asked a question that lacks one of the query's texts",
      reading: clean,
    },
  ])('should fail as a defect when $condition', ({ asked, reading }) => {
    // Act
    const decide = (): ReadonlyMap<string, TreeRun> =>
      TreeQuery.decideRuns(
        [
          query,
        ],
        asked,
        [
          reading,
          reading,
        ],
      );

    // Assert
    expect(decide).toThrow(Error);
  });
});

describe('RegexMarker.checkMarks', () => {
  it.each([
    {
      condition: 'its `^` holds at a later line',
      isMarked: true,
      regex: '^id:',
    },
    {
      condition: 'it holds nowhere in the text',
      isMarked: false,
      regex: '^name:',
    },
    {
      condition: 'it does not compile',
      isMarked: undefined,
      regex: '(',
    },
  ])('should answer $isMarked for $regex when $condition', ({ isMarked, regex }) => {
    // Act
    const marked = RegexMarker.checkMarks({
      pattern: regex,
      text: 'kind: rule\nid: a',
    });

    // Assert
    expect(marked).toBe(isMarked);
  });
});
