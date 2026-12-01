import { describe, expect, it } from 'bun:test';

import type { SplitItem, SplitList } from '../split.value-object';
import { checkIsGuarded, readSplitParts } from '../split.value-object';

const buildGlob = (glob: string): SplitItem => ({
  glob,
  isNegated: false,
});

const buildNot = (glob: string): SplitItem => ({
  glob,
  isNegated: true,
});

const buildReference = (lists: readonly SplitList[], isNegated = false): SplitItem => ({
  isNegated,
  lists,
});

describe('readSplitParts', () => {
  it.each<{
    readonly condition: string;
    readonly exclude: readonly string[];
    readonly include: readonly string[];
    readonly lists: readonly SplitList[];
  }>([
    {
      condition: 'the place has no list',
      exclude: [],
      include: [],
      lists: [],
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
      lists: [
        [
          buildGlob('A'),
          buildNot('T'),
        ],
        [
          buildGlob('B'),
          buildGlob('A'),
          buildNot('T'),
        ],
      ],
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
      lists: [
        [
          buildReference([
            [
              buildGlob('A'),
              buildNot('T'),
            ],
          ]),
          buildReference(
            [
              [
                buildGlob('U'),
              ],
              [
                buildNot('V'),
              ],
            ],
            true,
          ),
        ],
      ],
    },
  ])(
    'should read the include part $include and the exclude part $exclude when $condition',
    ({ exclude, include, lists }) => {
      // Act
      const parts = readSplitParts(lists);

      // Assert
      expect(parts).toStrictEqual({
        exclude,
        include,
      });
    },
  );
});

describe('checkIsGuarded', () => {
  it.each<{
    readonly condition: string;
    readonly isGuarded: boolean;
    readonly lists: readonly SplitList[];
  }>([
    {
      condition: 'the place has no list',
      isGuarded: true,
      lists: [],
    },
    {
      condition: 'its one list ends in its `!`',
      isGuarded: true,
      lists: [
        [
          buildGlob('A'),
          buildNot('T'),
        ],
      ],
    },
    {
      condition: 'two lists end in the same `!` glob',
      isGuarded: true,
      lists: [
        [
          buildGlob('A'),
          buildNot('T'),
        ],
        [
          buildGlob('B'),
          buildNot('T'),
        ],
      ],
    },
    {
      condition: 'a list holds no `!` beside one that does',
      isGuarded: false,
      lists: [
        [
          buildGlob('A'),
          buildNot('T'),
        ],
        [
          buildGlob('B'),
        ],
      ],
    },
    {
      condition: 'a positive glob follows a `!`',
      isGuarded: false,
      lists: [
        [
          buildNot('T'),
          buildGlob('A'),
        ],
      ],
    },
    {
      condition: 'a positive glob follows a `!` that stands again after it',
      isGuarded: false,
      lists: [
        [
          buildGlob('A'),
          buildNot('T'),
          buildGlob('B'),
          buildNot('T'),
        ],
      ],
    },
    {
      condition: 'a `!` stands after a reference that holds the globs',
      isGuarded: true,
      lists: [
        [
          buildReference([
            [
              buildGlob('A'),
              buildNot('U'),
            ],
          ]),
          buildNot('T'),
        ],
      ],
    },
    {
      condition: "a glob beside a reference misses the reference's own `!`",
      isGuarded: false,
      lists: [
        [
          buildGlob('A'),
          buildReference([
            [
              buildGlob('B'),
              buildNot('U'),
            ],
          ]),
          buildNot('T'),
        ],
      ],
    },
    {
      condition: 'a referenced list puts a positive glob after a `!`',
      isGuarded: false,
      lists: [
        [
          buildReference([
            [
              buildNot('U'),
              buildGlob('B'),
            ],
          ]),
          buildNot('U'),
        ],
      ],
    },
    {
      condition: 'one of two references puts a positive glob after a `!`',
      isGuarded: false,
      lists: [
        [
          buildReference([
            [
              buildGlob('A'),
            ],
          ]),
          buildReference([
            [
              buildNot('U'),
              buildGlob('B'),
            ],
          ]),
          buildNot('U'),
        ],
      ],
    },
    {
      condition: 'a negated reference stands after the globs',
      isGuarded: true,
      lists: [
        [
          buildGlob('A'),
          buildReference(
            [
              [
                buildGlob('T'),
              ],
              [
                buildGlob('U'),
              ],
            ],
            true,
          ),
        ],
      ],
    },
    {
      condition: 'a list with no `!` ends in another extension than the `!` globs',
      isGuarded: true,
      lists: [
        [
          buildGlob('**/index.ts'),
          buildNot('**/routes/**/*.tsx'),
        ],
        [
          buildGlob('**/index.css'),
        ],
      ],
    },
    {
      condition: 'a list with no `!` ends in the extension of a `!` glob',
      isGuarded: false,
      lists: [
        [
          buildGlob('**/index.ts'),
          buildNot('**/routes/**/*.ts'),
        ],
        [
          buildGlob('**/*.d.ts'),
        ],
      ],
    },
    {
      condition: 'a `!` glob ends in no extension',
      isGuarded: false,
      lists: [
        [
          buildGlob('**/index.ts'),
          buildNot('**/routes/**'),
        ],
        [
          buildGlob('**/index.css'),
        ],
      ],
    },
    {
      condition: 'a list with no `!` ends in no extension',
      isGuarded: false,
      lists: [
        [
          buildGlob('**/index.ts'),
          buildNot('**/routes/**/*.ts'),
        ],
        [
          buildGlob('**/index.*'),
        ],
      ],
    },
  ])('should answer $isGuarded when $condition', ({ isGuarded, lists }) => {
    // Act
    const answer = checkIsGuarded(lists);

    // Assert
    expect(answer).toBe(isGuarded);
  });
});
