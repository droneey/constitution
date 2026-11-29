import { describe, expect, it } from 'bun:test';

import { writeVariable } from '../../../document/value-objects';
import {
  blankMarks,
  blankSpans,
  listBoldTerms,
  listCodeSpans,
  listParameterReads,
  listStatementSpans,
  PartKind,
  removeBold,
  removeCode,
  removeParameterReads,
  splitExempt,
} from '../statement-marks.value-object';

const maxLines = writeVariable('parameter.max-lines');

const stdWidth = writeVariable('parameter.std/width');

describe('removeCode', () => {
  it.each<{
    readonly condition: string;
    readonly removed: string;
    readonly text: string;
  }>([
    {
      condition: 'when the text holds code spans',
      removed: 'Name it   or  .',
      text: 'Name it `x.ts` or `y`.',
    },
    {
      condition: 'when the text holds none',
      removed: 'Name it so.',
      text: 'Name it so.',
    },
  ])('should put a space where each code span stood $condition', ({ removed, text }) => {
    // Act
    const kept = removeCode(text);

    // Assert
    expect(kept).toBe(removed);
  });
});

describe('removeParameterReads', () => {
  it.each<{
    readonly condition: string;
    readonly removed: string;
    readonly text: string;
  }>([
    {
      condition: 'when the text reads parameters',
      removed: 'At most   lines of  .',
      text: `At most ${maxLines} lines of ${stdWidth}.`,
    },
    {
      condition: 'when the text reads none',
      removed: 'At most four lines.',
      text: 'At most four lines.',
    },
  ])('should put a space where each parameter read stood $condition', ({ removed, text }) => {
    // Act
    const kept = removeParameterReads(text);

    // Assert
    expect(kept).toBe(removed);
  });
});

describe('blankSpans', () => {
  it.each<{
    readonly blanked: string;
    readonly condition: string;
    readonly spans: readonly {
      readonly end: number;
      readonly start: number;
    }[];
  }>([
    {
      blanked: 'a          and a        ',
      condition: 'when spans are given',
      spans: [
        {
          end: 10,
          start: 2,
        },
        {
          end: 24,
          start: 17,
        },
      ],
    },
    {
      blanked: 'a **rule** and a **law**',
      condition: 'when none is given',
      spans: [],
    },
  ])('should blank each span, keeping the length of the text, $condition', ({ blanked, spans }) => {
    // Act
    const kept = blankSpans('a **rule** and a **law**', spans);

    // Assert
    expect(kept).toBe(blanked);
  });
});

describe('blankMarks', () => {
  it.each<{
    readonly blanked: string;
    readonly condition: string;
    readonly text: string;
  }>([
    {
      blanked: 'A **rule** of        words.',
      condition: 'when it holds a code span',
      text: 'A **rule** of `code` words.',
    },
    {
      blanked: 'A **rule** holds                        words.',
      condition: 'when it reads a parameter',
      text: `A **rule** holds ${maxLines} words.`,
    },
  ])('should blank each mark, keeping the length of the text, $condition', ({ blanked, text }) => {
    // Act
    const kept = blankMarks(text);

    // Assert
    expect(kept).toBe(blanked);
  });
});

describe('listBoldTerms', () => {
  it('should list each bold term with its place, none that a code span holds', () => {
    // Act
    const terms = listBoldTerms('A **rule** and `**not**` a **rule file**.');

    // Assert
    expect(terms).toStrictEqual([
      {
        end: 10,
        start: 2,
        words: 'rule',
      },
      {
        end: 40,
        start: 27,
        words: 'rule file',
      },
    ]);
  });
});

describe('listCodeSpans', () => {
  it('should list each code span trimmed, once, none that is blank', () => {
    // Act
    const spans = listCodeSpans('Use ` x.ts `, `x.ts`, `  ` and `y`.');

    // Assert
    expect(spans).toStrictEqual(
      new Set([
        'x.ts',
        'y',
      ]),
    );
  });
});

describe('listParameterReads', () => {
  it('should list the id of each parameter the text reads, once', () => {
    // Act
    const reads = listParameterReads(
      `${maxLines}, ${stdWidth} and ${maxLines}, not ${writeVariable('marker.x')}.`,
    );

    // Assert
    expect(reads).toStrictEqual(
      new Set([
        'max-lines',
        'std/width',
      ]),
    );
  });
});

describe('splitExempt', () => {
  it.each<{
    readonly condition: string;
    readonly demand: string;
    readonly exempt: string | undefined;
    readonly statement: string;
  }>([
    {
      condition: 'when it states an exemption',
      demand: 'Keep it short. ',
      exempt: 'a generated file.',
      statement: 'Keep it short. Exempt:  a generated file.',
    },
    {
      condition: 'when a code span holds the mark',
      demand: 'Hold no `Exempt: true`. ',
      exempt: '**test files**.',
      statement: 'Hold no `Exempt: true`. Exempt: **test files**.',
    },
    {
      condition: 'when the mark is written in lower case',
      demand: 'Hold no exempt: flag.',
      exempt: undefined,
      statement: 'Hold no exempt: flag.',
    },
    {
      condition: 'when it states none',
      demand: 'Keep it short.',
      exempt: undefined,
      statement: 'Keep it short.',
    },
  ])('should split a statement at its exemptions $condition', ({ demand, exempt, statement }) => {
    // Act
    const parts = splitExempt(statement);

    // Assert
    expect(parts).toStrictEqual({
      demand,
      exempt,
    });
  });
});

describe('removeBold', () => {
  it('should keep the words of each bold term and drop its marks', () => {
    // Act
    const plain = removeBold('**rule**/**level**');

    // Assert
    expect(plain).toBe('rule/level');
  });
});

describe('listStatementSpans', () => {
  it.each<{
    readonly condition: string;
    readonly spans: ReturnType<typeof listStatementSpans>;
    readonly statement: string;
  }>([
    {
      condition:
        'its demand holds a term, a parameter, a code span reading one, and braces of its own',
      spans: {
        demand: [
          {
            kind: PartKind.Text,
            text: 'No ',
          },
          {
            kind: PartKind.Term,
            start: 3,
            written: 'module',
          },
          {
            kind: PartKind.Text,
            text: ' under ',
          },
          {
            kind: PartKind.Code,
            parts: [
              {
                kind: PartKind.Parameter,
                parameter: 'max-lines',
              },
              {
                kind: PartKind.Text,
                text: '/{name}',
              },
            ],
          },
          {
            kind: PartKind.Text,
            text: ' holds ',
          },
          {
            kind: PartKind.Parameter,
            parameter: 'std/width',
          },
          {
            kind: PartKind.Text,
            text: ' {lines}.',
          },
        ],
        exempt: undefined,
      },
      statement: `No **module** under \`${maxLines}/{name}\` holds ${stdWidth} {lines}.`,
    },
    {
      condition: 'it states an exemption, and a term holds a code span',
      spans: {
        demand: [
          {
            kind: PartKind.Term,
            start: 0,
            written: 'Rules',
          },
          {
            kind: PartKind.Text,
            text: ' are short. ',
          },
        ],
        exempt: [
          {
            kind: PartKind.Term,
            start: 29,
            written: 'a `gen` file',
          },
        ],
      },
      statement: '**Rules** are short. Exempt: **a `gen` file**',
    },
    {
      condition: 'it holds no mark',
      spans: {
        demand: [
          {
            kind: PartKind.Text,
            text: 'Keep it short.',
          },
        ],
        exempt: undefined,
      },
      statement: 'Keep it short.',
    },
    {
      condition: 'a code span follows a term at once',
      spans: {
        demand: [
          {
            kind: PartKind.Term,
            start: 0,
            written: 'spoon',
          },
          {
            kind: PartKind.Code,
            parts: [
              {
                kind: PartKind.Text,
                text: 'x',
              },
            ],
          },
        ],
        exempt: undefined,
      },
      statement: '**spoon**`x`',
    },
  ])('should cut a statement into its parts when $condition', ({ spans, statement }) => {
    // Act
    const cut = listStatementSpans(statement);

    // Assert
    expect(cut).toStrictEqual(spans);
  });
});
