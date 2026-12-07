import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'bun:test';

import { parse } from 'yaml';

import { SourceFailure } from '../../domain/source/errors';
import { readTagline } from '../brand.adapter';
import { captureFailure, enterRepository } from './repository.fixtures';

const BRAND_FILE = 'packages/brand/brand.yaml';

const repository = {
  leave: (): void => undefined,
  root: '',
};

afterEach(() => {
  repository.leave();
});

describe('readTagline', () => {
  it("should read the tagline from the brand package's brand.yaml when it is given no file", () => {
    // Arrange
    const brand = parse(
      readFileSync(
        fileURLToPath(import.meta.resolve('@droneey/constitution-brand/brand.yaml')),
        'utf8',
      ),
    );

    // Act
    const tagline = readTagline();

    // Assert
    expect(tagline).toBe(brand.tagline);
  });

  it('should read the tagline from the brand it is given', () => {
    // Arrange
    ({ leave: repository.leave, root: repository.root } = enterRepository({
      files: {
        [BRAND_FILE]: 'version: 1\nwordmark:\n  - Constitution\ntagline: Rules\n',
      },
    }));

    // Act
    const tagline = readTagline(join(repository.root, BRAND_FILE));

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
    ({ leave: repository.leave, root: repository.root } = enterRepository({
      files: {
        [BRAND_FILE]: brand,
      },
    }));

    // Act
    const failure = captureFailure(() => readTagline(join(repository.root, BRAND_FILE)));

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
    ({ leave: repository.leave, root: repository.root } = enterRepository({}));

    // Act
    const failure = captureFailure(() => readTagline(join(repository.root, BRAND_FILE)));

    // Assert
    expect(failure).toStrictEqual({
      code: 'ENOENT',
    });
  });
});
