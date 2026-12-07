import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { GlobItem } from '../glob-item.value-object';
import { writeVariable } from '../read-mark.value-object';

describe('GlobItem.read', () => {
  it.each<{
    readonly condition: string;
    readonly globItem: GlobItem;
    readonly text: string;
  }>([
    {
      condition: 'it is a folder glob',
      globItem: {
        glob: 'src/**/',
        isFolder: true,
        isNegated: false,
      },
      text: 'src/**/',
    },
    {
      condition: 'it is a glob negated twice',
      globItem: {
        glob: 'src/old.ts',
        isFolder: false,
        isNegated: true,
      },
      text: '!!src/old.ts',
    },
    {
      condition: 'it is a negated marker reference',
      globItem: {
        concept: 'code',
        isNegated: true,
      },
      text: `!${writeVariable('marker.code')}`,
    },
  ])('should read the glob item a text writes when $condition', ({ globItem, text }) => {
    // Act
    const read = GlobItem.read(text);

    // Assert
    expect(read).toStrictEqual(globItem);
  });
});

describe('GlobItem.checkIsNegated', () => {
  it.each<{
    readonly condition: string;
    readonly isNegated: boolean;
    readonly text: string;
  }>([
    {
      condition: 'it opens with a `!`',
      isNegated: true,
      text: '!src/',
    },
    {
      condition: 'its `!` comes later',
      isNegated: false,
      text: 'src/!a',
    },
  ])('should hold a glob negated: $isNegated when $condition', ({ isNegated, text }) => {
    // Act
    const answer = GlobItem.checkIsNegated(text);

    // Assert
    expect(answer).toBe(isNegated);
  });
});

describe('GlobItem.removeNegation', () => {
  it.each<{
    readonly condition: string;
    readonly glob: string;
    readonly text: string;
  }>([
    {
      condition: 'it opens with `!`',
      glob: 'src/!a',
      text: '!!src/!a',
    },
    {
      condition: 'its only `!` comes later',
      glob: 'src/!a',
      text: 'src/!a',
    },
  ])('should remove every leading `!` and keep the rest when $condition', ({ glob, text }) => {
    // Act
    const removed = GlobItem.removeNegation(text);

    // Assert
    expect(removed).toBe(glob);
  });
});

describe('GlobItem.checkIsFolder', () => {
  it.each<{
    readonly condition: string;
    readonly isFolder: boolean;
    readonly text: string;
  }>([
    {
      condition: 'it ends in a slash',
      isFolder: true,
      text: 'src/',
    },
    {
      condition: 'it ends in a file name',
      isFolder: false,
      text: 'src/a.ts',
    },
  ])('should hold a glob a folder: $isFolder when $condition', ({ isFolder, text }) => {
    // Act
    const answer = GlobItem.checkIsFolder(text);

    // Assert
    expect(answer).toBe(isFolder);
  });
});

describe('GlobItem.removeFolderEnd', () => {
  it.each<{
    readonly condition: string;
    readonly glob: string;
    readonly text: string;
  }>([
    {
      condition: 'it ends in a slash',
      glob: 'src',
      text: 'src/',
    },
    {
      condition: 'it ends in a file name',
      glob: 'src/a.ts',
      text: 'src/a.ts',
    },
  ])('should write a glob as $glob when $condition', ({ glob, text }) => {
    // Act
    const written = GlobItem.removeFolderEnd(text);

    // Assert
    expect(written).toBe(glob);
  });
});

describe('GlobItem.checkIsEmpty', () => {
  it.each<{
    readonly condition: string;
    readonly isEmpty: boolean;
    readonly text: string;
  }>([
    {
      condition: 'it is only negations',
      isEmpty: true,
      text: '!!',
    },
    {
      condition: 'it holds a name after its negation',
      isEmpty: false,
      text: '!a',
    },
  ])('should hold a glob empty: $isEmpty when $condition', ({ isEmpty, text }) => {
    // Act
    const answer = GlobItem.checkIsEmpty(text);

    // Assert
    expect(answer).toBe(isEmpty);
  });
});

describe('GlobItem.checkHasBrace', () => {
  it.each<{
    readonly condition: string;
    readonly hasBrace: boolean;
    readonly text: string;
  }>([
    {
      condition: 'it writes alternatives in braces',
      hasBrace: true,
      text: 'src/{a,b}.ts',
    },
    {
      condition: 'its only brace opens a variable',
      hasBrace: false,
      text: `src/${writeVariable('unit.top')}.ts`,
    },
  ])('should hold a glob to write a brace: $hasBrace when $condition', ({ hasBrace, text }) => {
    // Act
    const answer = GlobItem.checkHasBrace(text);

    // Assert
    expect(answer).toBe(hasBrace);
  });
});

const globTexts = fc
  .tuple(
    fc.constantFrom('', '!', '!!'),
    fc.oneof(
      fc.string({
        maxLength: 8,
        unit: fc.constantFrom(...'*/.a{}!'),
      }),
      fc
        .string({
          maxLength: 4,
          unit: fc.constantFrom(...'ab.'),
        })
        .map((concept) => writeVariable(`marker.${concept}`)),
    ),
  )
  .map(([negation, glob]) => `${negation}${glob}`);

const checkKeepsNegation = (text: string): boolean =>
  GlobItem.read(text).isNegated === GlobItem.checkIsNegated(text);

describe('GlobItem.read, for any text', () => {
  it('should read a glob or a reference, negated where the text is', () => {
    // Act
    const asserting = () => fc.assert(fc.property(globTexts, checkKeepsNegation));

    // Assert
    expect(asserting).not.toThrow();
  });
});
