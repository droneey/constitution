import { describe, expect, it } from 'bun:test';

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

const installedOf = (
  marks: readonly boolean[] | undefined,
  syntaxErrors: readonly number[],
): GrammarReading => ({
  queries: [
    marks,
  ],
  status: GrammarStatus.Installed,
  syntaxErrors,
});

describe('TreeQuery.listGrammarQuestions', () => {
  it('should ask each grammar once, with every query that names it and every fixture, each once, positives first', () => {
    // Act
    const questions = TreeQuery.listGrammarQuestions([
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
    ]);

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
      },
    ]);
  });
});

describe('TreeQuery.decideRuns', () => {
  const questions = TreeQuery.listGrammarQuestions([
    query,
  ]);

  it.each<{
    readonly behaviour: string;
    readonly condition: string;
    readonly readings: readonly GrammarReading[];
    readonly run: TreeRun;
  }>([
    {
      behaviour: 'list the grammar missing and fail every fixture',
      condition: 'a grammar is missing',
      readings: [
        installedOf(
          [
            true,
            false,
          ],
          [
            0,
            0,
          ],
        ),
        {
          status: GrammarStatus.Missing,
        },
      ],
      run: {
        missingGrammars: [
          'tsx',
        ],
        negatives: [
          FixtureOutcome.Error,
        ],
        positives: [
          FixtureOutcome.Error,
        ],
      },
    },
    {
      behaviour: 'take a grammar as missing',
      condition: 'it has no reading',
      readings: [
        installedOf(
          [
            true,
            false,
          ],
          [
            0,
            0,
          ],
        ),
      ],
      run: {
        missingGrammars: [
          'tsx',
        ],
        negatives: [
          FixtureOutcome.Error,
        ],
        positives: [
          FixtureOutcome.Error,
        ],
      },
    },
    {
      behaviour: 'fail every fixture',
      condition: 'no grammar loads the query',
      readings: [
        installedOf(
          undefined,
          [
            0,
            0,
          ],
        ),
        installedOf(
          undefined,
          [
            0,
            0,
          ],
        ),
      ],
      run: {
        missingGrammars: [],
        negatives: [
          FixtureOutcome.Error,
        ],
        positives: [
          FixtureOutcome.Error,
        ],
      },
    },
    {
      behaviour:
        'read each text in the grammar that parses it with the fewest errors, the first among equals',
      condition: 'the grammars parse the texts with different numbers of errors',
      readings: [
        installedOf(
          [
            true,
            true,
          ],
          [
            0,
            2,
          ],
        ),
        installedOf(
          undefined,
          [
            0,
            0,
          ],
        ),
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
  ])('should $behaviour when $condition', ({ readings, run }) => {
    // Act
    const decided = TreeQuery.decideRuns(
      [
        query,
      ],
      questions,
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

  it('should take a grammar as missing when it was asked no question', () => {
    // Act
    const decided = TreeQuery.decideRuns(
      [
        query,
      ],
      TreeQuery.listGrammarQuestions([
        {
          ...query,
          grammars: [
            'typescript',
          ],
        },
      ]),
      [
        installedOf(
          [
            true,
            false,
          ],
          [
            0,
            0,
          ],
        ),
      ],
    );

    // Assert
    expect(decided).toStrictEqual(
      new Map([
        [
          'fork.assertion',
          {
            missingGrammars: [
              'tsx',
            ],
            negatives: [
              FixtureOutcome.Error,
            ],
            positives: [
              FixtureOutcome.Error,
            ],
          },
        ],
      ]),
    );
  });

  it.each<{
    readonly asked: readonly GrammarQuestion[];
    readonly condition: string;
    readonly readings: readonly GrammarReading[];
  }>([
    {
      asked: questions,
      condition: 'an installed grammar answers no reading of a text',
      readings: [
        installedOf([], []),
        installedOf([], []),
      ],
    },
    {
      asked: TreeQuery.listGrammarQuestions([
        {
          ...query,
          negatives: [],
        },
      ]),
      condition: "a grammar was asked a question that lacks one of the query's texts",
      readings: [
        installedOf(
          [
            true,
            false,
          ],
          [
            0,
            0,
          ],
        ),
        installedOf(
          [
            true,
            false,
          ],
          [
            0,
            0,
          ],
        ),
      ],
    },
  ])('should fail as a defect when $condition', ({ asked, readings }) => {
    // Act
    const decide = (): ReadonlyMap<string, TreeRun> =>
      TreeQuery.decideRuns(
        [
          query,
        ],
        asked,
        readings,
      );

    // Assert
    expect(decide).toThrow(Error);
  });
});

describe('TreeQuery.withTexts', () => {
  it("should ask the query over a project's texts in place of its fixtures", () => {
    // Act
    const asked = TreeQuery.withTexts(query, [
      'const total = <Total>sum;',
    ]);

    // Assert
    expect(asked).toStrictEqual({
      ...query,
      negatives: [],
      positives: [
        'const total = <Total>sum;',
      ],
    });
  });
});

describe('RegexMarker.marks', () => {
  it.each<{
    readonly condition: string;
    readonly isMarked: boolean | undefined;
    readonly regex: string;
  }>([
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
    const marked = RegexMarker.marks(regex, 'kind: rule\nid: a');

    // Assert
    expect(marked).toBe(isMarked);
  });
});
