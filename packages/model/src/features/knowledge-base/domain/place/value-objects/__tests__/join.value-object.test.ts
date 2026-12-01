import { describe, expect, it } from 'bun:test';

import type { Decision } from '../glob-list.value-object';
import { createJoinView } from '../join.value-object';
import type { PlaceItem } from '../place-items.value-object';
import type { SplitList } from '../split.value-object';
import { join, unscopedJoin } from './join.fixtures';

describe('createJoin', () => {
  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly members: readonly string[];
  }>([
    {
      concept: 'feature',
      condition: 'markers of the concept lie in scope and outside it',
      members: [
        'feature',
      ],
    },
    {
      concept: 'unit',
      condition: "a marker's concept is a kind of it",
      members: [
        'module',
      ],
    },
  ])(
    'should list the markers of $concept placed in scope when $condition',
    ({ concept, members }) => {
      // Act
      const listed = join.listMembers(concept);

      // Assert
      expect(listed).toStrictEqual(members);
    },
  );

  it('should list every marker of the concept when the join reads no scope', () => {
    // Act
    const listed = unscopedJoin.listMembers('feature');

    // Assert
    expect(listed).toStrictEqual([
      'feature',
      'feature-vue',
      'feature-web',
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly globs: readonly string[];
    readonly marker: string;
  }>([
    {
      condition: 'the marker exists',
      globs: [
        'src/features/*/',
      ],
      marker: 'feature',
    },
    {
      condition: 'no marker marks it',
      globs: [],
      marker: 'unknown',
    },
  ])('should list the globs of $marker when $condition', ({ globs, marker }) => {
    // Act
    const listed = join.listGlobs(marker);

    // Assert
    expect(listed).toStrictEqual(globs);
  });

  it.each<{
    readonly condition: string;
    readonly decision: Decision;
    readonly path: string;
  }>([
    {
      condition: "its reference's place holds the path",
      decision: {
        chain: new Set([
          'src/features/a/',
        ]),
        isMarked: true,
      },
      path: 'src/features/a/x.ts',
    },
    {
      condition: 'its later `!` glob holds the path',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      path: 'src/features/old/x.ts',
    },
  ])("should decide $path by one marker's own list when $condition", ({ decision, path }) => {
    // Act
    const decided = join.decideMarker({
      marker: 'area',
      path,
    });

    // Assert
    expect(decided).toStrictEqual(decision);
  });

  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly decision: Decision;
    readonly path: string;
  }>([
    {
      concept: 'feature',
      condition: 'a folder glob of its marker holds the path',
      decision: {
        chain: new Set([
          'src/features/a/',
        ]),
        isMarked: true,
      },
      path: 'src/features/a/x.ts',
    },
    {
      concept: 'area',
      condition: "its marker reads another marker's place that holds the path",
      decision: {
        chain: new Set([
          'src/features/a/',
        ]),
        isMarked: true,
      },
      path: 'src/features/a/x.ts',
    },
    {
      concept: 'area',
      condition: 'its marker excludes the folder that holds the path',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      path: 'src/features/old/x.ts',
    },
    {
      concept: 'loop',
      condition: 'its marker reads its own place',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      path: 'src/x.ts',
    },
    {
      concept: 'unit',
      condition: 'a marker of a kind of it holds the path',
      decision: {
        chain: new Set([
          'src/modules/m/',
        ]),
        isMarked: true,
      },
      path: 'src/modules/m/x.ts',
    },
    {
      concept: 'feature',
      condition: 'no glob holds the path',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      path: 'other/x.ts',
    },
  ])(
    'should decide whether $concept marks $path when $condition',
    ({ concept, decision, path }) => {
      // Act
      const decided = join.decide({
        concept,
        path,
      });

      // Assert
      expect(decided).toStrictEqual(decision);
    },
  );

  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly hasInstance: boolean;
  }>([
    {
      concept: 'feature',
      condition: 'its marker names folders by a wildcard',
      hasInstance: true,
    },
    {
      concept: 'area',
      condition: 'its marker reads the place of a concept with folder instances',
      hasInstance: true,
    },
    {
      concept: 'file',
      condition: 'its marker marks files',
      hasInstance: false,
    },
    {
      concept: 'none',
      condition: 'its marker only excludes',
      hasInstance: false,
    },
    {
      concept: 'loop',
      condition: 'its marker reads its own place',
      hasInstance: false,
    },
  ])(
    'should answer $hasInstance to whether $concept has folder instances when $condition',
    ({ concept, hasInstance }) => {
      // Act
      const answer = join.checkHasInstance(concept);

      // Assert
      expect(answer).toBe(hasInstance);
    },
  );

  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly isEmpty: boolean;
  }>([
    {
      concept: 'none',
      condition: 'its marker only excludes',
      isEmpty: true,
    },
    {
      concept: 'loop',
      condition: 'its marker reads its own place',
      isEmpty: true,
    },
    {
      concept: 'bear-first',
      condition: 'its marker reads only a place that excludes',
      isEmpty: true,
    },
    {
      concept: 'area',
      condition: 'its marker reads a place of folders',
      isEmpty: false,
    },
  ])(
    'should answer $isEmpty to whether $concept marks nothing when $condition',
    ({ concept, isEmpty }) => {
      // Act
      const answer = join.checkIsEmpty(concept);

      // Assert
      expect(answer).toBe(isEmpty);
    },
  );

  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly isMixed: boolean;
  }>([
    {
      concept: 'file',
      condition: 'its marker marks files',
      isMixed: true,
    },
    {
      concept: 'feature',
      condition: 'its marker marks folders alone',
      isMixed: false,
    },
    {
      concept: 'mix',
      condition: 'its marker reads a place of files',
      isMixed: true,
    },
    {
      concept: 'nested',
      condition: 'its marker reads a place of folders',
      isMixed: false,
    },
    {
      concept: 'outer',
      condition: 'its marker reads a place of folders and files',
      isMixed: true,
    },
    {
      concept: 'none',
      condition: 'its marker only excludes',
      isMixed: false,
    },
    {
      concept: 'bear-first',
      condition: 'its marker reads only a place that excludes',
      isMixed: false,
    },
    {
      concept: 'pure',
      condition: 'its marker marks a folder and excludes files',
      isMixed: false,
    },
  ])(
    'should answer $isMixed to whether $concept mixes folders and files when $condition',
    ({ concept, isMixed }) => {
      // Act
      const answer = join.checkIsMixed(concept);

      // Assert
      expect(answer).toBe(isMixed);
    },
  );

  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly isRanked: boolean;
  }>([
    {
      concept: 'feature',
      condition: 'it has one folder glob',
      isRanked: true,
    },
    {
      concept: 'file',
      condition: 'it has no folder glob',
      isRanked: true,
    },
    {
      concept: 'area',
      condition: 'it reads a place of one folder glob',
      isRanked: true,
    },
    {
      concept: 'layer',
      condition: 'its folder globs are tails led by any folders, of one depth',
      isRanked: true,
    },
    {
      concept: 'spread',
      condition: 'some of its folder globs are no tail led by any folders',
      isRanked: false,
    },
    {
      concept: 'deep',
      condition: 'its led tails lie more than one folder apart',
      isRanked: false,
    },
    {
      concept: 'tail',
      condition: 'one of its folder globs ends in any folders',
      isRanked: false,
    },
    {
      concept: 'outer',
      condition: 'it reads a place whose folder globs are not ranked',
      isRanked: false,
    },
    {
      concept: 'near',
      condition: 'its led tails lie one folder apart',
      isRanked: true,
    },
    {
      concept: 'layer-doc',
      condition: 'its led tails of one depth lie beside a file glob',
      isRanked: true,
    },
  ])(
    'should answer $isRanked to whether $concept is ranked when $condition',
    ({ concept, isRanked }) => {
      // Act
      const answer = join.checkIsRanked(concept);

      // Assert
      expect(answer).toBe(isRanked);
    },
  );

  it.each<{
    readonly condition: string;
    readonly globs: readonly string[];
    readonly concept: string;
    readonly isBroken: boolean;
    readonly isExact: boolean;
    readonly negations: number;
  }>([
    {
      condition: 'it excludes a folder',
      globs: [
        '!src/**',
      ],
      negations: 1,
      isBroken: false,
      isExact: true,
      concept: 'none',
    },
    {
      condition: "it excludes another marker's place",
      globs: [
        '!src/features/*/**',
      ],
      negations: 1,
      isBroken: false,
      isExact: true,
      concept: 'neg-ref',
    },
    {
      condition: 'it reads, after another item, a place that excludes',
      globs: [
        'src/**',
        '!src/**',
      ],
      negations: 1,
      isBroken: false,
      isExact: false,
      concept: 'bear',
    },
    {
      condition: 'it reads, first, a place that excludes',
      globs: [
        '!src/**',
      ],
      negations: 1,
      isBroken: false,
      isExact: true,
      concept: 'bear-first',
    },
    {
      condition: 'no marker marks it',
      globs: [],
      negations: 0,
      isBroken: false,
      isExact: true,
      concept: 'unknown',
    },
    {
      condition: 'it reads its own place',
      globs: [],
      negations: 0,
      isBroken: true,
      isExact: false,
      concept: 'loop',
    },
    {
      condition: 'it reads, beside a glob, a place that reads its own place',
      globs: [
        'src/**',
      ],
      negations: 0,
      isBroken: true,
      isExact: false,
      concept: 'loose',
    },
    {
      condition: 'it excludes the place of a concept no marker marks',
      globs: [],
      negations: 0,
      isBroken: false,
      isExact: true,
      concept: 'neg-none',
    },
    {
      condition: 'it excludes a place that excludes',
      globs: [
        '!!src/**',
      ],
      negations: 1,
      isBroken: true,
      isExact: false,
      concept: 'neg-bear',
    },
    {
      condition: 'it reads a place of two markers that exclude',
      globs: [
        '!a/**',
        '!b/**',
      ],
      negations: 1,
      isBroken: false,
      isExact: false,
      concept: 'twins',
    },
  ])(
    'should splice $concept with $negations negations, exact $isExact and broken $isBroken when $condition',
    ({ concept, globs, isBroken, isExact, negations }) => {
      // Act
      const spliced = join.splice(concept);

      // Assert
      expect(spliced).toStrictEqual({
        globs,
        isBroken,
        isExact,
        negations,
      });
    },
  );

  it("should splice a concept's place as its markers' globs, an instance glob as all the folder holds", () => {
    // Act
    const spliced = join.splice('area');

    // Assert
    expect(spliced).toStrictEqual({
      globs: [
        'src/features/*/**',
        '!src/features/old/**',
      ],
      isBroken: false,
      isExact: true,
      negations: 1,
    });
  });

  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly lists: readonly SplitList[];
  }>([
    {
      concept: 'area',
      condition: "it reads another marker's place and excludes a folder",
      lists: [
        [
          {
            isNegated: false,
            lists: [
              [
                {
                  glob: 'src/features/*/**',
                  isNegated: false,
                },
              ],
            ],
          },
          {
            glob: 'src/features/old/**',
            isNegated: true,
          },
        ],
      ],
    },
    {
      concept: 'loop',
      condition: 'it reads its own place',
      lists: [
        [
          {
            isNegated: false,
            lists: [],
          },
        ],
      ],
    },
    {
      concept: 'unknown',
      condition: 'no marker marks it',
      lists: [],
    },
  ])(
    'should list the lists of $concept as a split reads them when $condition',
    ({ concept, lists }) => {
      // Act
      const listed = join.listLists(concept);

      // Assert
      expect(listed).toStrictEqual(lists);
    },
  );

  it.each<{
    readonly captured: number | undefined;
    readonly condition: string;
    readonly items: readonly PlaceItem[];
  }>([
    {
      captured: 1,
      condition: 'a later item has folder instances and an earlier one none',
      items: [
        [
          'file',
        ],
        [
          'feature',
        ],
      ],
    },
    {
      captured: undefined,
      condition: 'no item has folder instances',
      items: [
        [
          'file',
        ],
      ],
    },
  ])('should capture item $captured when $condition', ({ captured, items }) => {
    // Act
    const index = join.capture(items);

    // Assert
    expect(index).toBe(captured);
  });
});

describe('createJoinView', () => {
  it('should answer each question of a concept as the join does of the name it qualifies to', () => {
    // Arrange
    const view = createJoinView(join, (concept) => concept.replace(/^own\//, ''));

    // Act
    const answers = [
      view.capture([
        [
          'own/file',
        ],
        [
          'own/feature',
          'own/file',
        ],
      ]),
      view.checkHasInstance('own/feature'),
      view.checkIsEmpty('own/none'),
      view.checkIsMixed('own/mix'),
      view.checkIsRanked('own/spread'),
      view.decide({
        concept: 'own/feature',
        path: 'src/features/a/x.ts',
      }),
      view.decideMarker({
        marker: 'feature',
        path: 'src/features/a/x.ts',
      }),
      view.listGlobs('feature'),
      view.listLists('own/area'),
      view.listMembers('own/unit'),
      view.splice('own/area'),
    ];

    // Assert
    expect(answers).toStrictEqual([
      join.capture([
        [
          'file',
        ],
        [
          'feature',
          'file',
        ],
      ]),
      join.checkHasInstance('feature'),
      join.checkIsEmpty('none'),
      join.checkIsMixed('mix'),
      join.checkIsRanked('spread'),
      join.decide({
        concept: 'feature',
        path: 'src/features/a/x.ts',
      }),
      join.decideMarker({
        marker: 'feature',
        path: 'src/features/a/x.ts',
      }),
      join.listGlobs('feature'),
      join.listLists('area'),
      join.listMembers('unit'),
      join.splice('area'),
    ]);
  });
});
