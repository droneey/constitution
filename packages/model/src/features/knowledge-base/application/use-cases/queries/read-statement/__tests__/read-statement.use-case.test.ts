import { describe, expect, it } from 'bun:test';

import { ParameterStatus, ValueKind } from '../../../../../domain/parameter/value-objects';
import type { Statement } from '../../../../../domain/statement/services';
import { StatementStatus } from '../../../../../domain/statement/services';
import { PartKind } from '../../../../../domain/statement/value-objects';
import { bookIn, declarationOf, markLibrary } from '../../../__tests__/books.fixtures';
import { InputProblemCode } from '../../../shared/parse-chapters';
import { createReadStatement } from '../read-statement.use-case';

const readStatement = createReadStatement(markLibrary.ports);

const statementOf = (width: number): Statement => ({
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
          inForce: {
            status: ParameterStatus.Known,
            values: [
              {
                kind: ValueKind.Number,
                number: width,
              },
            ],
          },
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
      inForce: {
        status: ParameterStatus.Known,
        values: [
          {
            kind: ValueKind.Number,
            number: width,
          },
        ],
      },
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

describe('createReadStatement', () => {
  it.each([
    {
      condition: 'no unit is given',
      unit: undefined,
      width: 8,
    },
    {
      condition: 'a unit reads it for a file',
      unit: {
        declaration: declarationOf('python'),
        path: 'src/a.py',
      },
      width: 4,
    },
  ])('should read a statement with its values in force when $condition', ({ unit, width }) => {
    // Act
    const statement = readStatement({
      library: [
        bookIn(markLibrary, 'mark'),
      ],
      rule: 'mark/code-kept',
      unit,
    });

    // Assert
    expect(statement).toStrictEqual(statementOf(width));
  });

  it("should refuse a unit's declaration whose text it cannot read", () => {
    // Act
    const answer = readStatement({
      library: [
        bookIn(markLibrary, 'mark'),
      ],
      rule: 'mark/code-kept',
      unit: {
        declaration: {
          name: 'constitution.yaml',
          text: 'books: [mark/_code',
        },
        path: undefined,
      },
    });

    // Assert
    expect(answer).toStrictEqual({
      isParsed: false,
      problems: [
        {
          path: 'unit.declaration',
          problem: InputProblemCode.DeclarationUnreadable,
        },
      ],
    });
  });
});
