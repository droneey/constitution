import { describe, expect, it } from 'bun:test';

import type { BookId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { RecordId } from '../record-id.value-object';
import { buildQualifiedId } from './record-id.fixtures';

describe('RecordId.qualify', () => {
  it.each<{
    readonly condition: string;
    readonly id: string;
    readonly qualified: string;
  }>([
    {
      condition: 'the id is bare',
      id: 'layer',
      qualified: 'std/layer',
    },
    {
      condition: 'the id is already qualified',
      id: 'base/layer',
      qualified: 'base/layer',
    },
  ])('should qualify $id as $qualified when $condition', ({ id, qualified }) => {
    // Act
    const written: string = RecordId.qualify(id, buildBookId('std'));

    // Assert
    expect(written).toBe(qualified);
  });
});

describe('RecordId.qualifyIn', () => {
  it.each<{
    readonly book: BookId | undefined;
    readonly condition: string;
    readonly qualified: string;
  }>([
    {
      book: buildBookId('std'),
      condition: 'its book has an id',
      qualified: 'std/layer',
    },
    {
      book: undefined,
      condition: 'its book has no id',
      qualified: 'layer',
    },
  ])('should qualify an id as $qualified when $condition', ({ book, qualified }) => {
    // Act
    const written = RecordId.qualifyIn('layer', book);

    // Assert
    expect(written).toBe(qualified);
  });
});

describe('RecordId.checkIsQualified', () => {
  it.each<{
    readonly condition: string;
    readonly id: string;
    readonly isQualified: boolean;
  }>([
    {
      condition: 'the id names a book',
      id: 'base/layer',
      isQualified: true,
    },
    {
      condition: 'the id is bare',
      id: 'layer',
      isQualified: false,
    },
  ])('should answer $isQualified when $condition', ({ id, isQualified }) => {
    // Act
    const answer = RecordId.checkIsQualified(id);

    // Assert
    expect(answer).toBe(isQualified);
  });
});

describe('RecordId.getBook', () => {
  it.each<{
    readonly book: BookId | undefined;
    readonly condition: string;
    readonly id: string;
    readonly own: BookId | undefined;
  }>([
    {
      book: buildBookId('base'),
      condition: 'the id names a book',
      id: 'base/layer',
      own: buildBookId('std'),
    },
    {
      book: buildBookId('std'),
      condition: 'the id is bare',
      id: 'layer',
      own: buildBookId('std'),
    },
    {
      book: undefined,
      condition: 'the id names an empty book',
      id: '/layer',
      own: undefined,
    },
  ])('should take the book $book when $condition', ({ book, id, own }) => {
    // Act
    const found = RecordId.getBook(id, own);

    // Assert
    expect(found).toBe(book);
  });
});

describe('RecordId.readQualified', () => {
  it.each<{
    readonly condition: string;
    readonly id: string;
    readonly read: ReturnType<typeof RecordId.readQualified>;
  }>([
    {
      condition: 'the id names a book',
      id: 'std/keep-it',
      read: {
        book: buildBookId('std'),
        id: buildQualifiedId('std/keep-it'),
        local: 'keep-it',
      },
    },
    {
      condition: 'the id is bare',
      id: 'keep-it',
      read: undefined,
    },
    {
      condition: 'the id names an empty book',
      id: '/keep-it',
      read: undefined,
    },
  ])('should read $id into its book and its own id when $condition', ({ id, read }) => {
    // Act
    const qualified = RecordId.readQualified(id);

    // Assert
    expect(qualified).toStrictEqual(read);
  });
});
