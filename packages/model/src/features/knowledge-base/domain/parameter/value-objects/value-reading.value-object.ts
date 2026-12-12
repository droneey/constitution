import type { ChapterId } from '../../shelf/value-objects';
import type { Value } from './value.value-object';

/** A reading of a parameter: the reader's chapters, the unit's, and the file or none. */
interface ValueReading {
  readonly conditions: readonly ChapterId[];
  readonly declared: readonly ChapterId[];
  readonly parameter: string;
  readonly path: string | undefined;
}

/**
 * Whether the parameter a {@link ValueReading} names is one the book or a book it requires holds.
 */
enum ParameterStatus {
  Known = 'known',
  Unknown = 'unknown',
}

/**
 * What a {@link ValueReading} answers: the parameter unknown; or known, with its values in force,
 * none where neither its default nor a `sets` reaches the reader.
 */
type ValuesInForce =
  | {
      readonly status: ParameterStatus.Unknown;
    }
  | {
      readonly status: ParameterStatus.Known;
      readonly values: readonly Value[];
    };

export type { ValueReading, ValuesInForce };
export { ParameterStatus };
