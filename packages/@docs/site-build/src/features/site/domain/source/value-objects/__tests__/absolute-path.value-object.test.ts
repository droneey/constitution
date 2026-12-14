import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { InvalidValueError, ValueFailure } from '../../../shared/errors';
import { captureFailure } from '../../../shared/errors/__tests__/invalid-value.fixtures';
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
      code: ValueFailure.PathNotAbsolute,
      details: {
        value: text,
      },
    });
  });
});

describe('AbsolutePath.checkIsAbsolutePath', () => {
  it.each([
    {
      candidate: '/repository',
      condition: 'a path from the root',
      expected: true,
    },
    {
      candidate: 'repository',
      condition: 'a path from the working folder',
      expected: false,
    },
    {
      candidate: 1,
      condition: 'no text',
      expected: false,
    },
  ])('should answer $expected when the candidate is $condition', ({ candidate, expected }) => {
    // Act
    const isAbsolute = AbsolutePath.checkIsAbsolutePath(candidate);

    // Assert
    expect(isAbsolute).toBe(expected);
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
