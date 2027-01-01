import { describe, expect, it } from 'bun:test';

import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { requireDefined } from '../../../shared/utils';
import type { RegexPlace } from '../../value-objects';
import {
  decideGlobList,
  readGlobList,
  readRegexPlace,
  TranslationStatus,
} from '../../value-objects';
import { join } from '../../value-objects/__tests__/join.fixtures';
import { translateGlob, translatePlace } from '../translation.service';

const readPlace = (text: string): RegexPlace =>
  requireDefined(readRegexPlace(readYaml(text)), 'the text writes no place');

describe('translatePlace', () => {
  it.each([
    {
      condition: 'a concept with one folder glob',
      place: `\${marker.feature}`,
      translated: '^(?:(?=(src/features/[^/]*/)(?=.))|(?:src/features/[^/]*/.))',
    },
    {
      condition: 'a concept guarded by a later negation',
      place: `\${marker.area}`,
      translated:
        '^(?:(?=((?:(?!src/features/old/.)src/features/[^/]*/))(?=.))|(?:(?!src/features/old/.)(?:src/features/[^/]*/.)))',
    },
    {
      condition: 'a concept of two led tails',
      place: `\${marker.layer}`,
      translated:
        '^(?:(?=((?:(?!(?:|.*?/)application/.)(?:|.*?/)(?:application|domain)/|(?:|.*?/)application/))(?=.))|(?:(?:|.*?/)domain/.|(?:|.*?/)application/.))',
    },
    {
      condition: 'a concept guarded by two later negations',
      place: `\${marker.holes}`,
      translated: '^(?:(?=((?:(?!src/a/.|src/b/.)src/))(?=.))|(?:(?!src/a/.|src/b/.)src/.))',
    },
    {
      condition:
        'a concept whose guards hold in sets that apply to more alternatives than larger sets',
      place: `\${marker.gate}`,
      translated:
        '^(?:(?=((?:(?!x/.)(?!y/.)(?!l/.)(?:a|b|l|q|w|x|y)/|(?!x/.)(?!l/.)(?:a|b|l|w|x|y)/|(?!x/.)(?!y/.)(?:l|q|w|x|y)/|(?!l/.)(?:a|b|l|x)/|(?!x/.)(?:l|w|x|y)/|(?:l|x)/))(?=.))|(?:(?:(?:q/.|y/.|w/.)|x/.)|(?:(?:a/.|b/.)|l/.)))',
    },
    {
      condition: 'a concept of led tails at different depths',
      place: `\${marker.deep}`,
      translated:
        '^(?:(?=((?:(?!(?:|.*?/)a/b/c/.)(?:|.*?/)(?:a|a/b/c)/|(?:|.*?/)a/b/c/))(?=.))|(?:(?:|.*?/)a/.|(?:|.*?/)a/b/c/.))',
    },
    {
      condition: 'a concept of led tails whose depths and names order them apart',
      place: `\${marker.tier}`,
      translated:
        '^(?:(?=((?:|.*?/)(?:b|c|a/c)/)(?=.))|(?:(?:|.*?/)c/.|(?:|.*?/)a/c/.|(?:|.*?/)b/.))',
    },
    {
      condition: 'a concept of folders and a file',
      place: `\${marker.spread}`,
      translated: String.raw`^(?:(?=((?:(?!lib/(?:|.*?/)b/.|x\.md(?:/|$))(?!x\.md(?:/|$))(?:lib/(?:|.*?/)b|src/a)/|(?!lib/(?:|.*?/)b/.|x\.md(?:/|$))src/a/|(?!x\.md(?:/|$))lib/(?:|.*?/)b/))(?=.))|(?:src/a/.|lib/(?:|.*?/)b/.|x\.md(?:/|$)))`,
    },
    {
      condition: 'a concept of no folder instance',
      place: `\${marker.file}`,
      translated: String.raw`^(?:(?:|.*?/)[^/]*\.md(?:/|$))`,
    },
    {
      condition: 'a whole and its part, captured',
      place: `\${marker.feature}/\${marker.file}`,
      translated: String.raw`^(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))((?:src/features/[^/]*)/)[^/]+$`,
    },
    {
      condition: 'a whole guarded at two levels and its part, captured',
      place: `\${marker.fenced}/\${marker.file}`,
      translated: String.raw`^(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))((?:(?!lib/.)(?!src/features/old/.)src/features/[^/]*)/)[^/]+$`,
    },
    {
      condition: 'a captured concept and an uncaptured whole and part',
      place: `["\${marker.feature}", "\${marker.feature}/\${marker.file}"]`,
      translated: String.raw`^(?=(?:(?=(src/features/[^/]*/)(?=.))|(?:src/features/[^/]*/.)))(?=(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))(?:src/features/[^/]*)/[^/]+$)`,
    },
    {
      condition: 'a concept written twice',
      place: `["\${marker.file}", "\${marker.file}"]`,
      translated: String.raw`^(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))(?=(?:(?:|.*?/)[^/]*\.md(?:/|$)))`,
    },
    {
      condition: 'a whole of no folder instance',
      place: `\${marker.file}/\${marker.feature}`,
      translated: '^(?!)',
    },
    {
      condition: 'a whole that refers to itself',
      place: `\${marker.loop}/\${marker.file}`,
      translated: '^(?!)',
    },
    {
      condition: 'a concept that refers to itself',
      place: `\${marker.loop}`,
      translated: '^(?:(?!))',
    },
    {
      condition: 'a concept of no marker',
      place: `\${marker.unknown}`,
      translated: '^(?!)',
    },
  ])('should translate the place when it is $condition', ({ place, translated }) => {
    // Act
    const translation = translatePlace(readPlace(place), join);

    // Assert
    expect(translation).toStrictEqual({
      regex: translated,
      status: TranslationStatus.Translated,
    });
  });

  it('should capture the outermost instance of a place', () => {
    // Arrange
    const regex = new RegExp(translatePlace(readPlace(`\${marker.layer}`), join).regex, 'g');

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
  it.each([
    'tests/acceptance/fixtures/**',
    'fixtures/*.gen',
    'data/',
    '**/*.snap',
  ])('should mark the paths the glob marks as a glob list when it is %s', (glob) => {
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
            readGlobList([
              glob,
            ]),
            path,
          ).isMarked,
      ),
    );
  });
});
