import { describe, expect, it } from 'bun:test';

import { buildMap, buildReadBook } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildRule,
  buildVocabulary,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { writeVariable } from '../../../document/value-objects';
import {
  markBook,
  markFiles,
  pythonUnit,
} from '../../../marker/services/__tests__/unit-marking.fixtures';
import type { ValuesInForce } from '../../../parameter/value-objects';
import { ParameterStatus, ValueKind } from '../../../parameter/value-objects';
import { PartKind } from '../../value-objects';
import type { Statement, StatementsReading } from '../statement-reading.service';
import { readStatements, StatementStatus } from '../statement-reading.service';

interface StatementReading {
  readonly rule: string;
  readonly unit: StatementsReading['unit'];
}

const readStatement = (
  books: Parameters<typeof readStatements>[0],
  { rule, unit }: StatementReading,
): readonly Statement[] =>
  readStatements(books, {
    rules: [
      rule,
    ],
    unit,
  });

const library = [
  markBook,
];

const buildThing = (id: string): ReturnType<typeof buildMap> =>
  buildMap({
    admitted: [
      'thing',
    ],
    definition: `A **${id}** is a thing.`,
    id,
    'kind-of': undefined,
    'part-of': [],
    preferred: id,
    with: [],
  });

const pythonBook = buildReadBook('mark', {
  ...markFiles,
  'languages/@python/_code/rules/thing-kept.md': buildRule({
    concept: 'code',
    level: 'must',
    statement: `Every **thing** is kept by \`${writeVariable('parameter.width')}\`.`,
  }),
  'languages/@python/_code/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildThing('zeta'),
      buildThing('alpha'),
    ],
  }),
});

const buildWidth = (number: number): ValuesInForce => ({
  status: ParameterStatus.Known,
  values: [
    {
      kind: ValueKind.Number,
      number,
    },
  ],
});

const buildKept = (width: ValuesInForce): Statement => ({
  demand: [
    {
      kind: PartKind.Text,
      text: 'Every ',
    },
    {
      concepts: [
        'mark/code',
      ],
      kind: PartKind.Term,
      written: 'code',
    },
    {
      kind: PartKind.Text,
      text: ' is kept under ',
    },
    {
      kind: PartKind.Code,
      parts: [
        {
          inForce: width,
          kind: PartKind.Parameter,
          parameter: 'width',
        },
        {
          kind: PartKind.Text,
          text: '/',
        },
      ],
    },
    {
      kind: PartKind.Text,
      text: ' by ',
    },
    {
      kind: PartKind.Code,
      parts: [
        {
          inForce: width,
          kind: PartKind.Parameter,
          parameter: 'width',
        },
      ],
    },
    {
      kind: PartKind.Text,
      text: '. ',
    },
  ],
  exempt: [
    {
      concepts: [
        'mark/manifest',
      ],
      kind: PartKind.Term,
      written: 'manifest',
    },
    {
      kind: PartKind.Text,
      text: '.',
    },
  ],
  status: StatementStatus.Read,
});

describe('readStatements', () => {
  it.each<{
    readonly condition: string;
    readonly reading: StatementReading;
    readonly statement: Statement;
  }>([
    {
      condition: 'it is read for no file under its own conditions',
      reading: {
        rule: 'mark/code-kept',
        unit: undefined,
      },
      statement: buildKept(buildWidth(8)),
    },
    {
      condition: "it is read in a unit for a file whose place python's value holds in",
      reading: {
        rule: 'mark/code-kept',
        unit: {
          path: 'src/a.py',
          record: pythonUnit,
        },
      },
      statement: buildKept(buildWidth(4)),
    },
    {
      condition: 'it is read in a unit for no file',
      reading: {
        rule: 'mark/code-kept',
        unit: {
          path: undefined,
          record: pythonUnit,
        },
      },
      statement: buildKept(buildWidth(8)),
    },
    {
      condition: 'the unit declares no book that holds the parameter',
      reading: {
        rule: 'mark/code-kept',
        unit: {
          path: undefined,
          record: {
            books: [],
            chapters: [],
            exclude: [],
            name: 'constitution.yaml',
            overrides: [],
          },
        },
      },
      statement: buildKept({
        status: ParameterStatus.Unknown,
      }),
    },
  ])('should read the statement as parts when $condition', ({ reading, statement }) => {
    // Act
    const read = readStatement(library, reading);

    // Assert
    expect(read).toStrictEqual([
      statement,
    ]);
  });

  it('should read a statement that states no exemption as having none', () => {
    // Act
    const read = readStatement(library, {
      rule: 'mark/stop-checked',
      unit: undefined,
    });

    // Assert
    expect(read).toStrictEqual([
      {
        demand: [
          {
            kind: PartKind.Text,
            text: 'Every ',
          },
          {
            concepts: [
              'mark/stop',
            ],
            kind: PartKind.Term,
            written: 'stop',
          },
          {
            kind: PartKind.Text,
            text: ' is checked.',
          },
        ],
        exempt: undefined,
        status: StatementStatus.Read,
      },
    ]);
  });

  it("should read a rule of a chapter under that chapter's conditions, each concept of a term in order", () => {
    // Act
    const read = readStatement(
      [
        pythonBook,
      ],
      {
        rule: 'mark/thing-kept',
        unit: undefined,
      },
    );

    // Assert
    expect(read).toStrictEqual([
      {
        demand: [
          {
            kind: PartKind.Text,
            text: 'Every ',
          },
          {
            concepts: [
              'mark/alpha',
              'mark/zeta',
            ],
            kind: PartKind.Term,
            written: 'thing',
          },
          {
            kind: PartKind.Text,
            text: ' is kept by ',
          },
          {
            kind: PartKind.Code,
            parts: [
              {
                inForce: buildWidth(4),
                kind: PartKind.Parameter,
                parameter: 'width',
              },
            ],
          },
          {
            kind: PartKind.Text,
            text: '.',
          },
        ],
        exempt: undefined,
        status: StatementStatus.Read,
      },
    ]);
  });

  it('should read the statement when the library holds a book of no book record before its own', () => {
    // Act
    const read = readStatement(
      [
        {
          ...markBook,
          book: undefined,
        },
        markBook,
      ],
      {
        rule: 'mark/stop-checked',
        unit: undefined,
      },
    );

    // Assert
    expect(read.map(({ status }) => status)).toStrictEqual([
      StatementStatus.Read,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly rule: string;
  }>([
    {
      condition: 'the book holds no such rule',
      rule: 'mark/ghost',
    },
    {
      condition: 'no book of the library has its book',
      rule: 'ghost/code-kept',
    },
    {
      condition: 'its id names no book',
      rule: 'code-kept',
    },
  ])('should answer unknown when $condition', ({ rule }) => {
    // Act
    const read = readStatement(library, {
      rule,
      unit: undefined,
    });

    // Assert
    expect(read).toStrictEqual([
      {
        status: StatementStatus.Unknown,
      },
    ]);
  });

  it('should read each rule asked, in its order, when one read asks several of one book', () => {
    // Act
    const read = readStatements(library, {
      rules: [
        'mark/code-kept',
        'mark/ghost',
        'mark/code-kept',
      ],
      unit: {
        path: 'src/a.py',
        record: pythonUnit,
      },
    });

    // Assert
    expect(read).toStrictEqual([
      buildKept(buildWidth(4)),
      {
        status: StatementStatus.Unknown,
      },
      buildKept(buildWidth(4)),
    ]);
  });

  it('should read no statement when no rule is asked', () => {
    // Act
    const read = readStatements(library, {
      rules: [],
      unit: undefined,
    });

    // Assert
    expect(read).toStrictEqual([]);
  });
});
