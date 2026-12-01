import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import type { CheckFindings } from '../../../../../domain/check/value-objects';
import { YamlRefusal } from '../../../../../domain/document/value-objects';
import { FindingCode, LawFamily } from '../../../../../domain/finding/value-objects';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  fakeLibrary,
} from '../../../__tests__/books.fixtures';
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
      condition: 'when it lists a book of its library and nothing else, beside a book with no id',
      declaration: 'bare',
      library: [
        buildBook('broken'),
        buildBook('corp'),
        buildBook('std'),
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
        buildBook('corp'),
        buildBook('std'),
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
              'std:code',
            ],
            family: LawFamily.Names,
            subject: 'python',
          },
          {
            code: FindingCode.NamesNothing,
            detail: [
              'declaration',
              'books',
              'std:style',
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
        buildBook('corp'),
      ],
    },
  ])(
    'should check a declaration against the books it lists $condition',
    ({ checked, declaration, library }) => {
      // Act
      const found = checkDeclaration({
        declaration: buildDeclaration(declaration),
        library,
      });

      // Assert
      expect(found).toStrictEqual(checked);
    },
  );

  it('should find a declaration it cannot decode unreadable, and check no more', () => {
    // Act
    const checked = checkDeclaration({
      declaration: buildDeclaration('bad'),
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

  it('should check a unit that names its books by the paths they were found at as one that names them by id', () => {
    // Act
    const checked = checkDeclaration({
      declaration: buildDeclaration('python-at'),
      library: [
        buildBookAt('corp', './node_modules/corp'),
        buildBookAt('std', './node_modules/std'),
      ],
    });

    // Assert
    expect(checked).toStrictEqual({
      findings: [
        {
          code: FindingCode.ValueUnset,
          detail: [
            'std/keep-retrying',
            'std/owed-limit',
          ],
          family: LawFamily.Values,
          subject: 'python-at',
        },
      ],
      notes: [],
    });
  });

  it('should find a book its library holds twice, and a path no book was found at, as the unit wrote it', () => {
    // Act
    const checked = checkDeclaration({
      declaration: buildDeclaration('found'),
      library: [
        buildBookAt('corp', './node_modules/corp'),
        buildBookAt('std', './node_modules/std'),
        buildBook('std'),
      ],
    });

    // Assert
    expect(checked.findings.slice(0, 2)).toStrictEqual([
      {
        code: FindingCode.BookFoundTwice,
        detail: [
          'std',
          './node_modules/std',
          'std',
        ],
        family: LawFamily.Books,
        subject: 'found',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'declaration',
          'books',
          './vendor/nope:code',
        ],
        family: LawFamily.Names,
        subject: 'found',
      },
    ]);
  });
});
