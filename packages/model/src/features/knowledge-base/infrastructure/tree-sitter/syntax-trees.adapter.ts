import type { Node } from 'web-tree-sitter';
import { Language, Parser, Query } from 'web-tree-sitter';

import type { SyntaxTrees } from '../../application/contracts';
import { FindingReason } from '../../domain/finding/value-objects';
import type {
  GrammarQuestion,
  GrammarReading,
  GrammarRefusal,
} from '../../domain/marker/value-objects';
import { GrammarStatus } from '../../domain/marker/value-objects';
import { buildRefusable, requireDefined } from '../../domain/shared/utils';

/** The model's tree-sitter reader, which frees the parsers it holds as its scope ends. */
type SyntaxTreesRunner = Disposable & SyntaxTrees;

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
// so it is read here, the one place no code tells the failure, to map it to a refused query.
const PREDICATE_MESSAGE = /predicate/i;

const refusals: ReadonlySet<string> = new Set([
  'QueryError',
  'SyntaxError',
]);

const checkIsQueryRefusal = (error: unknown): boolean =>
  // Stryker disable next-line ConditionalExpression,LogicalOperator: web-tree-sitter throws no other error for a query
  error instanceof Error && (refusals.has(error.name) || PREDICATE_MESSAGE.test(error.message));

// Why: web-tree-sitter frees a parser, a tree or a query by `delete()` and names no `[Symbol.dispose]`,
// so a scope takes each as it is made and frees it by this on every path out.
const free = (resource: Pick<Parser, 'delete'> | undefined): void => {
  resource?.delete();
};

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
  // so a missing tree is a failure of the grammar's.
  using scope = new DisposableStack();
  const tree = scope.adopt(
    // Stryker disable next-line StringLiteral: the message only a person reads
    requireDefined(parser.parse(read.text) ?? undefined, 'web-tree-sitter gave no tree'),
    free,
  );
  const node = tree.rootNode;

  return {
    marks: read.queries.map((query) => query !== undefined && query.matches(node).length > 0),
    syntaxErrors: countSyntaxErrors(node),
  };
};

// Why: web-tree-sitter runs, as code of the program, any text a module carries for its host,
// loads any library it names, and hands it whatever it asks for of its own, printing included,
// so a grammar is held to what a parser holds and needs: its language, its scanner,
// the two functions that lay its data out, the memory they share, and C's plain functions.
const GRAMMAR_EXPORT = /^(?:__wasm_apply_data_relocs|__wasm_call_ctors|tree_sitter_\w+)$/;
const GRAMMAR_IMPORT =
  /^(?:memory|__indirect_function_table|__memory_base|__stack_pointer|__table_base|__assert_fail|abort|calloc|free|malloc|realloc|(?:is|mem|str|to)[a-z]+)$/;

const checkIsLanguage = (name: string): boolean =>
  name.startsWith('tree_sitter_') && !name.includes('external_scanner_');

// Why: a module's `dylink.0` section is a list of parts, each its kind, its length and its bytes;
// a grammar's holds one alone, the memory it needs, and any other asks for something of the host.
// web-tree-sitter reads that part's four numbers and takes whatever follows them for another part,
// whatever length the first one gave, so the four numbers have to be all there is.
const MEMORY_PART = 1;
const MEMORY_NUMBERS = 4;
// Why: a number is written seven bits a byte, and only its last byte is lower than this.
const LEB_CONTINUES = 128;

const checkNeedsOnlyMemory = (section: ArrayBuffer): boolean => {
  const [kind, length = LEB_CONTINUES, ...needed] = new Uint8Array(section);

  return (
    kind === MEMORY_PART &&
    length < LEB_CONTINUES &&
    needed.filter((byte) => byte < LEB_CONTINUES).length === MEMORY_NUMBERS
  );
};

const checkIsGrammar = (module: WebAssembly.Module, section: ArrayBuffer): boolean => {
  const names = WebAssembly.Module.exports(module).map(({ name }) => name);

  return (
    checkNeedsOnlyMemory(section) &&
    names.every((name) => GRAMMAR_EXPORT.test(name)) &&
    names.some(checkIsLanguage) &&
    WebAssembly.Module.imports(module).every(
      ({ module: from, name }) => from === 'env' && GRAMMAR_IMPORT.test(name),
    )
  );
};

const checkIsCompileRefusal = (error: unknown): boolean =>
  error instanceof WebAssembly.CompileError;

// Why: a grammar is code of its author's, so whatever it fails with, as it loads or as it reads,
// refuses it and is no defect of the program.
const checkIsAny = (): boolean => true;

// Why: a parser is freed by its grammar's code too, and all it was asked is answered by then.
const freeParser = (parser: Parser): void => {
  buildRefusable(() => {
    free(parser);
  }, checkIsAny);
};

interface LoadedGrammar {
  readonly language: Language;
  readonly parser: Parser;
  readonly status: GrammarStatus.Read;
}

type RefusedGrammar = Extract<
  GrammarReading,
  {
    readonly status: GrammarStatus.Refused;
  }
>;

const refuse = (refusal: GrammarRefusal): RefusedGrammar => ({
  refusal,
  status: GrammarStatus.Refused,
});

// Why: a parser a grammar failed in keeps what it stopped at, so each grammar has one of its own.
const loadGrammar = (
  wasm: Uint8Array,
  parsers: DisposableStack,
): LoadedGrammar | RefusedGrammar => {
  const module = buildRefusable(
    () => new WebAssembly.Module(new Uint8Array(wasm)),
    checkIsCompileRefusal,
  );

  if (module === undefined) {
    return refuse(FindingReason.GrammarNotWasm);
  }

  const [section] = WebAssembly.Module.customSections(module, 'dylink.0');

  // Why: a module built by an older release says what it needs in another section.
  if (section === undefined) {
    return refuse(FindingReason.GrammarIncompatible);
  }

  if (!checkIsGrammar(module, section)) {
    return refuse(FindingReason.GrammarNotAlone);
  }

  return (
    buildRefusable((): LoadedGrammar => {
      const language = Language.loadSync(module);
      const parser = parsers.adopt(new Parser(), freeParser);

      parser.setLanguage(language);

      return {
        language,
        parser,
        status: GrammarStatus.Read,
      };
    }, checkIsAny) ?? refuse(FindingReason.GrammarIncompatible)
  );
};

const readQuestion = (
  { language, parser }: LoadedGrammar,
  question: GrammarQuestion,
): Omit<
  Extract<
    GrammarReading,
    {
      readonly status: GrammarStatus.Read;
    }
  >,
  'status'
> => {
  using scope = new DisposableStack();
  const queries = question.queries.map((source) =>
    scope.adopt(compileQuery(language, source), free),
  );
  const texts = question.texts.map((text) =>
    readText(parser, {
      queries,
      text,
    }),
  );

  return {
    queries: queries.map((query, index) =>
      query === undefined ? undefined : texts.map(({ marks }) => marks[index] === true),
    ),
    syntaxErrors: texts.map(({ syntaxErrors }) => syntaxErrors),
  };
};

/**
 * The model's syntax trees over web-tree-sitter, in the grammar each question brings,
 * loaded once, and refused from then on once it fails.
 * Each text is parsed once for all of a question's queries,
 * and every tree and query it builds is freed as soon as it is read;
 * the parsers it holds are freed as its caller's scope ends.
 * `parserFile` is where the parser's own `.wasm` lies, `web-tree-sitter/web-tree-sitter.wasm`:
 * its caller finds it, since a compiled program has no package beside it to look in.
 */
const createSyntaxTrees = async (parserFile: string): Promise<SyntaxTreesRunner> => {
  // Stryker disable next-line ObjectLiteral: a test's parser lies in its package, where it is looked for untold
  await Parser.init({
    locateFile: () => parserFile,
  });

  const parsers = new DisposableStack();
  const grammars = new Map<Uint8Array, LoadedGrammar | RefusedGrammar>();

  return {
    read: (question): GrammarReading => {
      const { wasm } = question;

      if (wasm === undefined) {
        return refuse(FindingReason.GrammarUnread);
      }

      const grammar = grammars.getOrInsertComputed(wasm, () => loadGrammar(wasm, parsers));

      if (grammar.status === GrammarStatus.Refused) {
        return grammar;
      }

      const reading = buildRefusable(() => readQuestion(grammar, question), checkIsAny);

      if (reading === undefined) {
        const refused = refuse(FindingReason.GrammarIncompatible);

        grammars.set(wasm, refused);

        return refused;
      }

      return {
        ...reading,
        status: GrammarStatus.Read,
      };
    },
    [Symbol.dispose]: (): void => {
      parsers.dispose();
    },
  };
};

export type { SyntaxTreesRunner };
export { createSyntaxTrees };
