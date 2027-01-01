import type { GrammarQuestion, GrammarReading } from '../../domain/marker/value-objects';

/**
 * Reads texts in a named grammar, each parsed once, and runs every query over each,
 * or says why the grammar is refused.
 */
interface SyntaxTrees {
  readonly read: (question: GrammarQuestion) => GrammarReading;
}

export type { SyntaxTrees };
