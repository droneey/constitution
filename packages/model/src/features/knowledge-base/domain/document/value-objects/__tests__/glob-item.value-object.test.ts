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
      condition: 'its only `!` comes later',
      globItem: {
        glob: 'src/!a',
        isFolder: false,
        isNegated: false,
      },
      text: 'src/!a',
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
