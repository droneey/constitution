import type { Place } from '../../record/value-objects';

/** A role of a fact type: its id and the concept that plays it. */
interface Role {
  readonly concept: string;
  readonly id: string;
}

/** A fact type as its vocabulary writes it: its id, roles, reading, the chapters it is read with and its place. */
interface FactTypeRecord {
  readonly id: string;
  readonly place: Place;
  readonly reading: string | undefined;
  readonly roles: readonly Role[];
  readonly with: readonly string[];
}

export type { FactTypeRecord, Role };
