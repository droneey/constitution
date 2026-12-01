import { describe, expect, it } from 'bun:test';

import type { Declaration } from '../../../declaration/value-objects';
import type { BookId } from '../../../shelf/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookId,
  buildRequirement,
  shelf,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import {
  checkIsRuleBound,
  checkMarkerApplies,
  createDeclaredSetterCheck,
} from '../binding.service';

const declaration: Declaration = {
  books: [
    {
      book: buildBookId('std'),
      slice: '_code',
    },
  ],
  chapters: new Set([
    ChapterId.create('react'),
    ChapterId.create('web-http'),
  ]),
  lowered: [],
  loweredChapters: [],
  off: [
    {
      book: buildBookId('std'),
      rule: 'off-rule',
    },
    {
      book: buildBookId('acme'),
      rule: 'acme-off-rule',
    },
  ],
  offChapters: [
    {
      book: buildBookId('std'),
      chapter: 'web-http',
    },
    {
      book: buildBookId('acme'),
      chapter: 'react',
    },
  ],
};

describe('checkIsRuleBound', () => {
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
      condition: 'the declaration turns off the chapter of its book',
      home: 'web-http',
      id: 'r',
      isBoundThere: false,
      slice: '_code',
      with: [],
    },
    {
      condition: 'the declaration turns off a chapter of its id in another book',
      home: 'react',
      id: 'r',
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
          book: buildBookId('std'),
          home: ChapterId.create(home),
          ruleConditions: new Set<ChapterId>(),
          slice,
          with: new Set(withChapters.map(ChapterId.create)),
        },
      };

      // Act
      const isRuleBound = checkIsRuleBound(shelf, declaration, rule);

      // Assert
      expect(isRuleBound).toBe(isBoundThere);
    },
  );

  it('should bind no rule at a chapter level of a book the declaration lists bare', () => {
    // Arrange
    const rule = {
      id: 'r',
      placed: {
        book: buildBookId('std'),
        home: ChapterId.create('typescript'),
        ruleConditions: new Set<ChapterId>(),
        slice: undefined,
        with: new Set<ChapterId>(),
      },
    };

    // Act
    const isRuleBound = checkIsRuleBound(
      shelf,
      {
        ...declaration,
        books: [
          buildRequirement('std'),
        ],
      },
      rule,
    );

    // Assert
    expect(isRuleBound).toBe(false);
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
        buildRequirement('std'),
      ],
      condition: 'it lies at a chapter level of a book listed bare',
      home: 'typescript',
      isApplying: true,
      slice: undefined,
    },
    {
      book: 'std',
      books: [
        buildRequirement('acme:code'),
      ],
      condition: 'it lies in a slice a listed book requires',
      home: 'typescript',
      isApplying: true,
      slice: '_code',
    },
    {
      book: 'std',
      books: [
        buildRequirement('std'),
      ],
      condition: 'it lies in a slice no listed book brings',
      home: 'typescript',
      isApplying: false,
      slice: '_code',
    },
    {
      book: 'std',
      books: [
        buildRequirement('lean'),
        buildRequirement('acme:code'),
      ],
      condition: 'it lies in a slice only the second listed book requires',
      home: 'typescript',
      isApplying: true,
      slice: '_code',
    },
    {
      book: 'std',
      books: [
        buildRequirement('std:code'),
      ],
      condition: 'its chapter is not held',
      home: 'python',
      isApplying: false,
      slice: '_code',
    },
  ])('should apply $isApplying when $condition', ({ book, books, home, isApplying, slice }) => {
    // Arrange
    const placed = {
      book: buildBookId(book),
      home: ChapterId.create(home),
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
      book: buildBookId('std'),
      chapter: 'core',
      condition: 'when a declared book sets it in core',
      isDeclared: true,
    },
    {
      book: buildBookId('std'),
      chapter: 'react',
      condition: 'when a declared book sets it in a declared chapter',
      isDeclared: true,
    },
    {
      book: buildBookId('std'),
      chapter: 'python',
      condition: 'when a declared book sets it in a chapter not declared',
      isDeclared: false,
    },
    {
      book: buildBookId('acme'),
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
      chapter: ChapterId.create(chapter),
    });

    // Assert
    expect(answer).toBe(isDeclared);
  });
});
