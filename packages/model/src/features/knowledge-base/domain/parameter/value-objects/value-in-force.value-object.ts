import type { BookId, ChapterId } from '../../shelf/value-objects';
import { coreChapter, Shelf } from '../../shelf/value-objects';
import type { ConceptPlaces, Parameter, PathId, Setter } from './parameter.value-object';
import { Tighten, Value } from './value.value-object';

const checkOutranks = (shelf: Shelf, a: Setter, b: Setter): boolean => {
  if (a.book !== b.book) {
    const required: ReadonlySet<BookId | undefined> = Shelf.listRequiredBooks(shelf, a.book);

    return required.has(b.book);
  }

  const rankA = Shelf.getRank(shelf, a.chapter);
  const rankB = Shelf.getRank(shelf, b.chapter);

  return rankA > rankB || (rankA === rankB && Shelf.getAncestors(shelf, a.chapter).has(b.chapter));
};

interface Reading {
  readonly concepts: ConceptPlaces;
  readonly conditions: ReadonlySet<ChapterId>;
  readonly path: PathId | undefined;
}

const checkReaches = (setter: Setter, reading: Reading): boolean => {
  if (reading.conditions.has(setter.chapter) || setter.holdsIn.size === 0) {
    return true;
  }

  const { path } = reading;

  if (path !== undefined) {
    return [
      ...setter.holdsIn,
    ].some((concept) => reading.concepts.places.get(concept)?.has(path) ?? false);
  }

  return [
    ...reading.conditions,
  ].some(
    (chapter) =>
      chapter !== coreChapter &&
      [
        ...setter.holdsIn,
      ].some((concept) => reading.concepts.homes.get(concept) === chapter),
  );
};

interface ValueInForceQuestion {
  readonly concepts: ConceptPlaces;
  readonly conditions: ReadonlySet<ChapterId>;
  readonly declared: ReadonlySet<ChapterId>;
  readonly parameter: Parameter;
  readonly path: PathId | undefined;
  readonly setters: readonly Setter[];
}

const findValuesInForce = (shelf: Shelf, question: ValueInForceQuestion): readonly Value[] => {
  const reading: Reading = {
    concepts: question.concepts,
    conditions: new Set([
      coreChapter,
      ...question.conditions,
    ]),
    path: question.path,
  };
  const held = new Set([
    coreChapter,
    ...question.declared,
  ]);
  const candidates = question.setters.filter(
    (setter) => held.has(setter.chapter) && checkReaches(setter, reading),
  );
  const { fallback, tighten } = question.parameter;
  const fallbacks =
    fallback === undefined
      ? []
      : [
          fallback,
        ];

  if (tighten !== Tighten.Unordered) {
    const strictest = Value.combine(
      [
        ...fallbacks,
        ...candidates.map((setter) => setter.value),
      ],
      tighten,
    );

    return strictest === undefined
      ? []
      : [
          strictest,
        ];
  }

  const mostSpecific = candidates.filter(
    (setter) =>
      !candidates.some((other) => other !== setter && checkOutranks(shelf, other, setter)),
  );

  return mostSpecific.length === 0
    ? fallbacks
    : Value.listDistinct(mostSpecific.map((setter) => setter.value));
};

export { checkOutranks, findValuesInForce };
