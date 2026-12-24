import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { captureFailure } from '#/__tests__/failure.fixtures';

import { InvalidValueError, ValueFailure } from '../../../shared/errors';
import { AbsolutePath } from '../absolute-path.value-object';

describe('AbsolutePath.create', () => {
  it('should keep a path from the root of the file system', () => {
    // Act
    const path = AbsolutePath.create('/repository/README.md');

    // Assert
    expect<string>(path).toBe('/repository/README.md');
  });

  it('should refuse a path from the working folder', () => {
    // Arrange
    const text = 'docs/guides/upgrade.md';

    // Act
    const failure = captureFailure(() => AbsolutePath.create(text));

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: ValueFailure.PathNotAbsolute,
      details: {
        value: text,
      },
    });
  });
});

describe('AbsolutePath.checkIsAbsolutePath', () => {
  it('should answer false when the candidate is no text', () => {
    // Act
    const isAbsolute = AbsolutePath.checkIsAbsolutePath(1);

    // Assert
    expect(isAbsolute).toBe(false);
  });
});

const pathTexts = fc.string({
  maxLength: 8,
  unit: fc.constantFrom(...'/a.'),
});

const checkKeepsOrRefuses = (text: string): boolean => {
  try {
    return AbsolutePath.create(text) === text;
  } catch (error) {
    return error instanceof InvalidValueError && error.code === ValueFailure.PathNotAbsolute;
  }
};

describe('AbsolutePath.create, for any text', () => {
  it('should keep the text as an absolute path, or refuse it as not absolute', () => {
    // Act
    const assertProperty = () => fc.assert(fc.property(pathTexts, checkKeepsOrRefuses));

    // Assert
    expect(assertProperty).not.toThrow();
  });
});
