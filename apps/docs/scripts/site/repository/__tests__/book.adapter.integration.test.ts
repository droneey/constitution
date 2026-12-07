import { afterEach, describe, expect, it } from 'bun:test';

import { StatementStatus } from '@droneey/constitution-model';

import { SourceFailure } from '../../domain/source/errors';
import { readSiteBook, readStandardBook } from '../book.adapter';
import { bookFilesFixture, createBookFolderFixture } from './book.fixtures';
import { captureFailure, enterRepository } from './repository.fixtures';

const repository = {
  leave: (): void => undefined,
};

afterEach(() => {
  repository.leave();
  repository.leave = (): void => undefined;
});

describe('readSiteBook', () => {
  it('should read the book by its id, with a statement for each rule in their order', () => {
    // Act
    const book = readSiteBook(bookFilesFixture);

    // Assert
    expect({
      id: book.id,
      rules: book.read.rules.map(({ id }) => id),
      statements: book.statements.map(({ status }) => status),
    }).toStrictEqual({
      id: 'std',
      rules: book.read.rules.map(({ id }) => id),
      statements: [
        StatementStatus.Read,
        StatementStatus.Read,
        StatementStatus.Read,
        StatementStatus.Read,
        StatementStatus.Read,
      ],
    });
  });

  it('should fail, naming the book and each finding, when the model finds a breach in the book', () => {
    // Act
    const failure = captureFailure(() =>
      readSiteBook({
        files: bookFilesFixture.files.filter(({ path }) => path !== 'core/chapter.yaml'),
        name: 'standard-folder',
      }),
    );

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: SourceFailure.BookUnreadable,
      details: {
        findings: [
          'core: `core` holds no chapter.yaml',
        ],
        path: 'standard-folder',
      },
    });
  });
});

describe('readStandardBook', () => {
  it('should read packages/book-standard when the repository holds it', () => {
    // Arrange
    repository.leave = enterRepository({
      files: createBookFolderFixture('packages/book-standard'),
    }).leave;

    // Act
    const book = readStandardBook();

    // Assert
    expect(book.id).toBe('std');
  });

  it('should fail, naming the folder, when the repository holds no packages/book-standard', () => {
    // Arrange
    repository.leave = enterRepository({}).leave;

    // Act
    const failure = captureFailure(readStandardBook);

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
