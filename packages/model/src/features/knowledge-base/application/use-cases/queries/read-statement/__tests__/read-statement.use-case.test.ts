import { describe, expect, it } from 'bun:test';

import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  buildRefusal,
  markLibrary,
  unreadableDeclaration,
} from '../../../__tests__/books.fixtures';
import { buildCodeKept } from '../../../__tests__/statements.fixtures';
import { InputProblemCode } from '../../../shared/parse-chapters';
import { createReadStatement } from '../read-statement.use-case';

const readStatement = createReadStatement(markLibrary.ports);

const markBook = buildBook('mark', markLibrary);

describe('createReadStatement', () => {
  it.each([
    {
      book: markBook,
      condition: 'no unit is given',
      unit: undefined,
      width: 8,
    },
    {
      book: markBook,
      condition: 'a unit reads it for a file',
      unit: {
        declaration: buildDeclaration('python'),
        path: 'src/a.py',
      },
      width: 4,
    },
    {
      book: buildBookAt('mark', markLibrary),
      condition: 'the unit names its book by the path it was found at',
      unit: {
        declaration: buildDeclaration('python-at'),
        path: 'src/a.py',
      },
      width: 4,
    },
  ])(
    'should read a statement with its values in force when $condition',
    ({ book, unit, width }) => {
      // Act
      const statement = readStatement({
        library: [
          book,
        ],
        rule: 'mark/code-kept',
        unit,
      });

      // Assert
      expect(statement).toStrictEqual(buildCodeKept(width));
    },
  );

  it("should refuse a unit's declaration whose text it cannot read", () => {
    // Act
    const answer = readStatement({
      library: [
        markBook,
      ],
      rule: 'mark/code-kept',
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
