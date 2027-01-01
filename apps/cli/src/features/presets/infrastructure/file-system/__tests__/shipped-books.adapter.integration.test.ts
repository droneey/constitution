import { chmodSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { layFolder } from '#/__tests__/temp-folder.fixtures';

import { runShippedBooksSuite } from '../../../application/contracts/__tests__/shipped-books.suite';
import { FileTooLargeError, MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import { createShippedBooks } from '../shipped-books.adapter';

const PROGRAM = 'bin/constitution';
const LINK = 'constitution';
const RECORD = 'books/std/book.yaml';

const layRelease = (files: Readonly<Record<string, string>>): string =>
  layFolder({
    files: {
      [PROGRAM]: '',
      ...files,
    },
    links: {
      [LINK]: PROGRAM,
    },
  });

const createReleasedBooks = (release: string, program = PROGRAM) =>
  createShippedBooks({
    entryFolder: '',
    execPath: join(release, program),
    isCompiled: true,
  });

const std = {
  [RECORD]: 'id: std\n',
};

const readStd = {
  files: [
    {
      path: 'book.yaml',
      text: 'id: std\n',
    },
  ],
  grammars: [],
  name: 'std',
};

runShippedBooksSuite({
  lay: (books) =>
    createReleasedBooks(
      layRelease(
        Object.fromEntries(
          Object.entries(books).flatMap(([id, files]) =>
            Object.entries(files).map(([path, text]) => [
              `books/${id}/${path}`,
              text,
            ]),
          ),
        ),
      ),
    ),
  name: 'the shipped books adapter over the disk',
});

describe('createShippedBooks', () => {
  it('should find a book beside the real program when a link starts it', () => {
    // Arrange
    const release = layRelease(std);

    // Act
    const found = createReleasedBooks(release, LINK).findBook('std');

    // Assert
    expect(found).toStrictEqual(readStd);
  });

  it('should find a book in the packages of its repository when the program runs from its sources', () => {
    // Arrange
    const repository = layFolder({
      files: {
        'apps/cli/src/main.ts': '',
        'packages/std/book.yaml': 'id: std\n',
      },
    });

    // Act
    const found = createShippedBooks({
      entryFolder: join(repository, 'apps/cli/src'),
      execPath: join(repository, 'bun'),
      isCompiled: false,
    }).findBook('std');

    // Assert
    expect(found).toStrictEqual(readStd);
  });

  it('should give a book as it was first read when it is asked for again', () => {
    // Arrange
    const release = layRelease(std);
    const shipped = createReleasedBooks(release);

    shipped.findBook('std');
    writeFileSync(join(release, RECORD), 'id: changed\n');

    // Act
    const found = shipped.findBook('std');

    // Assert
    expect(found).toStrictEqual(readStd);
  });

  it('should name a file over the bound by its whole path', () => {
    // Arrange
    const large = 'books/std/core/chapter.yaml';
    const release = layRelease({
      ...std,
      [large]: 'a'.repeat(MAX_TEXT_BYTES + 1),
    });

    // Act
    const read = (): unknown => createReleasedBooks(release).findBook('std');

    // Assert
    expect(read).toThrow(new FileTooLargeError(join(release, large)));
  });

  it('should fail as the disk does when a file of a book cannot be read', () => {
    // Arrange
    const release = layRelease(std);

    chmodSync(join(release, RECORD), 0);

    // Act
    const read = (): unknown => createReleasedBooks(release).findBook('std');

    // Assert
    expect(read).toThrow(/EACCES/);
  });
});
