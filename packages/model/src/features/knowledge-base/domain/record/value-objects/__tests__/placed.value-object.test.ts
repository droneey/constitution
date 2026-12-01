import { describe, expect, it } from 'bun:test';

import type { BookId } from '../../../shelf/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { Placed } from '../placed.value-object';

const at = {
  place: {
    chapter: ChapterId.create('typescript'),
    slice: '_code',
  },
  with: [
    'react',
    '',
  ],
};

describe('Placed.create', () => {
  it('should place a record of no id in the given book, with the chapters its with names', () => {
    // Act
    const placed = Placed.create(buildBookId('std'), at);

    // Assert
    expect(placed).toStrictEqual({
      book: buildBookId('std'),
      home: ChapterId.create('typescript'),
      ruleConditions: new Set(),
      slice: '_code',
      with: new Set([
        ChapterId.create('react'),
      ]),
    });
  });

  it.each<{
    readonly book: BookId;
    readonly condition: string;
    readonly id: string;
  }>([
    {
      book: buildBookId('std'),
      condition: 'its id is bare',
      id: 'code',
    },
    {
      book: buildBookId('base'),
      condition: 'its id names a required book',
      id: 'base/code',
    },
  ])('should place the record $id in $book when $condition', ({ book, id }) => {
    // Act
    const placed = Placed.create(buildBookId('std'), {
      ...at,
      id,
    });

    // Assert
    expect(placed.book).toBe(book);
  });

  it('should keep the conditions of the rule an entry serves', () => {
    // Act
    const placed = Placed.create(buildBookId('std'), {
      ...at,
      ruleConditions: [
        ChapterId.create('react'),
      ],
    });

    // Assert
    expect(placed.ruleConditions).toStrictEqual(
      new Set([
        ChapterId.create('react'),
      ]),
    );
  });
});

describe('Placed.getPlaceName', () => {
  it.each<{
    readonly book: string;
    readonly name: string;
  }>([
    {
      book: 'std',
      name: 'typescript:code',
    },
    {
      book: 'base',
      name: 'base/typescript:code',
    },
  ])('should name the place of a record of $book as $name to a reader in std', ({ book, name }) => {
    // Arrange
    const reader = Placed.create(buildBookId('std'), at);

    // Act
    const written = Placed.getPlaceName({
      reader,
      named: Placed.create(buildBookId(book), at),
    });

    // Assert
    expect(written).toBe(name);
  });
});
