import type { Place } from '../../record/value-objects';

/**
 * A concept as its vocabulary writes it: its id, words, genus, wholes, the chapters it is read with, its definition and
 * place.
 */
interface ConceptRecord {
  readonly admitted: readonly string[];
  readonly definition: string | undefined;
  readonly id: string;
  readonly kindOf: string | undefined;
  readonly partOf: readonly string[];
  readonly place: Place;
  readonly preferred: string | undefined;
  readonly with: readonly string[];
}

export type { ConceptRecord };
