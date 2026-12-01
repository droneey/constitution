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
  it.each<{
    readonly a: readonly string[];
    readonly b: readonly string[];
    readonly condition: string;
    readonly isStrictSubset: boolean;
  }>([
    {
      a: [
        'react',
      ],
      b: [
        'react',
        'web',
      ],
      condition: 'when the second holds the first and more',
      isStrictSubset: true,
    },
    {
      a: [
        'react',
      ],
      b: [
        'react',
      ],
      condition: 'when the two are equal',
      isStrictSubset: false,
    },
    {
      a: [
        'python',
      ],
      b: [
        'react',
        'web',
      ],
      condition: 'when the first holds a member the second lacks',
      isStrictSubset: false,
    },
    {
      a: [
        'react',
        'python',
      ],
      b: [
        'react',
        'web',
        'ios',
      ],
      condition: 'when the smaller first holds a member the second lacks beside one it holds',
      isStrictSubset: false,
    },
  ])(
    'should hold the first set strictly within the second: $isStrictSubset $condition',
    ({ a, b, isStrictSubset }) => {
      // Act
      const answer = checkIsStrictSubset({
        subset: new Set(a),
        superset: new Set(b),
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
