import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import { buildBookId } from '../../../../../domain/shelf/value-objects/__tests__/shelf.fixtures';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  fakeLibrary,
} from '../../../__tests__/books.fixtures';
import { createListMissingBooks } from '../list-missing-books.use-case';

describe('createListMissingBooks', () => {
  it.each<{
    readonly condition: string;
    readonly declaration: string;
    readonly ids: readonly string[];
    readonly library: readonly BookFiles[];
    readonly paths: readonly string[];
  }>([
    {
      condition: 'that a found book requires',
      declaration: 'bare',
      ids: [
        'std',
      ],
      library: [
        buildBook('corp'),
      ],
      paths: [],
    },
    {
      condition: 'that the unit lists, each once in code-point order',
      declaration: 'python',
      ids: [
        'corp',
        'std',
      ],
      library: [],
      paths: [],
    },
    {
      condition: 'that the unit lists out of code-point order, in code-point order',
      declaration: 'listed',
      ids: [
        'corp',
        'std',
      ],
      library: [],
      paths: [],
    },
    {
      condition: 'and each path no book was found at, each once in code-point order',
      declaration: 'found',
      ids: [
        'std',
      ],
      library: [],
      paths: [
        './node_modules/corp',
        './node_modules/std',
        './vendor/nope',
      ],
    },
    {
      condition: 'that a book found at a path requires, and no path a book was found at',
      declaration: 'found',
      ids: [
        'std',
      ],
      library: [
        buildBookAt('corp'),
      ],
      paths: [
        './node_modules/std',
        './vendor/nope',
      ],
    },
    {
      condition: 'of none for a declaration it cannot read',
      declaration: 'bad',
      ids: [],
      library: [],
      paths: [],
    },
  ])('should list each book $condition', ({ declaration, ids, library, paths }) => {
    // Act
    const answer = createListMissingBooks(fakeLibrary.ports)({
      declaration: buildDeclaration(declaration),
      library,
    });

    // Assert
    expect(answer).toStrictEqual({
      ids: ids.map(buildBookId),
      paths,
    });
  });
});
