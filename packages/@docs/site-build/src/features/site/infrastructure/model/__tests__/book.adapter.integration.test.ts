import { describe, expect, it } from 'bun:test';

import { captureFailure } from '#/__tests__/failure.fixtures';

import { enterRepository } from '../../../__tests__/repository.fixtures';
import { SourceFailure } from '../../../domain/source/errors';
import { readStandardBook } from '../book.adapter';
import { bookFolderFixture } from './book.fixtures';

describe('readStandardBook', () => {
  it('should fail, naming the book and each finding, when the model finds a breach in the book', () => {
    // Arrange
    const repository = enterRepository(
      Object.fromEntries(
        Object.entries(bookFolderFixture).filter(
          ([path]) => path !== 'packages/book-standard/core/chapter.yaml',
        ),
      ),
    );

    // Act
    const failure = captureFailure(() => readStandardBook(repository.root));

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: SourceFailure.BookUnreadable,
      details: {
        findings: [
          'core: `core` holds no chapter.yaml',
        ],
        path: 'packages/book-standard',
      },
    });
  });

  it('should fail, naming the folder, when the repository holds no packages/book-standard', () => {
    // Arrange
    const repository = enterRepository();

    // Act
    const failure = captureFailure(() => readStandardBook(repository.root));

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: SourceFailure.BookUnreadable,
      details: {
        findings: [],
        path: 'packages/book-standard',
      },
    });
  });
});
