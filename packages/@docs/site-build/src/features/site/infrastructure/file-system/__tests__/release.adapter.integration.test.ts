import { afterEach, describe, expect, it } from 'bun:test';

import { captureFailure, enterRepository } from '../../../__tests__/repository.fixtures';
import { SourceFailure } from '../../../domain/source/errors';
import { readRelease } from '../release.adapter';

const entered = {
  leave: (): void => undefined,
};

afterEach(() => {
  entered.leave();
});

describe('readRelease', () => {
  it.each([
    '1.2.3',
    '10.20.30',
  ])("should read the release %s from the standard book's package", (version) => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'packages/book-standard/package.json': `{ "name": "@droneey/constitution-book-standard", "version": "${version}" }`,
      },
    });
    entered.leave = leave;

    // Act
    const release = readRelease(repository);

    // Assert
    expect(release).toBe(version);
  });

  it.each([
    {
      cause: 'ZodError',
      condition: 'the package has no version',
      manifest: '{ "name": "@droneey/constitution-book-standard" }',
    },
    {
      cause: 'ZodError',
      condition: 'its version is not a release',
      manifest: '{ "version": "next" }',
    },
    {
      cause: 'ZodError',
      condition: 'its version carries a prefix',
      manifest: '{ "version": "v1.2.3" }',
    },
    {
      cause: 'ZodError',
      condition: 'its version carries a suffix',
      manifest: '{ "version": "1.2.3-next" }',
    },
    {
      cause: 'SyntaxError',
      condition: 'the package holds no JSON',
      manifest: '{ "version": ',
    },
  ])('should fail, naming the file, when $condition', ({ cause, manifest }) => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'packages/book-standard/package.json': manifest,
      },
    });
    entered.leave = leave;

    // Act
    const failure = captureFailure(() => readRelease(repository));

    // Assert
    expect(failure).toStrictEqual({
      cause,
      code: SourceFailure.FileMalformed,
      details: {
        path: 'packages/book-standard/package.json',
      },
    });
  });
});
