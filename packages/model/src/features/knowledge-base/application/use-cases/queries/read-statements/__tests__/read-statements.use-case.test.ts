import { describe, expect, it } from 'bun:test';

import { ParameterStatus, ValueKind } from '../../../../../domain/parameter/value-objects';
import type { Statement } from '../../../../../domain/statement/services';
import { StatementStatus } from '../../../../../domain/statement/services';
import { PartKind } from '../../../../../domain/statement/value-objects';
import { buildDeclaration, markLibrary, requireBook } from '../../../__tests__/books.fixtures';
import { InputProblemCode, InputStatus } from '../../../shared/parse-chapters';
import { createReadStatements } from '../read-statements.use-case';

const readStatements = createReadStatements(markLibrary.ports);

const library = [
  requireBook(markLibrary, 'mark'),
];

const buildStatement = (width: number): Statement => ({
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

describe('createReadStatements', () => {
  it.each([
    {
      condition: 'no unit is given',
      unit: undefined,
      width: 8,
    },
    {
      condition: 'a unit reads them for a file',
      unit: {
        declaration: buildDeclaration('python'),
        path: 'src/a.py',
      },
      width: 4,
    },
  ])(
    'should read each rule asked, in its order, with its values in force when $condition',
    ({ unit, width }) => {
      // Act
      const statements = readStatements({
        library,
        rules: [
          'mark/ghost',
          'mark/code-kept',
        ],
        unit,
      });

      // Assert
      expect(statements).toStrictEqual([
        {
          status: StatementStatus.Unknown,
        },
        buildStatement(width),
      ]);
    },
  );

  it("should refuse a unit's declaration whose text it cannot read", () => {
    // Act
    const answer = readStatements({
      library,
      rules: [
        'mark/code-kept',
      ],
      unit: {
        declaration: {
          name: 'constitution.yaml',
          text: 'books: [mark:code',
        },
        path: undefined,
      },
    });

    // Assert
    expect(answer).toStrictEqual({
      status: InputStatus.Refused,
      problems: [
        {
          path: 'unit.declaration',
          problem: InputProblemCode.DeclarationUnreadable,
        },
      ],
    });
  });
});
