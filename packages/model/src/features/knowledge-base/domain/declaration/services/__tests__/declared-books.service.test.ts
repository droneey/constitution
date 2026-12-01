import { describe, expect, it } from 'bun:test';

import {
  buildChapter,
  buildDeclaration,
  buildSet,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { ValueKind } from '../../../parameter/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookId,
  buildRequirement,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import {
  listAbsentBooks,
  listBooksFoundTwice,
  readDeclaredBooks,
  resolveBookPaths,
} from '../declared-books.service';

const coreSet = readStdWith({
  'core/chapter.yaml': buildChapter({
    'max-lines': buildSet(80),
  }),
});

describe('readDeclaredBooks', () => {
  it("should read the declared books' values, core's setters first", () => {
    // Act
    const declared = readDeclaredBooks(
      buildDeclaration({
        books: [
          buildRequirement('std:code'),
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
          book: buildBookId('std'),
          chapter: ChapterId.create('core'),
          holdsIn: new Set(),
          value: {
            kind: ValueKind.Number,
            number: 80,
          },
        },
        {
          book: buildBookId('std'),
          chapter: ChapterId.create('python'),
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
      buildDeclaration({
        books: [
          buildRequirement('ghost'),
          buildRequirement('std:nope'),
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
          'std:nope',
        ],
        family: LawFamily.Names,
        subject: 'd-ghost',
      },
    ]);
  });
});

describe('readDeclaredBooks of a path', () => {
  it('should find a path no book was read from naming nothing, written as the unit wrote it', () => {
    // Act
    const declared = readDeclaredBooks(
      buildDeclaration({
        books: [
          {
            path: './node_modules/ghost',
            slice: '_code',
          },
          buildRequirement('std:code'),
        ],
        name: 'd-path',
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
          './node_modules/ghost:code',
        ],
        family: LawFamily.Names,
        subject: 'd-path',
      },
    ]);
  });
});

describe('resolveBookPaths', () => {
  it("should read each path a book was found at as that book's id, and keep every other item", () => {
    // Act
    const resolved = resolveBookPaths(
      buildDeclaration({
        books: [
          {
            path: './node_modules/std',
            slice: '_code',
          },
          {
            path: './node_modules/plain',
            slice: undefined,
          },
          {
            path: './node_modules/ghost',
            slice: undefined,
          },
          buildRequirement('corp'),
        ],
      }),
      [
        {
          id: buildBookId('std'),
          name: './node_modules/std',
        },
        {
          id: undefined,
          name: './node_modules/plain',
        },
        {
          id: buildBookId('corp'),
          name: 'corp',
        },
      ],
    );

    // Assert
    expect(resolved.books).toStrictEqual([
      buildRequirement('std:code'),
      {
        path: './node_modules/plain',
        slice: undefined,
      },
      {
        path: './node_modules/ghost',
        slice: undefined,
      },
      buildRequirement('corp'),
    ]);
  });
});

describe('listBooksFoundTwice', () => {
  it('should find each id two books found under different names give, by its names in code-point order', () => {
    // Act
    const findings = listBooksFoundTwice(
      buildDeclaration({
        name: 'd-twice',
      }),
      [
        {
          id: buildBookId('std'),
          name: 'std',
        },
        {
          id: buildBookId('corp'),
          name: 'corp',
        },
        {
          id: undefined,
          name: './node_modules/plain',
        },
        {
          id: undefined,
          name: './node_modules/other',
        },
        {
          id: buildBookId('std'),
          name: 'std',
        },
        {
          id: buildBookId('std'),
          name: './node_modules/std',
        },
      ],
    );

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.BookFoundTwice,
        detail: [
          'std',
          './node_modules/std',
          'std',
        ],
        family: LawFamily.Books,
        subject: 'd-twice',
      },
    ]);
  });
});

describe('readDeclaredBooks of a listing', () => {
  it('should add no finding, place, preset or reference of its own', () => {
    // Act
    const declared = readDeclaredBooks(buildDeclaration({}), []);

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
      buildDeclaration({
        books: [
          buildRequirement('ghost'),
          buildRequirement('std:nope'),
        ],
      }),
      [
        readStdWith(),
      ],
    );

    // Assert
    expect(absent).toStrictEqual([
      buildBookId('ghost'),
    ]);
  });
});
