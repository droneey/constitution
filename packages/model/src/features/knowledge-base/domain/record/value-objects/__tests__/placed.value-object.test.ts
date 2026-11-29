import { describe, expect, it } from 'bun:test';

import type { BookId } from '../../../shelf/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { bookIdOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { Placed } from '../placed.value-object';

const at = {
  place: {
    chapter: ChapterId.of('typescript'),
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
    const placed = Placed.create(bookIdOf('std'), at);

    // Assert
    expect(placed).toStrictEqual({
      book: bookIdOf('std'),
      home: ChapterId.of('typescript'),
      ruleConditions: new Set(),
      slice: '_code',
      with: new Set([
        ChapterId.of('react'),
      ]),
    });
  });

  it.each<{
    readonly book: BookId;
    readonly condition: string;
    readonly id: string;
  }>([
    {
      book: bookIdOf('std'),
      condition: 'its id is bare',
      id: 'code',
    },
    {
      book: bookIdOf('base'),
      condition: 'its id names a required book',
      id: 'base/code',
    },
  ])('should place the record $id in $book when $condition', ({ book, id }) => {
    // Act
    const placed = Placed.create(bookIdOf('std'), {
      ...at,
      id,
    });

    // Assert
    expect(placed.book).toBe(book);
  });

  it('should keep the conditions of the rule an entry serves', () => {
    // Act
    const placed = Placed.create(bookIdOf('std'), {
      ...at,
      ruleConditions: [
        ChapterId.of('react'),
      ],
    });

    // Assert
    expect(placed.ruleConditions).toStrictEqual(
      new Set([
        ChapterId.of('react'),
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
      name: 'typescript/_code',
    },
    {
      book: 'base',
      name: 'base:typescript/_code',
    },
  ])('should name the place of a record of $book as $name to a reader in std', ({ book, name }) => {
    // Arrange
    const reader = Placed.create(bookIdOf('std'), at);

    // Act
    const written = Placed.getPlaceName(reader, Placed.create(bookIdOf(book), at));

    // Assert
    expect(written).toBe(name);
  });
});
