import { compareCodePoints } from '../../shared/utils';

/** The kind of a parameter's value, which tells a `Value` apart. */
enum ValueKind {
  List = 'list',
  Number = 'number',
  Text = 'text',
}

/**
 * A parameter's value: a list of words,
 * as a record writes it or, once several lists tighten into one, distinct and in code-point order;
 * a number, a decimal allowed; or a text.
 */
type Value =
  | {
      readonly kind: ValueKind.List;
      readonly items: readonly string[];
    }
  | {
      readonly kind: ValueKind.Number;
      readonly number: number;
    }
  | {
      readonly kind: ValueKind.Text;
      readonly text: string;
    };

/**
 * How a parameter's values tighten: a higher or lower number, a subset or superset of a list,
 * or not at all.
 */
enum Tighten {
  Higher = 'higher',
  Lower = 'lower',
  Subset = 'subset',
  Superset = 'superset',
  Unordered = 'unordered',
}

const ORDERED_TIGHTENS = [
  Tighten.Higher,
  Tighten.Lower,
  Tighten.Subset,
  Tighten.Superset,
] as const;

type OrderedTighten = (typeof ORDERED_TIGHTENS)[number];

const listNumbers = (values: readonly Value[]): number[] =>
  values.flatMap((given) =>
    given.kind === ValueKind.Number
      ? [
          given.number,
        ]
      : [],
  );

const listLists = (values: readonly Value[]): (readonly string[])[] =>
  values.flatMap((given) =>
    given.kind === ValueKind.List
      ? [
          given.items,
        ]
      : [],
  );

const sortUnique = (words: Iterable<string>): string[] =>
  [
    ...new Set(words),
  ].sort(compareCodePoints);

const combine = (values: readonly Value[], tighten: OrderedTighten): Value | undefined => {
  if (tighten === Tighten.Lower || tighten === Tighten.Higher) {
    const numbers = listNumbers(values);

    if (numbers.length === 0) {
      return;
    }

    return {
      kind: ValueKind.Number,
      number: tighten === Tighten.Lower ? Math.min(...numbers) : Math.max(...numbers),
    };
  }

  const lists = listLists(values);
  const [first, ...rest] = lists;

  if (first === undefined) {
    return;
  }

  const words =
    tighten === Tighten.Superset
      ? lists.flat()
      : first.filter((word) => rest.every((list) => list.includes(word)));

  return {
    items: sortUnique(words),
    kind: ValueKind.List,
  };
};

const listParts = (given: Value): readonly (number | string)[] =>
  given.kind === ValueKind.List
    ? given.items
    : [
        given.kind === ValueKind.Number ? given.number : given.text,
      ];

const checkIsSameValue = (a: Value, b: Value): boolean => {
  const partsA = listParts(a);
  const partsB = listParts(b);

  return (
    a.kind === b.kind &&
    partsA.length === partsB.length &&
    partsA.every((part, index) => part === partsB[index])
  );
};

const listDistinct = (values: readonly Value[]): readonly Value[] =>
  values.filter(
    (given, index) => values.findIndex((other) => checkIsSameValue(other, given)) === index,
  );

const readValue = (raw: unknown): Value | undefined => {
  if (typeof raw === 'number') {
    return {
      kind: ValueKind.Number,
      number: raw,
    };
  }

  if (typeof raw === 'string') {
    return {
      kind: ValueKind.Text,
      text: raw,
    };
  }

  return Array.isArray(raw) && raw.every((word) => typeof word === 'string')
    ? {
        items: raw,
        kind: ValueKind.List,
      }
    : undefined;
};

const unwrapValue = (given: Value): number | string | readonly string[] => {
  switch (given.kind) {
    case ValueKind.List:
      return given.items;
    case ValueKind.Number:
      return given.number;
    case ValueKind.Text:
      return given.text;
  }
};

const writeValue = (given: Value): string =>
  given.kind === ValueKind.List ? JSON.stringify(given.items) : String(unwrapValue(given));

const Value = {
  checkIsSame: checkIsSameValue,
  combine,
  listDistinct,
  read: readValue,
  unwrap: unwrapValue,
  write: writeValue,
};

export type { OrderedTighten };
export { ORDERED_TIGHTENS, Tighten, Value, ValueKind };
