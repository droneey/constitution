import type { GrammarReading } from '../../../domain/marker/value-objects';
import { GrammarStatus } from '../../../domain/marker/value-objects';
import type { SyntaxTrees } from '../syntax-trees.port';

// Why: a grammar's facts, never a question's whole reading: a query not in `marks` fails to load, and a text not in
// `syntaxErrors` parses whole.
interface KnownGrammar {
  readonly grammar: string;
  readonly marks: ReadonlyMap<string, ReadonlySet<string>>;
  readonly syntaxErrors: ReadonlyMap<string, number>;
}

const missing: GrammarReading = {
  status: GrammarStatus.Missing,
};

// Why: the fake composes each reading by the contract, so a query that fails to load answers none, while every text is
// still parsed, in the question's order.
const createSyntaxTreesFake = (known: readonly KnownGrammar[]): SyntaxTrees => {
  const grammars = new Map(
    known.map((each) => [
      each.grammar,
      each,
    ]),
  );

  return {
    read: (question) => {
      const grammar = grammars.get(question.grammar);

      if (grammar === undefined) {
        return missing;
      }

      return {
        queries: question.queries.map((query) => {
          const marked = grammar.marks.get(query);

          return marked === undefined ? undefined : question.texts.map((text) => marked.has(text));
        }),
        status: GrammarStatus.Installed,
        syntaxErrors: question.texts.map((text) => grammar.syntaxErrors.get(text) ?? 0),
      };
    },
  };
};

export type { KnownGrammar };
export { createSyntaxTreesFake };
