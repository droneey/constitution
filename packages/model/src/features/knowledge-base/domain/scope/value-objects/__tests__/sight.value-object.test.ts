import { describe, expect, it } from 'bun:test';

import type { Placed } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { bookIdOf, shelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { checkIsInScope, checkIsPlaceSeen, getConditions } from '../sight.value-object';

interface Where {
  readonly book: string;
  readonly home: string;
  readonly slice: string | undefined;
  readonly with?: readonly string[];
}

const placeAt = (where: Where): Placed => ({
  book: bookIdOf(where.book),
  home: ChapterId.of(where.home),
  ruleConditions: new Set(),
  slice: where.slice,
  with: new Set((where.with ?? []).map(ChapterId.of)),
});

describe('getConditions', () => {
  it('should hold the home and the with, closed', () => {
    // Arrange
    const placed = placeAt({
      book: 'std',
      home: 'web-http',
      slice: '_code',
      with: [
        'typescript',
      ],
    });

    // Act
    const conditions = getConditions(shelf, placed);

    // Assert
    expect(conditions).toStrictEqual(
      new Set(
        [
          'core',
          'web-http',
          'web',
          'typescript',
          'javascript',
        ].map(ChapterId.of),
      ),
    );
  });
});

describe('checkIsPlaceSeen', () => {
  it.each<{
    condition: string;
    isSeen: boolean;
    named: Where;
    reader: Where;
  }>([
    {
      condition: 'the named record lies in the reader’s slice of a chapter it requires',
      isSeen: true,
      named: {
        book: 'std',
        home: 'javascript',
        slice: '_code',
      },
      reader: {
        book: 'std',
        home: 'typescript',
        slice: '_code',
      },
    },
    {
      condition: 'the named record lies at a chapter level the reader holds',
      isSeen: true,
      named: {
        book: 'std',
        home: 'javascript',
        slice: undefined,
      },
      reader: {
        book: 'std',
        home: 'typescript',
        slice: '_code',
      },
    },
    {
      condition: 'the named record lies in another slice of the reader’s book',
      isSeen: false,
      named: {
        book: 'std',
        home: 'javascript',
        slice: '_architecture',
      },
      reader: {
        book: 'std',
        home: 'typescript',
        slice: '_code',
      },
    },
    {
      condition: 'the named record lies in a chapter the reader does not hold',
      isSeen: false,
      named: {
        book: 'std',
        home: 'typescript',
        slice: '_code',
      },
      reader: {
        book: 'std',
        home: 'javascript',
        slice: '_code',
      },
    },
    {
      condition: 'the named record lies in a slice the reader’s book requires',
      isSeen: true,
      named: {
        book: 'std',
        home: 'typescript',
        slice: '_code',
      },
      reader: {
        book: 'acme',
        home: 'react',
        slice: '_x',
      },
    },
    {
      condition: 'the named record lies in a slice the reader’s book does not require',
      isSeen: false,
      named: {
        book: 'std',
        home: 'typescript',
        slice: '_workflow',
      },
      reader: {
        book: 'acme',
        home: 'react',
        slice: '_x',
      },
    },
    {
      condition: 'the reader’s book requires only the named book’s chapter levels',
      isSeen: false,
      named: {
        book: 'std',
        home: 'typescript',
        slice: '_code',
      },
      reader: {
        book: 'lean',
        home: 'react',
        slice: '_x',
      },
    },
    {
      condition: 'the named record lies at a chapter level of a bare required book',
      isSeen: true,
      named: {
        book: 'std',
        home: 'typescript',
        slice: undefined,
      },
      reader: {
        book: 'lean',
        home: 'react',
        slice: '_x',
      },
    },
    {
      condition: 'the named record lies at a chapter level of a book required by a slice',
      isSeen: true,
      named: {
        book: 'std',
        home: 'typescript',
        slice: undefined,
      },
      reader: {
        book: 'acme',
        home: 'react',
        slice: '_x',
      },
    },
    {
      condition: 'the named record lies at a chapter level of a book the reader’s does not require',
      isSeen: false,
      named: {
        book: 'lean',
        home: 'typescript',
        slice: undefined,
      },
      reader: {
        book: 'acme',
        home: 'react',
        slice: '_x',
      },
    },
    {
      condition: 'the named record lies in a book that requires the reader’s',
      isSeen: false,
      named: {
        book: 'acme',
        home: 'react',
        slice: undefined,
      },
      reader: {
        book: 'std',
        home: 'react',
        slice: '_code',
      },
    },
  ])('should see the place $isSeen when $condition', ({ isSeen, named, reader }) => {
    // Act
    const seen = checkIsPlaceSeen(shelf, placeAt(reader), placeAt(named));

    // Assert
    expect(seen).toBe(isSeen);
  });
});

describe('checkIsInScope', () => {
  it.each<{
    condition: string;
    isIn: boolean;
    named: Where;
    reader: Where;
  }>([
    {
      condition: 'the reader holds no chapter of the named record’s with',
      isIn: false,
      named: {
        book: 'std',
        home: 'web',
        slice: undefined,
        with: [
          'typescript',
        ],
      },
      reader: {
        book: 'std',
        home: 'web',
        slice: '_code',
      },
    },
    {
      condition: 'the reader’s with holds the named record’s',
      isIn: true,
      named: {
        book: 'std',
        home: 'web',
        slice: undefined,
        with: [
          'typescript',
        ],
      },
      reader: {
        book: 'std',
        home: 'web',
        slice: '_code',
        with: [
          'typescript',
        ],
      },
    },
    {
      condition: 'the reader does not hold the named record’s home',
      isIn: false,
      named: {
        book: 'std',
        home: 'web',
        slice: undefined,
        with: [
          'javascript',
        ],
      },
      reader: {
        book: 'std',
        home: 'react',
        slice: '_code',
      },
    },
  ])('should be in scope $isIn when $condition', ({ isIn, named, reader }) => {
    // Act
    const inScope = checkIsInScope(shelf, placeAt(reader), placeAt(named));

    // Assert
    expect(inScope).toBe(isIn);
  });
});
