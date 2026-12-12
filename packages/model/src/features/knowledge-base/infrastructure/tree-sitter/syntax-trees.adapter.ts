import type { Node } from 'web-tree-sitter';
import { Language, Parser, Query } from 'web-tree-sitter';

import type { SyntaxTrees } from '../../application/contracts';
import type { GrammarReading } from '../../domain/marker/value-objects';
import { GrammarStatus } from '../../domain/marker/value-objects';
import { buildRefusable, requireDefined } from '../../domain/shared/utils';

/**
 * The model's tree-sitter reader, and the release of the parser it holds, for the program's stop.
 */
interface SyntaxTreesRunner extends SyntaxTrees {
  readonly release: () => void;
}

// Why: web-tree-sitter types a child as maybe null, though it gives none,
// and a subtree of no error holds none to count, so it is skipped only to save the walk.
const countSyntaxErrors = (node: Node | undefined): number => {
  // Stryker disable next-line ConditionalExpression,BlockStatement,OptionalChaining: skipping only saves the walk
  if (!node?.hasError) {
    return 0;
  }

  return (
    Number(node.isError || node.isMissing) +
    node.children.reduce((sum, child) => sum + countSyntaxErrors(child ?? undefined), 0)
  );
};

// Why: web-tree-sitter refuses a query with a QueryError,
// a `#match?` pattern no regex engine reads with a SyntaxError,
// and a predicate it cannot read with a plain Error whose message alone names the predicate,
// which this wrapper reads, as `failure-told-apart-by-code` exempts, to map it to a refused query.
const PREDICATE_MESSAGE = /predicate/i;

const refusals: ReadonlySet<string> = new Set([
  'QueryError',
  'SyntaxError',
]);

const checkIsQueryRefusal = (error: unknown): boolean =>
  // Stryker disable next-line ConditionalExpression,LogicalOperator: web-tree-sitter throws no other error for a query
  error instanceof Error && (refusals.has(error.name) || PREDICATE_MESSAGE.test(error.message));

// Why: web-tree-sitter frees a tree or a query by `delete()` and names no `[Symbol.dispose]`,
// so a scope holds it through this wrapper, which frees it on every path out.
const hold = <TResource>(
  resource: TResource,
  free: (resource: TResource) => void,
): Disposable & {
  readonly resource: TResource;
} => ({
  resource,
  // Stryker disable next-line BlockStatement: a tree or a query left unfreed changes no read, only the memory held
  [Symbol.dispose]: (): void => {
    // Stryker disable next-line CallExpression: a tree or a query left unfreed changes no read, only the memory held
    free(resource);
  },
});

const compileQuery = (language: Language, source: string): Query | undefined =>
  buildRefusable(() => new Query(language, source), checkIsQueryRefusal);

const readText = (
  parser: Parser,
  read: {
    readonly queries: readonly (Query | undefined)[];
    readonly text: string;
  },
): {
  readonly marks: readonly boolean[];
  readonly syntaxErrors: number;
} => {
  // Why: web-tree-sitter gives no tree only where no language is set or a parse is cancelled,
  // and a language is set before every parse here and none is cancelled,
  // so a missing tree is a defect.
  using tree = hold(
    // Stryker disable next-line StringLiteral: the message only a person reads
    requireDefined(parser.parse(read.text) ?? undefined, 'web-tree-sitter gave no tree'),
    // Stryker disable next-line BlockStatement: a tree left unfreed changes no read, only the memory held
    (parsed) => {
      // Stryker disable next-line CallExpression: a tree left unfreed changes no read, only the memory held
      parsed.delete();
    },
  );
  const node = tree.resource.rootNode;

  return {
    marks: read.queries.map((query) => query !== undefined && query.matches(node).length > 0),
    syntaxErrors: countSyntaxErrors(node),
  };
};

/**
 * The model's syntax trees over web-tree-sitter and the grammars given,
 * each by its name and its `.wasm` file's bytes.
 * Each text is parsed once for all of a question's queries,
 * and every tree and query it builds is freed as soon as it is read;
 * `release` frees the parser at the program's stop.
 */
const createSyntaxTrees = async (
  grammars: ReadonlyMap<string, Uint8Array>,
): Promise<SyntaxTreesRunner> => {
  await Parser.init();

  const languages = new Map(
    await Promise.all(
      grammars.entries().map(
        async ([name, wasm]): Promise<
          [
            string,
            Language,
          ]
        > => [
          name,
          await Language.load(wasm),
        ],
      ),
    ),
  );
  const parser = new Parser();

  return {
    read: (question): GrammarReading => {
      const language = languages.get(question.grammar);

      if (language === undefined) {
        return {
          status: GrammarStatus.Missing,
        };
      }

      parser.setLanguage(language);

      using queries = hold(
        question.queries.map((source) => compileQuery(language, source)),
        // Stryker disable next-line BlockStatement: a query left unfreed changes no read, only the memory held
        (compiled) => {
          // Stryker disable next-line BlockStatement: a query left unfreed changes no read, only the memory held
          for (const query of compiled) {
            // Stryker disable next-line OptionalChaining,CallExpression: a query left unfreed changes no read
            query?.delete();
          }
        },
      );
      const texts = question.texts.map((text) =>
        readText(parser, {
          queries: queries.resource,
          text,
        }),
      );

      return {
        queries: queries.resource.map((query, index) =>
          query === undefined ? undefined : texts.map(({ marks }) => marks[index] === true),
        ),
        status: GrammarStatus.Installed,
        syntaxErrors: texts.map(({ syntaxErrors }) => syntaxErrors),
      };
    },
    release: (): void => {
      parser.delete();
    },
  };
};

export type { SyntaxTreesRunner };
export { createSyntaxTrees };
