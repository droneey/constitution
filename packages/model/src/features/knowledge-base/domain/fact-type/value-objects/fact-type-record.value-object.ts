import type { Place } from '../../record/value-objects';

/** A role of a fact type. */
interface Role {
  readonly concept: string;
  readonly id: string;
}

/** A fact type as its vocabulary writes it. */
interface FactTypeRecord {
  readonly id: string;
  readonly place: Place;
  readonly reading: string | undefined;
  readonly roles: readonly Role[];
  readonly with: readonly string[];
}

export type { FactTypeRecord, Role };
