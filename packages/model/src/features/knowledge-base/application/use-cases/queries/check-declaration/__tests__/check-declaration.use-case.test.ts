import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import type { CheckFindings } from '../../../../../domain/check/value-objects';
import { YamlRefusal } from '../../../../../domain/document/value-objects';
import { FindingCode, LawFamily } from '../../../../../domain/finding/value-objects';
import { bookOf, declarationOf, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createCheckDeclaration } from '../check-declaration.use-case';

const checkDeclaration = createCheckDeclaration(fakeLibrary.ports);

describe('createCheckDeclaration', () => {
  it.each<{
    readonly checked: CheckFindings;
    readonly condition: string;
    readonly declaration: string;
    readonly library: readonly BookFiles[];
  }>([
    {
      checked: {
        findings: [],
        notes: [],
      },
      condition: 'when it lists a book of its library and nothing else',
      declaration: 'bare',
      library: [
        bookOf('corp'),
        bookOf('std'),
      ],
    },
    {
      checked: {
        findings: [
          {
            code: FindingCode.ValueUnset,
            detail: [
              'std/keep-retrying',
              'std/owed-limit',
            ],
            family: LawFamily.Values,
            subject: 'python',
          },
        ],
        notes: [],
      },
      condition: 'when it binds a rule that reads a parameter no book sets',
      declaration: 'python',
      library: [
        bookOf('corp'),
        bookOf('std'),
      ],
    },
    {
      checked: {
        findings: [
          {
            code: FindingCode.NamesNothing,
            detail: [
              'declaration',
              'books',
              'std/_code',
            ],
            family: LawFamily.Names,
            subject: 'python',
          },
          {
            code: FindingCode.NamesNothing,
            detail: [
              'declaration',
              'books',
              'std/_style',
            ],
            family: LawFamily.Names,
            subject: 'python',
          },
          {
            code: FindingCode.NamesNothing,
            detail: [
              'declaration',
              'chapters',
              'python',
            ],
            family: LawFamily.Names,
            subject: 'python',
          },
        ],
        notes: [],
      },
      condition: 'when its library lacks the book it lists',
      declaration: 'python',
      library: [
        bookOf('corp'),
      ],
    },
  ])(
    'should check a declaration against the books it lists $condition',
    ({ checked, declaration, library }) => {
      // Act
      const found = checkDeclaration({
        declaration: declarationOf(declaration),
        library,
      });

      // Assert
      expect(found).toStrictEqual(checked);
    },
  );

  it('should find a declaration it cannot decode unreadable, and check no more', () => {
    // Act
    const checked = checkDeclaration({
      declaration: declarationOf('bad'),
      library: [],
    });

    // Assert
    expect(checked).toStrictEqual({
      findings: [
        {
          code: FindingCode.Unreadable,
          detail: [
            YamlRefusal.Unparsable,
          ],
          family: LawFamily.Records,
          subject: 'bad',
        },
      ],
      notes: [],
    });
  });
});
