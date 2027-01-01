import type { Join } from '../../place/value-objects';
import type { BookId, ChapterId } from '../../shelf/value-objects';
import { coreChapter } from '../../shelf/value-objects';
import type { Tighten, Value } from './value.value-object';

type ConceptId = string;

// Why: `fallback` undefined is `default: null`, which only a project can give.
interface Parameter {
  readonly fallback: Value | undefined;
  readonly tighten: Tighten;
}

interface Setter {
  readonly book: BookId | undefined;
  readonly chapter: ChapterId;
  readonly holdsIn: ReadonlySet<ConceptId>;
  readonly value: Value;
}

const Setter = {
  checkIsEverywhere: (setter: Setter): boolean =>
    setter.chapter === coreChapter || setter.holdsIn.size === 0,
};

interface ConceptPlaces {
  readonly homes: ReadonlyMap<ConceptId, ChapterId>;
  readonly places: ReadonlyMap<ConceptId, ReadonlySet<string>>;
}

const listPlacesAtPath = (
  setters: readonly Setter[],
  join: Pick<Join, 'decide'>,
  path: string | undefined,
): ConceptPlaces['places'] =>
  new Map(
    setters.flatMap((setter) =>
      [
        ...setter.holdsIn,
      ].map((concept) => [
        concept,
        new Set(
          path !== undefined &&
            join.decide({
              concept,
              path,
            }).isMarked
            ? [
                path,
              ]
            : [],
        ),
      ]),
    ),
  );

const ConceptPlaces = {
  listPlacesAtPath,
};

export type { Parameter };
export { ConceptPlaces, Setter };
