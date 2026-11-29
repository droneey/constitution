import type { Place } from '../../record/value-objects';
import type { Level } from './rule.value-object';

/** A rule as its file writes it: its front matter, statement, reasons and examples, and its place. */
interface RuleRecord {
  readonly about: {
    readonly concept: string | undefined;
    readonly role: string | undefined;
  };
  readonly examples: string;
  readonly factType: string | undefined;
  readonly id: string;
  readonly level: Level | undefined;
  readonly place: Place;
  readonly statement: string;
  readonly tightens: string | undefined;
  readonly why: string;
  readonly with: readonly string[];
}

export type { RuleRecord };
