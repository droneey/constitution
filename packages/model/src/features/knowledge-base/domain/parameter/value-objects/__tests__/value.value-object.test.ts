import { describe, expect, it } from 'bun:test';

import { Tighten, Value, ValueKind } from '../value.value-object';

type OrderedTighten = Parameters<typeof Value.combine>[1];

const buildNumber = (number: number): Value => ({
  kind: ValueKind.Number,
  number,
});

const buildList = (...items: string[]): Value => ({
  items,
  kind: ValueKind.List,
});

describe('Value.combine', () => {
  it.each<{
    condition: string;
    strictest: Value | undefined;
    tighten: OrderedTighten;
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
        {
          kind: ValueKind.Text,
          text: 'x',
        },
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
  it.each<{
    condition: string;
    distinct: readonly Value[];
    values: readonly Value[];
  }>([
    {
      condition: 'two numbers are equal',
      distinct: [
        buildNumber(1),
        buildNumber(2),
      ],
      values: [
        buildNumber(1),
        buildNumber(2),
        buildNumber(1),
      ],
    },
    {
      condition: 'two lists hold the same items in order',
      distinct: [
        buildList('a', 'b'),
        buildList('b', 'a'),
        buildList('a'),
      ],
      values: [
        buildList('a', 'b'),
        buildList('b', 'a'),
        buildList('a', 'b'),
        buildList('a'),
      ],
    },
    {
      condition: 'two texts are equal and a number differs in kind',
      distinct: [
        {
          kind: ValueKind.Text,
          text: 'x',
        },
        buildNumber(1),
      ],
      values: [
        {
          kind: ValueKind.Text,
          text: 'x',
        },
        buildNumber(1),
        {
          kind: ValueKind.Text,
          text: 'x',
        },
      ],
    },
  ])('should keep each value once when $condition', ({ distinct, values }) => {
    // Act
    const kept = Value.listDistinct(values);

    // Assert
    expect(kept).toStrictEqual(distinct);
  });
});

describe('Value.read', () => {
  it.each<{
    readonly condition: string;
    readonly raw: unknown;
    readonly converted: ReturnType<typeof Value.read>;
  }>([
    {
      condition: 'it is a number',
      raw: 4,
      converted: {
        kind: ValueKind.Number,
        number: 4,
      },
    },
    {
      condition: 'it is a text',
      raw: 'ts',
      converted: {
        kind: ValueKind.Text,
        text: 'ts',
      },
    },
    {
      condition: 'it is a list of texts',
      raw: [
        'a',
        'b',
      ],
      converted: {
        items: [
          'a',
          'b',
        ],
        kind: ValueKind.List,
      },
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

describe('Value.checkIsSame', () => {
  it.each<{
    readonly condition: string;
    readonly a: Value;
    readonly b: Value;
    readonly isSame: boolean;
  }>([
    {
      condition: 'two lists hold the same items in order',
      a: buildList('a', 'b'),
      b: buildList('a', 'b'),
      isSame: true,
    },
    {
      condition: 'two lists hold the items in another order',
      a: buildList('a', 'b'),
      b: buildList('b', 'a'),
      isSame: false,
    },
    {
      condition: 'two numbers are equal',
      a: buildNumber(2),
      b: buildNumber(2),
      isSame: true,
    },
    {
      condition: 'one list holds the other and one item more',
      a: buildList('a'),
      b: buildList('a', 'b'),
      isSame: false,
    },
    {
      condition: 'two lists share only their first item',
      a: buildList('a', 'b'),
      b: buildList('a', 'c'),
      isSame: false,
    },
    {
      condition: 'two numbers differ',
      a: buildNumber(2),
      b: buildNumber(3),
      isSame: false,
    },
    {
      condition: 'a list and a text hold one word',
      a: buildList('ts'),
      b: {
        kind: ValueKind.Text,
        text: 'ts',
      },
      isSame: false,
    },
    {
      condition: 'two texts differ',
      a: {
        kind: ValueKind.Text,
        text: 'ts',
      },
      b: {
        kind: ValueKind.Text,
        text: 'js',
      },
      isSame: false,
    },
    {
      condition: 'a number and a list differ in kind',
      a: buildNumber(2),
      b: buildList('2'),
      isSame: false,
    },
    {
      condition: 'two texts are equal',
      a: {
        kind: ValueKind.Text,
        text: 'ts',
      },
      b: {
        kind: ValueKind.Text,
        text: 'ts',
      },
      isSame: true,
    },
  ])('should answer $isSame when $condition', ({ a, b, isSame }) => {
    // Act
    const answer = Value.checkIsSame(a, b);

    // Assert
    expect(answer).toBe(isSame);
  });
});
