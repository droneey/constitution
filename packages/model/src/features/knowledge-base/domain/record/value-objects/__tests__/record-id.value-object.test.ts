import { describe, expect, it } from 'bun:test';

import type { BookId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { RecordId } from '../record-id.value-object';
import { buildQualifiedId } from './record-id.fixtures';

const std = buildBookId('std');

describe('RecordId.qualifyIn', () => {
  it.each<{
    readonly book: BookId | undefined;
    readonly condition: string;
    readonly id: string;
    readonly qualified: string;
  }>([
    {
      book: std,
      condition: 'the id is bare',
      id: 'layer',
      qualified: 'std/layer',
    },
    {
      book: std,
      condition: 'the id is already qualified',
      id: 'base/layer',
      qualified: 'base/layer',
    },
    {
      book: undefined,
      condition: 'its book has no id',
      id: 'layer',
      qualified: 'layer',
    },
  ])('should qualify $id as $qualified when $condition', ({ book, id, qualified }) => {
    // Act
    const written = RecordId.qualifyIn(id, book);

    // Assert
    expect(written).toBe(qualified);
  });
});

describe('RecordId.getBook', () => {
  it.each<{
    readonly book: BookId | undefined;
    readonly condition: string;
    readonly id: string;
  }>([
    {
      book: buildBookId('base'),
      condition: 'the id names a book',
      id: 'base/layer',
    },
    {
      book: std,
      condition: 'the id is bare',
      id: 'layer',
    },
    {
      book: undefined,
      condition: 'the id names an empty book',
      id: '/layer',
    },
  ])('should take the book $book when $condition', ({ book, id }) => {
    // Act
    const found = RecordId.getBook(id, std);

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
        book: std,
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
