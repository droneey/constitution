import type { Join } from '../../place/value-objects';
import type { BookId, ChapterId } from '../../shelf/value-objects';
import type { Tighten, Value } from './value.value-object';

type ConceptId = string;
type PathId = string;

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

interface ConceptPlaces {
  readonly homes: ReadonlyMap<ConceptId, ChapterId>;
  readonly places: ReadonlyMap<ConceptId, ReadonlySet<PathId>>;
}

// Why: a value is read for one file, so each place a setter's `in` names holds that file or nothing.
const atPath = (
  setters: readonly Setter[],
  join: Pick<Join, 'decide'>,
  path: PathId | undefined,
): ConceptPlaces['places'] =>
  new Map(
    setters.flatMap((setter) =>
      [
        ...setter.holdsIn,
      ].map((concept) => [
        concept,
        new Set(
          path !== undefined && join.decide(concept, path).isMarked
            ? [
                path,
              ]
            : [],
        ),
      ]),
    ),
  );

const ConceptPlaces = {
  atPath,
};

export type { Parameter, PathId, Setter };
export { ConceptPlaces };
