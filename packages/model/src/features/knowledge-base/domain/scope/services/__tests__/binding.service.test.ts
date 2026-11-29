import { describe, expect, it } from 'bun:test';

import type { Declaration } from '../../../declaration/value-objects';
import type { BookId } from '../../../shelf/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import {
  bookIdOf,
  requirementOf,
  shelf,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { checkIsBound, checkMarkerApplies, createDeclaredSetterCheck } from '../binding.service';

const declaration: Declaration = {
  books: [
    {
      book: bookIdOf('std'),
      slice: '_code',
    },
  ],
  chapters: new Set([
    ChapterId.of('react'),
    ChapterId.of('web-http'),
  ]),
  lowered: [],
  off: [
    {
      book: bookIdOf('std'),
      rule: 'off-rule',
    },
    {
      book: bookIdOf('acme'),
      rule: 'acme-off-rule',
    },
  ],
};

describe('checkIsBound', () => {
  it.each<{
    condition: string;
    home: string;
    id: string;
    isBoundThere: boolean;
    slice: string | undefined;
    with: readonly string[];
  }>([
    {
      condition: 'the declaration brings its slice and holds its conditions',
      home: 'typescript',
      id: 'r',
      isBoundThere: true,
      slice: '_code',
      with: [],
    },
    {
      condition: 'its with is a chapter the declaration holds through requires',
      home: 'web',
      id: 'r',
      isBoundThere: true,
      slice: '_code',
      with: [
        'javascript',
      ],
    },
    {
      condition: 'it lies in a slice the declaration does not bring',
      home: 'typescript',
      id: 'r',
      isBoundThere: false,
      slice: '_workflow',
      with: [],
    },
    {
      condition: 'the declaration turns it off',
      home: 'typescript',
      id: 'off-rule',
      isBoundThere: false,
      slice: '_code',
      with: [],
    },
    {
      condition: 'the declaration turns off a rule of its id in another book',
      home: 'typescript',
      id: 'acme-off-rule',
      isBoundThere: true,
      slice: '_code',
      with: [],
    },
    {
      condition: 'its with names a chapter the declaration does not hold',
      home: 'typescript',
      id: 'r',
      isBoundThere: false,
      slice: '_code',
      with: [
        'python',
      ],
    },
    {
      condition: 'it lies at a chapter level',
      home: 'typescript',
      id: 'r',
      isBoundThere: false,
      slice: undefined,
      with: [],
    },
  ])(
    'should bind $isBoundThere when $condition',
    ({ home, id, isBoundThere, slice, with: withChapters }) => {
      // Arrange
      const rule = {
        id,
        placed: {
          book: bookIdOf('std'),
          home: ChapterId.of(home),
          ruleConditions: new Set<ChapterId>(),
          slice,
          with: new Set(withChapters.map(ChapterId.of)),
        },
      };

      // Act
      const bound = checkIsBound(shelf, declaration, rule);

      // Assert
      expect(bound).toBe(isBoundThere);
    },
  );

  it('should bind no rule at a chapter level of a book the declaration lists bare', () => {
    // Arrange
    const rule = {
      id: 'r',
      placed: {
        book: bookIdOf('std'),
        home: ChapterId.of('typescript'),
        ruleConditions: new Set<ChapterId>(),
        slice: undefined,
        with: new Set<ChapterId>(),
      },
    };

    // Act
    const bound = checkIsBound(
      shelf,
      {
        ...declaration,
        books: [
          requirementOf('std'),
        ],
      },
      rule,
    );

    // Assert
    expect(bound).toBe(false);
  });
});

describe('checkMarkerApplies', () => {
  it.each<{
    readonly book: string;
    readonly books: Declaration['books'];
    readonly condition: string;
    readonly home: string;
    readonly isApplying: boolean;
    readonly slice: string | undefined;
  }>([
    {
      book: 'std',
      books: [
        requirementOf('std'),
      ],
      condition: 'it lies at a chapter level of a book listed bare',
      home: 'typescript',
      isApplying: true,
      slice: undefined,
    },
    {
      book: 'std',
      books: [
        requirementOf('acme/_code'),
      ],
      condition: 'it lies in a slice a listed book requires',
      home: 'typescript',
      isApplying: true,
      slice: '_code',
    },
    {
      book: 'std',
      books: [
        requirementOf('std'),
      ],
      condition: 'it lies in a slice no listed book brings',
      home: 'typescript',
      isApplying: false,
      slice: '_code',
    },
    {
      book: 'std',
      books: [
        requirementOf('lean'),
        requirementOf('acme/_code'),
      ],
      condition: 'it lies in a slice only the second listed book requires',
      home: 'typescript',
      isApplying: true,
      slice: '_code',
    },
    {
      book: 'std',
      books: [
        requirementOf('std/_code'),
      ],
      condition: 'its chapter is not held',
      home: 'python',
      isApplying: false,
      slice: '_code',
    },
  ])('should apply $isApplying when $condition', ({ book, books, home, isApplying, slice }) => {
    // Arrange
    const placed = {
      book: bookIdOf(book),
      home: ChapterId.of(home),
      ruleConditions: new Set<ChapterId>(),
      slice,
      with: new Set<ChapterId>(),
    };

    // Act
    const applies = checkMarkerApplies(
      shelf,
      {
        ...declaration,
        books,
      },
      placed,
    );

    // Assert
    expect(applies).toBe(isApplying);
  });
});

describe('createDeclaredSetterCheck', () => {
  it.each<{
    readonly book: BookId | undefined;
    readonly chapter: string;
    readonly condition: string;
    readonly isDeclared: boolean;
  }>([
    {
      book: bookIdOf('std'),
      chapter: 'core',
      condition: 'when a declared book sets it in core',
      isDeclared: true,
    },
    {
      book: bookIdOf('std'),
      chapter: 'react',
      condition: 'when a declared book sets it in a declared chapter',
      isDeclared: true,
    },
    {
      book: bookIdOf('std'),
      chapter: 'python',
      condition: 'when a declared book sets it in a chapter not declared',
      isDeclared: false,
    },
    {
      book: bookIdOf('acme'),
      chapter: 'react',
      condition: 'when a book not declared sets it',
      isDeclared: false,
    },
    {
      book: undefined,
      chapter: 'core',
      condition: 'when no book sets it',
      isDeclared: false,
    },
  ])('should hold a setter declared: $isDeclared $condition', ({ book, chapter, isDeclared }) => {
    // Arrange
    const checkIsDeclared = createDeclaredSetterCheck(shelf, declaration);

    // Act
    const answer = checkIsDeclared({
      book,
      chapter: ChapterId.of(chapter),
    });

    // Assert
    expect(answer).toBe(isDeclared);
  });
});
