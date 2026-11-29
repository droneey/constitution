import { describe, expect, it } from 'bun:test';

import { mapOf, readBookOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { ruleOf, vocabularyOf } from '../../../book/value-objects/__tests__/std-book.fixtures';
import { writeVariable } from '../../../document/value-objects';
import {
  markBook,
  markFiles,
  pythonUnit,
} from '../../../marker/services/__tests__/unit-marking.fixtures';
import type { ValuesInForce } from '../../../parameter/value-objects';
import { ParameterStatus, ValueKind } from '../../../parameter/value-objects';
import { PartKind } from '../../value-objects';
import type { Statement } from '../statement-reading.service';
import { readStatement, StatementStatus } from '../statement-reading.service';

const library = [
  markBook,
];

const thingOf = (id: string): ReturnType<typeof mapOf> =>
  mapOf({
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

// Why: a rule of python's chapter reads under python's conditions, and its term names two concepts, the later first.
const pythonBook = readBookOf('mark', {
  ...markFiles,
  'languages/@python/_code/rules/thing-kept.md': ruleOf({
    concept: 'code',
    level: 'must',
    statement: `Every **thing** is kept by ${writeVariable('parameter.width')}.`,
  }),
  'languages/@python/_code/vocabulary.yaml': vocabularyOf({
    concepts: [
      thingOf('zeta'),
      thingOf('alpha'),
    ],
  }),
});

const widthOf = (number: number): ValuesInForce => ({
  status: ParameterStatus.Known,
  values: [
    {
      kind: ValueKind.Number,
      number,
    },
  ],
});

const keptOf = (width: ValuesInForce): Statement => ({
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
      inForce: width,
      kind: PartKind.Parameter,
      parameter: 'width',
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

describe('readStatement', () => {
  it.each<{
    readonly condition: string;
    readonly reading: Parameters<typeof readStatement>[1];
    readonly statement: Statement;
  }>([
    {
      condition: 'it is read for no file under its own conditions',
      reading: {
        rule: 'mark/code-kept',
        unit: undefined,
      },
      statement: keptOf(widthOf(8)),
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
      statement: keptOf(widthOf(4)),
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
      statement: keptOf(widthOf(8)),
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
            data: [],
            name: 'constitution.yaml',
            overrides: [],
          },
        },
      },
      statement: keptOf({
        status: ParameterStatus.Unknown,
      }),
    },
  ])('should read the statement as parts when $condition', ({ reading, statement }) => {
    // Act
    const read = readStatement(library, reading);

    // Assert
    expect(read).toStrictEqual(statement);
  });

  it('should read a statement that states no exemption as having none', () => {
    // Act
    const read = readStatement(library, {
      rule: 'mark/stop-checked',
      unit: undefined,
    });

    // Assert
    expect(read).toStrictEqual({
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
    });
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
    expect(read).toStrictEqual({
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
          inForce: widthOf(4),
          kind: PartKind.Parameter,
          parameter: 'width',
        },
        {
          kind: PartKind.Text,
          text: '.',
        },
      ],
      exempt: undefined,
      status: StatementStatus.Read,
    });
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
    expect(read.status).toBe(StatementStatus.Read);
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
    expect(read).toStrictEqual({
      status: StatementStatus.Unknown,
    });
  });
});
