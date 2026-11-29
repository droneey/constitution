import { describe, expect, it } from 'bun:test';

import {
  chapterOf,
  declarationOf,
  readStdWith,
  setOf,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { ValueKind } from '../../../parameter/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { bookIdOf, requirementOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { listAbsentBooks, readDeclaredBooks } from '../declared-books.service';

const coreSet = readStdWith({
  'core/chapter.yaml': chapterOf({
    'max-lines': setOf(80),
  }),
});

describe('readDeclaredBooks', () => {
  it("should read the declared books' values, core's setters first", () => {
    // Act
    const declared = readDeclaredBooks(
      declarationOf({
        books: [
          requirementOf('std/_code'),
        ],
      }),
      [
        coreSet,
      ],
    );

    // Assert
    expect([
      declared.findings,
      declared.contents.settings.get('std/max-lines'),
    ]).toStrictEqual([
      [],
      [
        {
          book: bookIdOf('std'),
          chapter: ChapterId.of('core'),
          holdsIn: new Set(),
          value: {
            kind: ValueKind.Number,
            number: 80,
          },
        },
        {
          book: bookIdOf('std'),
          chapter: ChapterId.of('python'),
          holdsIn: new Set(),
          value: {
            kind: ValueKind.Number,
            number: 50,
          },
        },
      ],
    ]);
  });

  it('should find a declared book or slice the library does not hold naming nothing', () => {
    // Act
    const declared = readDeclaredBooks(
      declarationOf({
        books: [
          requirementOf('ghost'),
          requirementOf('std/_nope'),
        ],
        name: 'd-ghost',
      }),
      [
        readStdWith(),
      ],
    );

    // Assert
    expect(declared.findings).toStrictEqual([
      {
        code: FindingCode.NamesNothing,
        detail: [
          'declaration',
          'books',
          'ghost',
        ],
        family: LawFamily.Names,
        subject: 'd-ghost',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'declaration',
          'books',
          'std/_nope',
        ],
        family: LawFamily.Names,
        subject: 'd-ghost',
      },
    ]);
  });
});

describe('readDeclaredBooks of a listing', () => {
  it('should add no finding, place, preset or reference of its own', () => {
    // Act
    const declared = readDeclaredBooks(declarationOf({}), []);

    // Assert
    expect([
      declared.read.findings,
      declared.read.places,
      declared.read.presets,
      declared.contents.references,
    ]).toStrictEqual([
      [],
      [],
      {
        bases: [],
        entries: [],
        uncopied: [],
      },
      [],
    ]);
  });
});

describe('listAbsentBooks', () => {
  it('should list each declared book the library lacks, though not a slice its book lacks', () => {
    // Act
    const absent = listAbsentBooks(
      declarationOf({
        books: [
          requirementOf('ghost'),
          requirementOf('std/_nope'),
        ],
      }),
      [
        readStdWith(),
      ],
    );

    // Assert
    expect(absent).toStrictEqual([
      bookIdOf('ghost'),
    ]);
  });
});
