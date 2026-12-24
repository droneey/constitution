import { describe, expect, it } from 'bun:test';

import {
  buildChapter,
  buildSet,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import {
  buildNumber,
  buildSetter,
} from '../../../parameter/value-objects/__tests__/parameter.fixtures';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { buildDeclarationRecord } from '../../value-objects/__tests__/declaration.fixtures';
import type { FoundBook } from '../declared-books.service';
import {
  listAbsentBooks,
  listBooksFoundTwice,
  readDeclaredBooks,
  resolveBookPaths,
} from '../declared-books.service';

const library = [
  readStdWith({
    'core/chapter.yaml': buildChapter({
      'max-lines': buildSet(80),
    }),
  }),
];

const buildNamesNothing = prepareFinding(LawFamily.Names, FindingCode.NamesNothing);

const buildFound = (name: string, id?: string): FoundBook => ({
  id: id === undefined ? undefined : buildBookId(id),
  name,
});

describe('readDeclaredBooks', () => {
  it("should read the declared books' values, core's setters first", () => {
    // Act
    const { contents } = readDeclaredBooks(buildDeclarationRecord('books: ["std:code"]'), library);

    // Assert
    expect(contents.settings.get('std/max-lines')).toStrictEqual([
      buildSetter('core', buildNumber(80)),
      buildSetter('python', buildNumber(50)),
    ]);
  });

  it('should find a declared path, book or slice the library does not hold naming nothing, as the unit wrote it', () => {
    // Act
    const { findings } = readDeclaredBooks(
      buildDeclarationRecord('books: ["./node_modules/ghost:code", "std:code", ghost, "std:nope"]'),
      library,
    );

    // Assert
    expect(findings).toStrictEqual([
      buildNamesNothing('d', 'declaration', 'books', './node_modules/ghost:code'),
      buildNamesNothing('d', 'declaration', 'books', 'ghost'),
      buildNamesNothing('d', 'declaration', 'books', 'std:nope'),
    ]);
  });

  it('should add no finding, place, preset or reference of its own', () => {
    // Act
    const { contents, findings, read } = readDeclaredBooks(buildDeclarationRecord('{}'), []);

    // Assert
    expect([
      contents.references,
      findings,
      read.findings,
      read.places,
      read.presets,
    ]).toStrictEqual([
      [],
      [],
      [],
      [],
      {
        bases: [],
        entries: [],
        uncopied: [],
      },
    ]);
  });
});

describe('resolveBookPaths', () => {
  it("should read each path a book was found at as that book's id, and keep every other item", () => {
    // Act
    const resolved = resolveBookPaths(
      buildDeclarationRecord(
        'books: ["./node_modules/std:code", ./node_modules/plain, ./node_modules/ghost, corp]',
      ),
      [
        buildFound('./node_modules/std', 'std'),
        buildFound('./node_modules/plain'),
        buildFound('corp', 'corp'),
      ],
    );

    // Assert
    expect(resolved).toStrictEqual(
      buildDeclarationRecord(
        'books: ["std:code", ./node_modules/plain, ./node_modules/ghost, corp]',
      ),
    );
  });
});

describe('listBooksFoundTwice', () => {
  it('should find each id two books found under different names give, by its names in code-point order', () => {
    // Act
    const findings = listBooksFoundTwice(buildDeclarationRecord('{}'), [
      buildFound('std', 'std'),
      buildFound('corp', 'corp'),
      buildFound('./node_modules/plain'),
      buildFound('./node_modules/other'),
      buildFound('std', 'std'),
      buildFound('./node_modules/std', 'std'),
    ]);

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Books, FindingCode.BookFoundTwice)(
        'd',
        'std',
        './node_modules/std',
        'std',
      ),
    ]);
  });
});

describe('listAbsentBooks', () => {
  it('should list each declared book the library lacks, though not a slice its book lacks', () => {
    // Act
    const absent = listAbsentBooks(buildDeclarationRecord('books: [ghost, "std:nope"]'), library);

    // Assert
    expect(absent).toStrictEqual([
      buildBookId('ghost'),
    ]);
  });
});
