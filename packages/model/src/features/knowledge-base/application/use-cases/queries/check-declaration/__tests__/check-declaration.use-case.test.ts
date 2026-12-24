import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import { YamlRefusal } from '../../../../../domain/document/value-objects';
import type { Finding } from '../../../../../domain/finding/value-objects';
import { FindingCode, LawFamily } from '../../../../../domain/finding/value-objects';
import { prepareFinding } from '../../../../../domain/finding/value-objects/__tests__/finding.fixtures';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  fakeLibrary,
} from '../../../__tests__/books.fixtures';
import { createCheckDeclaration } from '../check-declaration.use-case';

const checkDeclaration = createCheckDeclaration(fakeLibrary.ports);

const buildUnset = prepareFinding(LawFamily.Values, FindingCode.ValueUnset);

const buildNamesNothing = prepareFinding(LawFamily.Names, FindingCode.NamesNothing);

describe('createCheckDeclaration', () => {
  it.each<{
    readonly condition: string;
    readonly declaration: string;
    readonly found: readonly Finding[];
    readonly library: readonly BookFiles[];
  }>([
    {
      condition: 'it lists a book of its library and nothing else, beside a book with no id',
      declaration: 'bare',
      found: [],
      library: [
        buildBook('broken'),
        buildBook('corp'),
        buildBook('std'),
      ],
    },
    {
      condition: 'it binds a rule that reads a parameter no book sets',
      declaration: 'python',
      found: [
        buildUnset('python', 'std/keep-retrying', 'std/owed-limit'),
      ],
      library: [
        buildBook('corp'),
        buildBook('std'),
      ],
    },
    {
      condition: 'it names its books by the paths they were found at, as one that names them by id',
      declaration: 'python-at',
      found: [
        buildUnset('python-at', 'std/keep-retrying', 'std/owed-limit'),
      ],
      library: [
        buildBookAt('corp'),
        buildBookAt('std'),
      ],
    },
    {
      condition: 'its library lacks the book it lists',
      declaration: 'python',
      found: [
        buildNamesNothing('python', 'declaration', 'books', 'std:code'),
        buildNamesNothing('python', 'declaration', 'books', 'std:style'),
        buildNamesNothing('python', 'declaration', 'chapters', 'python'),
      ],
      library: [
        buildBook('corp'),
      ],
    },
    {
      condition: 'its text cannot be decoded, and check no more',
      declaration: 'bad',
      found: [
        prepareFinding(LawFamily.Records, FindingCode.Unreadable)('bad', YamlRefusal.Unparsable),
      ],
      library: [],
    },
  ])(
    'should check a declaration against the books it lists when $condition',
    ({ declaration, found, library }) => {
      // Act
      const checked = checkDeclaration({
        declaration: buildDeclaration(declaration),
        library,
      });

      // Assert
      expect(checked).toStrictEqual({
        findings: found,
        notes: [],
      });
    },
  );

  it('should find a book its library holds twice, and a path no book was found at, as the unit wrote it', () => {
    // Act
    const checked = checkDeclaration({
      declaration: buildDeclaration('found'),
      library: [
        buildBookAt('corp'),
        buildBookAt('std'),
        buildBook('std'),
      ],
    });

    // Assert
    expect(checked.findings.slice(0, 2)).toStrictEqual([
      prepareFinding(LawFamily.Books, FindingCode.BookFoundTwice)(
        'found',
        'std',
        './node_modules/std',
        'std',
      ),
      buildNamesNothing('found', 'declaration', 'books', './vendor/nope:code'),
    ]);
  });
});
