import type { YamlValue } from '../../../../domain/document/value-objects';
import type { PlaceTranslation } from '../../../../domain/place/value-objects';
import { translateBookPlace } from '../../../../domain/preset/services';
import type { PlaceReading } from '../../../../domain/preset/value-objects';
import type { ParsedInput } from '../../shared/parse-chapters';
import { InputStatus, parseChapters } from '../../shared/parse-chapters';
import type { BookAndLibrary } from '../../shared/read-joined-book';
import { createReadJoinedBook } from '../../shared/read-joined-book';
import type { ReadingDependencies } from '../read-book';

/**
 * A book, the books it may require, and a reading of a `!regex` place one of its presets writes.
 */
interface PlaceQuestion {
  readonly book: BookAndLibrary;
  readonly reading: PlaceReading;
}

/** A reading of a place as its caller writes it: the unit's chapters by their ids, unparsed. */
interface UnvalidatedPlaceReading {
  readonly declared: readonly string[];
  readonly place: YamlValue;
}

/** A place question as its caller writes it, before {@link parsePlaceQuestion}. */
interface UnvalidatedPlaceQuestion {
  readonly book: BookAndLibrary;
  readonly reading: UnvalidatedPlaceReading;
}

/** Parses a place question, refusing it with every chapter's id that is empty. */
const parsePlaceQuestion = (unvalidated: UnvalidatedPlaceQuestion): ParsedInput<PlaceQuestion> => {
  const { reading } = unvalidated;
  const declared = parseChapters('reading.declared', reading.declared);

  return declared.problems.length > 0
    ? {
        status: InputStatus.Refused,
        problems: declared.problems,
      }
    : {
        input: {
          book: unvalidated.book,
          reading: {
            declared: declared.chapters,
            place: reading.place,
          },
        },
        status: InputStatus.Parsed,
      };
};

/**
 * Translates a preset's `!regex` place into the regex a tool reads,
 * for a unit of the declared chapters.
 * It answers `no-place` where the value is no place, and `unwritable`, with the concept,
 * where that concept's markers combine more negated globs than a regex is written for.
 */
const createTranslatePlace =
  (ports: ReadingDependencies) =>
  (input: PlaceQuestion): PlaceTranslation => {
    const { read } = createReadJoinedBook(ports)(input.book);

    return translateBookPlace(read, input.reading);
  };

export type { PlaceQuestion, UnvalidatedPlaceQuestion, UnvalidatedPlaceReading };
export { createTranslatePlace, parsePlaceQuestion };
