import { BookValues } from '../../../../domain/contents/value-objects';
import { findBookValueInForce } from '../../../../domain/parameter/services';
import type { ValueReading, ValuesInForce } from '../../../../domain/parameter/value-objects';
import { parseChapters } from '../../shared/parse-chapters';
import type { ParsedInput } from '../../shared/parsed-input';
import { InputStatus } from '../../shared/parsed-input';
import type { BookAndLibrary } from '../../shared/read-joined-book';
import { createReadJoinedBook } from '../../shared/read-joined-book';
import type { ReadingDependencies } from '../read-book';

/** A book, the books it may require, and a reading of one of its parameters. */
interface ValueQuestion {
  readonly book: BookAndLibrary;
  readonly reading: ValueReading;
}

/** A reading of a parameter as its caller writes it: the chapters by their ids, unparsed. */
interface UnvalidatedValueReading {
  readonly conditions: readonly string[];
  readonly declared: readonly string[];
  readonly parameter: string;
  readonly path: string | undefined;
}

/** A value question as its caller writes it, before {@link parseValueQuestion}. */
interface UnvalidatedValueQuestion {
  readonly book: BookAndLibrary;
  readonly reading: UnvalidatedValueReading;
}

/** Parses a value question, refusing it with every chapter's id that is empty. */
const parseValueQuestion = (unvalidated: UnvalidatedValueQuestion): ParsedInput<ValueQuestion> => {
  const { reading } = unvalidated;
  const conditions = parseChapters('reading.conditions', reading.conditions);
  const declared = parseChapters('reading.declared', reading.declared);
  const problems = [
    ...conditions.problems,
    ...declared.problems,
  ];

  return problems.length > 0
    ? {
        status: InputStatus.Refused,
        problems,
      }
    : {
        input: {
          book: unvalidated.book,
          reading: {
            conditions: conditions.chapters,
            declared: declared.chapters,
            parameter: reading.parameter,
            path: reading.path,
          },
        },
        status: InputStatus.Parsed,
      };
};

/**
 * Finds the values of a parameter in force for a reader of a book.
 * It answers `unknown` where neither the book nor a book it requires holds the parameter,
 * and `known` with the values in force otherwise,
 * none where neither the parameter's default nor a `sets` reaches the reader.
 */
const createFindValueInForce =
  (ports: ReadingDependencies) =>
  (input: ValueQuestion): ValuesInForce => {
    const { read } = createReadJoinedBook(ports)(input.book);

    return findBookValueInForce(
      {
        read,
        values: BookValues.create(read),
      },
      input.reading,
    );
  };

export type { UnvalidatedValueQuestion, UnvalidatedValueReading, ValueQuestion };
export { createFindValueInForce, parseValueQuestion };
