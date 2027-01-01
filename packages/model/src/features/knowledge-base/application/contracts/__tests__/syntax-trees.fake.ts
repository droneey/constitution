import { FindingReason } from '../../../domain/finding/value-objects';
import type { GrammarReading } from '../../../domain/marker/value-objects';
import { GrammarStatus } from '../../../domain/marker/value-objects';
import type { SyntaxTrees } from '../syntax-trees.port';

interface KnownGrammar {
  readonly grammar: string;
  readonly marks: ReadonlyMap<string, ReadonlySet<string>>;
  readonly syntaxErrors: ReadonlyMap<string, number>;
}

// Why: the fake reads no bytes, so a grammar it does not know is no module.
const refused: GrammarReading = {
  refusal: FindingReason.GrammarNotWasm,
  status: GrammarStatus.Refused,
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
        return refused;
      }

      return {
        queries: question.queries.map((query) => {
          const marked = grammar.marks.get(query);

          return marked === undefined ? undefined : question.texts.map((text) => marked.has(text));
        }),
        status: GrammarStatus.Read,
        syntaxErrors: question.texts.map((text) => grammar.syntaxErrors.get(text) ?? 0),
      };
    },
  };
};

export type { KnownGrammar };
export { createSyntaxTreesFake };
