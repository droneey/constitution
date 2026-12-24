import { describe, expect, it } from 'bun:test';

import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { Place } from '../place.value-object';

const level: Place = {
  chapter: ChapterId.create('react'),
  slice: undefined,
};

const slice: Place = {
  ...level,
  slice: '_code',
};

describe('Place', () => {
  it.each([
    {
      condition: 'the place is the chapter level',
      name: 'react',
      place: level,
      text: '',
    },
    {
      condition: 'the place is a slice',
      name: 'react:code',
      place: slice,
      text: 'code',
    },
  ])(
    'should name the place $name, and its slice "$text", when $condition',
    ({ name, place, text }) => {
      // Act
      const written = [
        Place.getName(place),
        Place.writeSlice(place),
      ];

      // Assert
      expect(written).toStrictEqual([
        name,
        text,
      ]);
    },
  );

  it.each([
    {
      book: buildBookId('base'),
      condition: 'the place lies in a required book',
      name: 'base/react:code',
    },
    {
      book: undefined,
      condition: 'the place lies in the book being read',
      name: 'react:code',
    },
  ])('should qualify the name of the place as $name when $condition', ({ book, name }) => {
    // Act
    const written = Place.getQualifiedName(slice, book);

    // Assert
    expect(written).toBe(name);
  });
});
