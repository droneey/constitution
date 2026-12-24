import { describe, expect, it } from 'bun:test';

import { Tighten, Value } from '../value.value-object';
import { buildList, buildNumber, buildText } from './parameter.fixtures';

describe('Value.combine', () => {
  it.each<{
    condition: string;
    strictest: Value | undefined;
    tighten: Parameters<typeof Value.combine>[1];
    values: readonly Value[];
  }>([
    {
      condition: 'the direction is lower over numbers',
      strictest: buildNumber(2),
      tighten: Tighten.Lower,
      values: [
        buildNumber(4),
        buildNumber(2),
        buildNumber(3),
      ],
    },
    {
      condition: 'the direction is higher over numbers',
      strictest: buildNumber(4),
      tighten: Tighten.Higher,
      values: [
        buildNumber(4),
        buildNumber(2),
      ],
    },
    {
      condition: 'the direction is subset over lists',
      strictest: buildList('has', 'is'),
      tighten: Tighten.Subset,
      values: [
        buildList('is', 'has', 'can'),
        buildList('is', 'has'),
      ],
    },
    {
      condition: 'the direction is superset over lists',
      strictest: buildList('a', 'b'),
      tighten: Tighten.Superset,
      values: [
        buildList('a'),
        buildList('b'),
      ],
    },
    {
      condition: 'the direction is subset over a list and a number',
      strictest: buildList('a'),
      tighten: Tighten.Subset,
      values: [
        buildList('a'),
        buildNumber(3),
      ],
    },
    {
      condition: 'the direction is superset over no list',
      strictest: undefined,
      tighten: Tighten.Superset,
      values: [
        buildNumber(3),
      ],
    },
    {
      condition: 'the direction is lower over no number',
      strictest: undefined,
      tighten: Tighten.Lower,
      values: [
        buildText('x'),
      ],
    },
  ])('should give the strictest value when $condition', ({ strictest, tighten, values }) => {
    // Act
    const combined = Value.combine(values, tighten);

    // Assert
    expect(combined).toStrictEqual(strictest);
  });
});

describe('Value.listDistinct', () => {
  it('should keep each value once, one that differs in kind, order, length or an item kept beside', () => {
    // Arrange
    const distinct = [
      buildNumber(1),
      buildNumber(2),
      buildList('a', 'b'),
      buildList('b', 'a'),
      buildList('a'),
      buildList('a', 'c'),
      buildText('a'),
      buildText('b'),
      buildText('1'),
    ];

    // Act
    const kept = Value.listDistinct([
      ...distinct,
      buildNumber(1),
      buildList('a', 'b'),
      buildText('a'),
    ]);

    // Assert
    expect(kept).toStrictEqual(distinct);
  });
});

describe('Value.read', () => {
  it.each<{
    readonly condition: string;
    readonly raw: unknown;
    readonly converted: Value | undefined;
  }>([
    {
      condition: 'it is a number',
      raw: 4,
      converted: buildNumber(4),
    },
    {
      condition: 'it is a text',
      raw: 'ts',
      converted: buildText('ts'),
    },
    {
      condition: 'it is a list of texts',
      raw: [
        'a',
        'b',
      ],
      converted: buildList('a', 'b'),
    },
    {
      condition: 'it is a list holding a number',
      raw: [
        'a',
        1,
      ],
      converted: undefined,
    },
    {
      condition: 'it is no value',
      raw: undefined,
      converted: undefined,
    },
  ])('should read what the record writes when $condition', ({ converted, raw }) => {
    // Act
    const read = Value.read(raw);

    // Assert
    expect(read).toStrictEqual(converted);
  });
});
