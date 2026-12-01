import { describe, expect, it } from 'bun:test';

import type { BookId } from '../../../shelf/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { Place } from '../place.value-object';

describe('Place.getName', () => {
  it.each<{
    readonly condition: string;
    readonly name: string;
    readonly slice: string | undefined;
  }>([
    {
      condition: 'the place is the chapter level',
      name: 'react',
      slice: undefined,
    },
    {
      condition: 'the place is a slice',
      name: 'react:code',
      slice: '_code',
    },
  ])('should name the place $name when $condition', ({ name, slice }) => {
    // Act
    const written = Place.getName({
      chapter: ChapterId.create('react'),
      slice,
    });

    // Assert
    expect(written).toBe(name);
  });
});

describe('Place.getQualifiedName', () => {
  it.each<{
    readonly book: BookId | undefined;
    readonly condition: string;
    readonly name: string;
  }>([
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
  ])('should name the place $name when $condition', ({ book, name }) => {
    // Act
    const written = Place.getQualifiedName(
      {
        chapter: ChapterId.create('react'),
        slice: '_code',
      },
      book,
    );

    // Assert
    expect(written).toBe(name);
  });
});

describe('Place.writeSlice', () => {
  it.each<{
    readonly condition: string;
    readonly slice: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'the place is a slice',
      slice: '_code',
      text: 'code',
    },
    {
      condition: 'the place is the chapter level',
      slice: undefined,
      text: '',
    },
  ])("should write the place's slice as $text when $condition", ({ slice, text }) => {
    // Act
    const written = Place.writeSlice({
      chapter: ChapterId.create('react'),
      slice,
    });

    // Assert
    expect(written).toBe(text);
  });
});
