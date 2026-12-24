import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'bun:test';

import { parse } from 'yaml';

import { captureFailure, enterRepository } from '../../../__tests__/repository.fixtures';
import { SourceFailure } from '../../../domain/source/errors';
import { readTagline } from '../brand.adapter';

const BRAND_FILE = 'packages/brand/brand.yaml';

describe('readTagline', () => {
  it("should read the tagline from the brand package's brand.yaml when it is given no file", () => {
    // Arrange
    const brand = parse(
      readFileSync(
        fileURLToPath(import.meta.resolve('@droneey/constitution-brand/brand.yaml')),
        'utf8',
      ),
    );

    const { repository } = enterRepository({});

    // Act
    const tagline = readTagline(repository);

    // Assert
    expect(tagline).toBe(brand.tagline);
  });

  it('should read the tagline from the brand it is given', () => {
    // Arrange
    const { repository, root } = enterRepository({
      files: {
        [BRAND_FILE]: 'version: 1\nwordmark:\n  - Constitution\ntagline: Rules\n',
      },
    });

    // Act
    const tagline = readTagline(repository, join(root, BRAND_FILE));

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
    const { repository, root } = enterRepository({
      files: {
        [BRAND_FILE]: brand,
      },
    });

    // Act
    const failure = captureFailure(() => readTagline(repository, join(root, BRAND_FILE)));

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
    const { repository, root } = enterRepository({});

    // Act
    const failure = captureFailure(() => readTagline(repository, join(root, BRAND_FILE)));

    // Assert
    expect(failure).toStrictEqual({
      code: 'ENOENT',
    });
  });
});
