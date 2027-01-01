import { describe, expect, it } from 'bun:test';

import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { OwnBooks } from '../own-books.value-object';

describe('OwnBooks.list', () => {
  it('should list, by path, the folder of each `book.yaml` and the unit nearest above it', () => {
    // Act
    const listed = OwnBooks.list({
      files: [
        'packages/acme/book.yaml',
        'packages/acme/core/chapter.yaml',
        'book.yaml',
        '.droneey/constitution/books/lost/notes.md',
        'apps/shop/.droneey/constitution/books/shop/book.yaml',
        'src/notebook.yaml',
      ].map(buildPath),
      units: [
        'apps/shop',
        'apps',
        '',
        'packages/acme-tools',
      ].map(buildPath),
    });

    // Assert
    expect(
      listed.map(({ folder, unit }) => [
        String(folder),
        String(unit),
      ]),
    ).toStrictEqual([
      [
        '',
        '',
      ],
      [
        'apps/shop/.droneey/constitution/books/shop',
        'apps/shop',
      ],
      [
        'packages/acme',
        '',
      ],
    ]);
  });
});
