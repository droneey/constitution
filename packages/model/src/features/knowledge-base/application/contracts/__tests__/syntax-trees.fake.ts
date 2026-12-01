import type { GrammarReading } from '../../../domain/marker/value-objects';
import { GrammarStatus } from '../../../domain/marker/value-objects';
import type { SyntaxTrees } from '../syntax-trees.port';

interface KnownGrammar {
  readonly grammar: string;
  readonly marks: ReadonlyMap<string, ReadonlySet<string>>;
  readonly syntaxErrors: ReadonlyMap<string, number>;
}

const missing: GrammarReading = {
  status: GrammarStatus.Missing,
};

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
