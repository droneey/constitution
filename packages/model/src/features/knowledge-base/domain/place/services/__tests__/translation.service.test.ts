import { describe, expect, it } from 'bun:test';

import type { RegexPlace } from '../../value-objects';
import { decideGlobList, TranslationStatus } from '../../value-objects';
import { join } from '../../value-objects/__tests__/join.fixtures';
import { translateGlob, translatePlace } from '../translation.service';

describe('translatePlace', () => {
  it.each<{
    readonly condition: string;
    readonly place: RegexPlace;
    readonly translated: string;
  }>([
    {
      condition: 'a concept with one folder glob',
      place: [
        [
          'feature',
        ],
      ],
      translated: '^(?:(?=(src/features/[^/]*/)(?=.))|(?:src/features/[^/]*/.))',
    },
    {
      condition: 'a concept guarded by a later negation',
      place: [
        [
          'area',
        ],
      ],
      translated:
        '^(?:(?=((?:(?!src/features/old/.)src/features/[^/]*/))(?=.))|(?:(?!src/features/old/.)(?:src/features/[^/]*/.)))',
    },
    {
      condition: 'a concept of two led tails',
      place: [
        [
          'layer',
        ],
      ],
      translated:
        '^(?:(?=((?:(?!(?:|.*?/)application/.)(?:|.*?/)(?:application|domain)/|(?:|.*?/)application/))(?=.))|(?:(?:|.*?/)domain/.|(?:|.*?/)application/.))',
    },
    {
      condition: 'a concept guarded by two later negations',
      place: [
        [
          'holes',
        ],
      ],
      translated: '^(?:(?=((?:(?!src/a/.|src/b/.)src/))(?=.))|(?:(?!src/a/.|src/b/.)src/.))',
    },
    {
      condition:
        'a concept whose guards hold in sets that apply to more alternatives than larger sets',
      place: [
        [
          'gate',
        ],
      ],
      translated:
        '^(?:(?=((?:(?!x/.)(?!y/.)(?!l/.)(?:a|b|l|q|w|x|y)/|(?!x/.)(?!l/.)(?:a|b|l|w|x|y)/|(?!x/.)(?!y/.)(?:l|q|w|x|y)/|(?!l/.)(?:a|b|l|x)/|(?!x/.)(?:l|w|x|y)/|(?:l|x)/))(?=.))|(?:(?:(?:q/.|y/.|w/.)|x/.)|(?:(?:a/.|b/.)|l/.)))',
    },
    {
      condition: 'a concept of led tails at different depths',
      place: [
        [
          'deep',
        ],
      ],
      translated:
        '^(?:(?=((?:(?!(?:|.*?/)a/b/c/.)(?:|.*?/)(?:a|a/b/c)/|(?:|.*?/)a/b/c/))(?=.))|(?:(?:|.*?/)a/.|(?:|.*?/)a/b/c/.))',
    },
    {
      condition: 'a concept of led tails whose depths and names order them apart',
      place: [
        [
          'tier',
        ],
      ],
      translated:
        '^(?:(?=((?:|.*?/)(?:b|c|a/c)/)(?=.))|(?:(?:|.*?/)c/.|(?:|.*?/)a/c/.|(?:|.*?/)b/.))',
    },
    {
      condition: 'a concept of folders and a file',
      place: [
        [
          'spread',
        ],
      ],
      translated: String.raw`^(?:(?=((?:(?!lib/(?:|.*?/)b/.|x\.md(?:/|$))(?!x\.md(?:/|$))(?:lib/(?:|.*?/)b|src/a)/|(?!lib/(?:|.*?/)b/.|x\.md(?:/|$))src/a/|(?!x\.md(?:/|$))lib/(?:|.*?/)b/))(?=.))|(?:src/a/.|lib/(?:|.*?/)b/.|x\.md(?:/|$)))`,
    },
    {
      condition: 'a concept of no folder instance',
      place: [
        [
          'file',
        ],
      ],
      translated: String.raw`^(?:(?:|.*?/)[^/]*\.md(?:/|$))`,
    },
    {
      condition: 'a whole and its part, captured',
      place: [
        [
          'feature',
          'file',
        ],
      ],
      translated: String.raw`^(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))((?:src/features/[^/]*)/)[^/]+$`,
    },
    {
      condition: 'a whole guarded at two levels and its part, captured',
      place: [
        [
          'fenced',
          'file',
        ],
      ],
      translated: String.raw`^(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))((?:(?!lib/.)(?!src/features/old/.)src/features/[^/]*)/)[^/]+$`,
    },
    {
      condition: 'a captured concept and an uncaptured whole and part',
      place: [
        [
          'feature',
        ],
        [
          'feature',
          'file',
        ],
      ],
      translated: String.raw`^(?=(?:(?=(src/features/[^/]*/)(?=.))|(?:src/features/[^/]*/.)))(?=(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))(?:src/features/[^/]*)/[^/]+$)`,
    },
    {
      condition: 'a concept written twice',
      place: [
        [
          'file',
        ],
        [
          'file',
        ],
      ],
      translated: String.raw`^(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))`,
    },
    {
      condition: 'a whole of no folder instance',
      place: [
        [
          'file',
          'feature',
        ],
      ],
      translated: '^(?!)',
    },
    {
      condition: 'a whole that refers to itself',
      place: [
        [
          'loop',
          'file',
        ],
      ],
      translated: '^(?!)',
    },
    {
      condition: 'a concept that refers to itself',
      place: [
        [
          'loop',
        ],
      ],
      translated: '^(?:(?!))',
    },
    {
      condition: 'a concept of no marker',
      place: [
        [
          'unknown',
        ],
      ],
      translated: '^(?!)',
    },
  ])('should translate the place when it is $condition', ({ place, translated }) => {
    // Act
    const translation = translatePlace(place, join);

    // Assert
    expect(translation).toStrictEqual({
      regex: translated,
      status: TranslationStatus.Translated,
    });
  });

  it('should capture the outermost instance of a place', () => {
    // Arrange
    const regex = new RegExp(
      translatePlace(
        [
          [
            'layer',
          ],
        ],
        join,
      ).regex,
      'g',
    );

    // Act
    const found: readonly (readonly string[])[] = [
      ...'src/domain/a/domain/x.ts'.matchAll(regex),
    ];

    // Assert
    expect(found).toStrictEqual([
      [
        '',
        'src/domain/',
      ],
    ]);
  });
});

describe('translateGlob', () => {
  it.each<{
    readonly glob: string;
  }>([
    {
      glob: 'tests/acceptance/fixtures/**',
    },
    {
      glob: 'fixtures/*.gen',
    },
    {
      glob: 'data/',
    },
    {
      glob: '**/*.snap',
    },
  ])('should mark the paths the glob marks as a glob list when it is $glob', ({ glob }) => {
    // Arrange
    const regex = new RegExp(translateGlob(glob));
    const paths = [
      'tests/acceptance/fixtures/one/a.ts',
      'tests/acceptance/fixturesx/a.ts',
      'fixtures/a.gen',
      'fixtures/a.gen/b.ts',
      'fixtures/agen',
      'data',
      'data/a.csv',
      'src/data/a.csv',
      'src/__snapshots__/a.snap',
      'a.snapx',
    ];

    // Act
    const marked = paths.filter((path) => regex.test(path));

    // Assert
    expect(marked).toStrictEqual(
      paths.filter(
        (path) =>
          decideGlobList(
            [
              glob,
            ],
            path,
          ).isMarked,
      ),
    );
  });
});
