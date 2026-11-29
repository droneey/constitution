import { describe, expect, it } from 'bun:test';

import { Tighten, Value, ValueKind } from '../value.value-object';

type OrderedTighten = Parameters<typeof Value.combine>[1];

const numberOf = (number: number): Value => ({
  kind: ValueKind.Number,
  number,
});

const listOf = (...items: string[]): Value => ({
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
      strictest: numberOf(2),
      tighten: Tighten.Lower,
      values: [
        numberOf(4),
        numberOf(2),
        numberOf(3),
      ],
    },
    {
      condition: 'the direction is higher over numbers',
      strictest: numberOf(4),
      tighten: Tighten.Higher,
      values: [
        numberOf(4),
        numberOf(2),
      ],
    },
    {
      condition: 'the direction is subset over lists',
      strictest: listOf('has', 'is'),
      tighten: Tighten.Subset,
      values: [
        listOf('is', 'has', 'can'),
        listOf('is', 'has'),
      ],
    },
    {
      condition: 'the direction is superset over lists',
      strictest: listOf('a', 'b'),
      tighten: Tighten.Superset,
      values: [
        listOf('a'),
        listOf('b'),
      ],
    },
    {
      condition: 'the direction is subset over a list and a number',
      strictest: listOf('a'),
      tighten: Tighten.Subset,
      values: [
        listOf('a'),
        numberOf(3),
      ],
    },
    {
      condition: 'the direction is superset over no list',
      strictest: undefined,
      tighten: Tighten.Superset,
      values: [
        numberOf(3),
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
        numberOf(1),
        numberOf(2),
      ],
      values: [
        numberOf(1),
        numberOf(2),
        numberOf(1),
      ],
    },
    {
      condition: 'two lists hold the same items in order',
      distinct: [
        listOf('a', 'b'),
        listOf('b', 'a'),
        listOf('a'),
      ],
      values: [
        listOf('a', 'b'),
        listOf('b', 'a'),
        listOf('a', 'b'),
        listOf('a'),
      ],
    },
    {
      condition: 'two texts are equal and a number differs in kind',
      distinct: [
        {
          kind: ValueKind.Text,
          text: 'x',
        },
        numberOf(1),
      ],
      values: [
        {
          kind: ValueKind.Text,
          text: 'x',
        },
        numberOf(1),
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
      a: listOf('a', 'b'),
      b: listOf('a', 'b'),
      isSame: true,
    },
    {
      condition: 'two lists hold the items in another order',
      a: listOf('a', 'b'),
      b: listOf('b', 'a'),
      isSame: false,
    },
    {
      condition: 'two numbers are equal',
      a: numberOf(2),
      b: numberOf(2),
      isSame: true,
    },
    {
      condition: 'one list holds the other and one item more',
      a: listOf('a'),
      b: listOf('a', 'b'),
      isSame: false,
    },
    {
      condition: 'two lists share only their first item',
      a: listOf('a', 'b'),
      b: listOf('a', 'c'),
      isSame: false,
    },
    {
      condition: 'two numbers differ',
      a: numberOf(2),
      b: numberOf(3),
      isSame: false,
    },
    {
      condition: 'a list and a text hold one word',
      a: listOf('ts'),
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
      a: numberOf(2),
      b: listOf('2'),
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
