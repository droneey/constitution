import { describe, expect, it } from 'bun:test';

import type { InlineSpan, StatementSpan } from '../statement-marks.value-object';
import {
  listBareParameterReads,
  listBoldTerms,
  listCodeSpans,
  listParameterReads,
  listStatementSpans,
  maskCode,
  maskSpans,
  PartKind,
  removeBold,
  removeCode,
  splitExempt,
} from '../statement-marks.value-object';
import { buildCodePart, buildTextPart } from './statement-parts.fixtures';

const MAX_LINES = `\${parameter.max-lines}`;

const STD_WIDTH = `\${parameter.std/width}`;

describe('removeCode', () => {
  it('should put a space where each code span stood', () => {
    // Act
    const kept = removeCode('Use `x.ts` or `y`.');

    // Assert
    expect(kept).toBe('Use   or  .');
  });
});

describe('maskSpans', () => {
  it.each([
    {
      blanked: 'a          and a        ',
      condition: 'spans are given',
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
      condition: 'none is given',
      spans: [],
    },
  ])(
    'should blank each span, keeping the length of the text, when $condition',
    ({ blanked, spans }) => {
      // Act
      const kept = maskSpans('a **rule** and a **law**', spans);

      // Assert
      expect(kept).toBe(blanked);
    },
  );
});

describe('maskCode', () => {
  it('should blank each code span and no parameter outside one, keeping the length of the text', () => {
    // Act
    const kept = maskCode(`A **rule** of \`code\` holds ${MAX_LINES} words.`);

    // Assert
    expect(kept).toBe(`A **rule** of        holds ${MAX_LINES} words.`);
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
      `${MAX_LINES}, ${STD_WIDTH} and ${MAX_LINES}, not \${marker.x}.`,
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

describe('listBareParameterReads', () => {
  it('should list the id of each parameter the text reads outside a code span, once', () => {
    // Act
    const reads = listBareParameterReads(
      `${MAX_LINES}, \`${STD_WIDTH}/\` and ${MAX_LINES}, not \${marker.x}.`,
    );

    // Assert
    expect(reads).toStrictEqual(
      new Set([
        'max-lines',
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

const buildTerm = (written: string, start: number): StatementSpan => ({
  kind: PartKind.Term,
  start,
  written,
});

describe('listStatementSpans', () => {
  it.each<{
    readonly condition: string;
    readonly spans: ReturnType<typeof listStatementSpans>;
    readonly statement: string;
  }>([
    {
      condition:
        'its demand holds a term, a code span reading a parameter, a bare read, and braces of its own',
      spans: {
        demand: [
          buildTextPart('No '),
          buildTerm('module', 3),
          buildTextPart(' under '),
          buildCodePart<InlineSpan>(
            {
              kind: PartKind.Parameter,
              parameter: 'max-lines',
            },
            buildTextPart('/{name}'),
          ),
          buildTextPart(` holds ${STD_WIDTH} {lines}.`),
        ],
        exempt: undefined,
      },
      statement: `No **module** under \`${MAX_LINES}/{name}\` holds ${STD_WIDTH} {lines}.`,
    },
    {
      condition: 'it states an exemption, and a term holds a code span',
      spans: {
        demand: [
          buildTerm('Rules', 0),
          buildTextPart(' are short. '),
        ],
        exempt: [
          buildTerm('a `gen` file', 29),
        ],
      },
      statement: '**Rules** are short. Exempt: **a `gen` file**',
    },
    {
      condition: 'it holds no mark',
      spans: {
        demand: [
          buildTextPart('Keep it short.'),
        ],
        exempt: undefined,
      },
      statement: 'Keep it short.',
    },
    {
      condition: 'a code span follows a term at once',
      spans: {
        demand: [
          buildTerm('spoon', 0),
          buildCodePart(buildTextPart('x')),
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
