import { afterEach, describe, expect, it } from 'bun:test';

import { StatementStatus } from '@droneey/constitution-model';

import { captureFailure, enterRepository } from '../../../__tests__/repository.fixtures';
import { SourceFailure } from '../../../domain/source/errors';
import { readStandardBook } from '../book.adapter';
import { createBookFolderFixture } from './book.fixtures';

const entered = {
  leave: (): void => undefined,
};

afterEach(() => {
  entered.leave();
  entered.leave = (): void => undefined;
});

describe('readStandardBook', () => {
  it('should read the book by its id, with a statement for each rule in their order', () => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: createBookFolderFixture('packages/book-standard'),
    });
    entered.leave = leave;

    // Act
    const book = readStandardBook(repository.root);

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
    // Arrange
    const { leave, repository } = enterRepository({
      files: Object.fromEntries(
        Object.entries(createBookFolderFixture('packages/book-standard')).filter(
          ([path]) => path !== 'packages/book-standard/core/chapter.yaml',
        ),
      ),
    });
    entered.leave = leave;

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

  it('should read packages/book-standard when the repository holds it', () => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: createBookFolderFixture('packages/book-standard'),
    });
    entered.leave = leave;

    // Act
    const book = readStandardBook(repository.root);

    // Assert
    expect(book.id).toBe('std');
  });

  it('should fail, naming the folder, when the repository holds no packages/book-standard', () => {
    // Arrange
    const { leave, repository } = enterRepository({});
    entered.leave = leave;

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
