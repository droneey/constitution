import { describe, expect, it } from 'bun:test';

import { checkIsMember, checkIsStrictSubset, mapById } from '../members.utils';

enum Shade {
  Dark = 'dark',
  Light = 'light',
  Pale = 'pale',
}

const LIGHT_SHADES = [
  Shade.Light,
  Shade.Pale,
] as const;

describe('checkIsMember', () => {
  it.each<{
    readonly condition: string;
    readonly isMember: boolean;
    readonly shade: unknown;
  }>([
    {
      condition: 'when the list holds the value',
      isMember: true,
      shade: Shade.Pale,
    },
    {
      condition: 'when the value is another of the whole set',
      isMember: false,
      shade: Shade.Dark,
    },
    {
      condition: 'when the value is of no member type',
      isMember: false,
      shade: undefined,
    },
  ])('should hold the value a member of the list: $isMember $condition', ({ isMember, shade }) => {
    // Act
    const isFound = checkIsMember(LIGHT_SHADES, shade);

    // Assert
    expect(isFound).toBe(isMember);
  });
});

describe('checkIsStrictSubset', () => {
  it.each([
    {
      condition: 'the second holds the first and more',
      isStrictSubset: true,
      subset: 'a',
      superset: 'ab',
    },
    {
      condition: 'the two are equal',
      isStrictSubset: false,
      subset: 'a',
      superset: 'a',
    },
    {
      condition: 'the first holds a member the second lacks',
      isStrictSubset: false,
      subset: 'c',
      superset: 'ab',
    },
    {
      condition: 'the smaller first holds a member the second lacks beside one it holds',
      isStrictSubset: false,
      subset: 'ac',
      superset: 'abd',
    },
  ])(
    'should hold the first set strictly within the second: $isStrictSubset when $condition',
    ({ isStrictSubset, subset, superset }) => {
      // Act
      const answer = checkIsStrictSubset({
        subset: new Set(subset),
        superset: new Set(superset),
      });

      // Assert
      expect(answer).toBe(isStrictSubset);
    },
  );
});

describe('mapById', () => {
  it('should map each record by its id, a later record of an id kept', () => {
    // Arrange
    const darkSpoon = {
      id: 'spoon',
      shade: Shade.Dark,
    };
    const fork = {
      id: 'fork',
      shade: Shade.Light,
    };
    const paleSpoon = {
      id: 'spoon',
      shade: Shade.Pale,
    };

    // Act
    const mapped = mapById([
      darkSpoon,
      fork,
      paleSpoon,
    ]);

    // Assert
    expect([
      ...mapped,
    ]).toStrictEqual([
      [
        'spoon',
        paleSpoon,
      ],
      [
        'fork',
        fork,
      ],
    ]);
  });
});
