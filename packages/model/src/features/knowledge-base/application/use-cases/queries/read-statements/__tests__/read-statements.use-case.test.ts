import { describe, expect, it } from 'bun:test';

import { StatementStatus } from '../../../../../domain/statement/services';
import {
  buildBook,
  buildDeclaration,
  buildRefusal,
  markLibrary,
  unreadableDeclaration,
} from '../../../__tests__/books.fixtures';
import { buildCodeKept } from '../../../__tests__/statements.fixtures';
import { InputProblemCode } from '../../../shared/parse-chapters';
import { createReadStatements } from '../read-statements.use-case';

const readStatements = createReadStatements(markLibrary.ports);

const library = [
  buildBook('mark', markLibrary),
];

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
        buildCodeKept(width),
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
        declaration: unreadableDeclaration,
        path: undefined,
      },
    });

    // Assert
    expect(answer).toStrictEqual(
      buildRefusal('unit.declaration', InputProblemCode.DeclarationUnreadable),
    );
  });
});
