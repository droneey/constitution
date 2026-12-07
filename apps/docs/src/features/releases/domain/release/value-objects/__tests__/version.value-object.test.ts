import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { VersionError } from '../../errors';
import { Version } from '../version.value-object';

const captureFailure = (create: () => Version): unknown => {
  try {
    return create();
  } catch (error) {
    return error instanceof VersionError
      ? {
          code: error.code,
          details: error.details,
        }
      : error;
  }
};

describe('Version.create', () => {
  it.each([
    '0.70.0',
    '10.20.30',
  ])('should keep %p, a release version', (text) => {
    // Act
    const version = Version.create(text);

    // Assert
    expect<string>(version).toBe(text);
  });

  it.each([
    {
      condition: 'it has a prefix',
      text: 'v0.70.0',
    },
    {
      condition: 'it has a suffix',
      text: '0.70.0-beta',
    },
    {
      condition: 'it has two parts',
      text: '0.70',
    },
    {
      condition: 'it has four parts',
      text: '0.69.2.1',
    },
    {
      condition: 'a part is a letter',
      text: '0.x.0',
    },
    {
      condition: 'a part is empty',
      text: '0..0',
    },
  ])('should refuse the text when $condition', ({ text }) => {
    // Act
    const failure = captureFailure(() => Version.create(text));

    // Assert
    expect(failure).toStrictEqual({
      code: 'version-not-semantic',
      details: {},
    });
  });
});

describe('Version.checkIsVersion', () => {
  it.each([
    {
      candidate: '1.2.3',
      condition: 'a version',
      expected: true,
    },
    {
      candidate: {
        toString: () => '1.2.3',
      },
      condition: 'no text, even one that reads as a version',
      expected: false,
    },
  ])('should tell $condition', ({ candidate, expected }) => {
    // Act
    const isVersion = Version.checkIsVersion(candidate);

    // Assert
    expect(isVersion).toBe(expected);
  });
});

const versionTexts = fc.oneof(
  fc.tuple(fc.nat(), fc.nat(), fc.nat()).map((parts) => parts.join('.')),
  fc.string({
    maxLength: 9,
    unit: fc.constantFrom(...'0123.v-'),
  }),
);

const checkKeepsOrRefuses = (text: string): boolean => {
  try {
    return Version.create(text) === text;
  } catch (error) {
    return error instanceof VersionError;
  }
};

describe('Version.create, for any text', () => {
  it('should keep the text as a version, or refuse it with a VersionError', () => {
    // Act
    const assertProperty = () => fc.assert(fc.property(versionTexts, checkKeepsOrRefuses));

    // Assert
    expect(assertProperty).not.toThrow();
  });
});
