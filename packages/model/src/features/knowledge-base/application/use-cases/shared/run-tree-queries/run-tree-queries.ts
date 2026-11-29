import type { TreeRun } from '../../../../domain/marker/value-objects';
import { TreeQuery } from '../../../../domain/marker/value-objects';
import type { SyntaxTrees } from '../../../contracts';

/** Runs the tree-sitter queries through the port, each grammar asked once with all its queries, keyed by marker. */
const runTreeQueries = (
  syntaxTrees: SyntaxTrees,
  queries: readonly TreeQuery[],
): ReadonlyMap<string, TreeRun> => {
  const questions = TreeQuery.listGrammarQuestions(queries);

  return TreeQuery.decideRuns(queries, questions, questions.map(syntaxTrees.read));
};

export { runTreeQueries };
