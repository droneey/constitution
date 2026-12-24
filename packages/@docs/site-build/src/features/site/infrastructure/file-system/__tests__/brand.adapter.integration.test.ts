import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { captureFailure } from '#/__tests__/failure.fixtures';

import { enterRepository } from '../../../__tests__/repository.fixtures';
import { SourceFailure } from '../../../domain/source/errors';
import { readTagline } from '../brand.adapter';

const BRAND_FILE = 'packages/brand/brand.yaml';

describe('readTagline', () => {
  it('should read the tagline from the brand it is given', () => {
    // Arrange
    const repository = enterRepository({
      [BRAND_FILE]: 'version: 1\nwordmark:\n  - Constitution\ntagline: Rules\n',
    });

    // Act
    const tagline = readTagline(repository, join(repository.root, BRAND_FILE));

    // Assert
    expect(tagline).toBe('Rules');
  });

  it.each([
    {
      brand: 'version: 1\n',
      cause: 'ZodError',
      condition: 'has no tagline',
    },
    {
      brand: 'tagline: [Rules\n',
      cause: 'YAMLParseError',
      condition: 'holds no YAML',
    },
    {
      brand: 'tagline: *rules\n',
      cause: 'ReferenceError',
      condition: 'names an anchor it never sets',
    },
  ])('should fail, naming the file, when the brand $condition', ({ brand, cause }) => {
    // Arrange
    const repository = enterRepository({
      [BRAND_FILE]: brand,
    });

    // Act
    const failure = captureFailure(() =>
      readTagline(repository, join(repository.root, BRAND_FILE)),
    );

    // Assert
    expect(failure).toStrictEqual({
      cause,
      code: SourceFailure.FileMalformed,
      details: {
        path: BRAND_FILE,
      },
    });
  });

  it('should let the failure to read a missing brand through as it is', () => {
    // Arrange
    const repository = enterRepository();

    // Act
    const failure = captureFailure(() =>
      readTagline(repository, join(repository.root, BRAND_FILE)),
    );

    // Assert
    expect(failure).toStrictEqual({
      code: 'ENOENT',
    });
  });
});
