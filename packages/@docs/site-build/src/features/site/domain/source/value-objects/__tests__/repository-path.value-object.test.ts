import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { captureFailure } from '#/__tests__/failure.fixtures';

import { InvalidValueError, ValueFailure } from '../../../shared/errors';
import { RepositoryPath } from '../repository-path.value-object';

describe('RepositoryPath.create', () => {
  it.each([
    'docs/guides/upgrade.md',
    '',
    '..notes.md',
  ])('should keep %p, a path inside the repository', (text) => {
    // Act
    const path = RepositoryPath.create(text);

    // Assert
    expect<string>(path).toBe(text);
  });

  it.each([
    {
      condition: 'it starts from the root of the file system',
      text: '/repository/README.md',
    },
    {
      condition: 'it leaves the repository',
      text: '../outside.md',
    },
    {
      condition: 'it names the folder above the repository',
      text: '..',
    },
    {
      condition: 'it climbs out of the repository below its first folder',
      text: 'docs/../../outside.md',
    },
  ])('should refuse the text when $condition', ({ text }) => {
    // Act
    const failure = captureFailure(() => RepositoryPath.create(text));

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: ValueFailure.PathOutsideRepository,
      details: {
        value: text,
      },
    });
  });
});

describe('RepositoryPath.checkIsRepositoryPath', () => {
  it('should answer false when the candidate is no text', () => {
    // Act
    const isInside = RepositoryPath.checkIsRepositoryPath(undefined);

    // Assert
    expect(isInside).toBe(false);
  });
});

describe('RepositoryPath.findPathBelow', () => {
  it.each([
    {
      condition: "the path's first folder only starts like the folder",
      path: 'docs-old/upgrade.md',
    },
    {
      condition: 'the path names the folder further down',
      path: 'packages/docs/upgrade.md',
    },
  ])('should give no path when $condition', ({ path }) => {
    // Arrange
    const folderPath = RepositoryPath.create('docs');
    const repositoryPath = RepositoryPath.create(path);

    // Act
    const below = RepositoryPath.findPathBelow(folderPath, repositoryPath);

    // Assert
    expect(below).toBeUndefined();
  });
});

const pathTexts = fc
  .array(fc.constantFrom('/', '..', '.', 'docs', 'a.md'), {
    maxLength: 5,
  })
  .map((parts) => parts.join(''));

const segments = fc.array(
  fc.string({
    maxLength: 6,
    minLength: 1,
    unit: fc.constantFrom(...'a.-'),
  }),
  {
    maxLength: 3,
    minLength: 1,
  },
);

const folderAndRests = fc.tuple(segments, segments).filter(([folder, rest]) =>
  [
    ...folder,
    ...rest,
  ].every((segment) => segment !== '..'),
);

const checkKeepsOrRefuses = (text: string): boolean => {
  try {
    return RepositoryPath.create(text) === text;
  } catch (error) {
    return error instanceof InvalidValueError && error.code === ValueFailure.PathOutsideRepository;
  }
};

const checkGivesTheRestBack = ([folder, rest]: [
  string[],
  string[],
]): boolean =>
  RepositoryPath.findPathBelow(
    RepositoryPath.create(folder.join('/')),
    RepositoryPath.create(
      [
        ...folder,
        ...rest,
      ].join('/'),
    ),
  ) === rest.join('/');

describe('RepositoryPath, for any text', () => {
  it('should keep the text as a path inside the repository, or refuse it as outside', () => {
    // Act
    const assertProperty = () => fc.assert(fc.property(pathTexts, checkKeepsOrRefuses));

    // Assert
    expect(assertProperty).not.toThrow();
  });

  it('should give back the path below a folder that the folder and it join into', () => {
    // Act
    const assertProperty = () => fc.assert(fc.property(folderAndRests, checkGivesTheRestBack));

    // Assert
    expect(assertProperty).not.toThrow();
  });
});
