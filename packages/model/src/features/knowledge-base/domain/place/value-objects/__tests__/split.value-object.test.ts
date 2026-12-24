import { describe, expect, it } from 'bun:test';

import { checkIsGuarded, readSplitParts } from '../split.value-object';
import { readSplitLists } from './split.fixtures';

describe('readSplitParts', () => {
  it.each([
    {
      condition: 'the place has no list',
      exclude: [],
      include: [],
      lists: '[]',
    },
    {
      condition: 'its lists repeat a glob',
      exclude: [
        'T',
      ],
      include: [
        'A',
        'B',
      ],
      lists: '[[A, "!T"], [B, A, "!T"]]',
    },
    {
      condition: 'a reference is included and another negated',
      exclude: [
        'T',
        'U',
        'V',
      ],
      include: [
        'A',
      ],
      lists: '[[[[A, "!T"]], !not [[U], ["!V"]]]]',
    },
  ])(
    'should read the include part $include and the exclude part $exclude when $condition',
    ({ exclude, include, lists }) => {
      // Act
      const parts = readSplitParts(readSplitLists(lists));

      // Assert
      expect(parts).toStrictEqual({
        exclude,
        include,
      });
    },
  );
});

describe('checkIsGuarded', () => {
  it.each([
    {
      condition: 'the place has no list',
      isGuarded: true,
      lists: '[]',
    },
    {
      condition: 'its one list ends in its `!`',
      isGuarded: true,
      lists: '[[A, "!T"]]',
    },
    {
      condition: 'two lists end in the same `!` glob',
      isGuarded: true,
      lists: '[[A, "!T"], [B, "!T"]]',
    },
    {
      condition: 'a list holds no `!` beside one that does',
      isGuarded: false,
      lists: '[[A, "!T"], [B]]',
    },
    {
      condition: 'a positive glob follows a `!`',
      isGuarded: false,
      lists: '[["!T", A]]',
    },
    {
      condition: 'a positive glob follows a `!` that stands again after it',
      isGuarded: false,
      lists: '[[A, "!T", B, "!T"]]',
    },
    {
      condition: 'a `!` stands after a reference that holds the globs',
      isGuarded: true,
      lists: '[[[[A, "!U"]], "!T"]]',
    },
    {
      condition: "a glob beside a reference misses the reference's own `!`",
      isGuarded: false,
      lists: '[[A, [[B, "!U"]], "!T"]]',
    },
    {
      condition: 'a referenced list puts a positive glob after a `!`',
      isGuarded: false,
      lists: '[[[["!U", B]], "!U"]]',
    },
    {
      condition: 'one of two references puts a positive glob after a `!`',
      isGuarded: false,
      lists: '[[[[A]], [["!U", B]], "!U"]]',
    },
    {
      condition: 'a negated reference stands after the globs',
      isGuarded: true,
      lists: '[[A, !not [[T], [U]]]]',
    },
    {
      condition: 'a list with no `!` ends in another extension than the `!` globs',
      isGuarded: true,
      lists: '[["**/index.ts", "!**/routes/**/*.tsx"], ["**/index.css"]]',
    },
    {
      condition: 'a list with no `!` ends in the extension of a `!` glob',
      isGuarded: false,
      lists: '[["**/index.ts", "!**/routes/**/*.ts"], ["**/*.d.ts"]]',
    },
    {
      condition: 'a `!` glob ends in no extension',
      isGuarded: false,
      lists: '[["**/index.ts", "!**/routes/**"], ["**/index.css"]]',
    },
    {
      condition: 'a list with no `!` ends in no extension',
      isGuarded: false,
      lists: '[["**/index.ts", "!**/routes/**/*.ts"], ["**/index.*"]]',
    },
  ])('should answer $isGuarded when $condition', ({ isGuarded, lists }) => {
    // Act
    const answer = checkIsGuarded(readSplitLists(lists));

    // Assert
    expect(answer).toBe(isGuarded);
  });
});
