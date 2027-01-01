import type { BroughtGrammar, TreeRun } from '../../../../domain/marker/value-objects';
import { TreeQuery } from '../../../../domain/marker/value-objects';
import type { SyntaxTrees } from '../../../contracts';

const runTreeQueries = (
  syntaxTrees: SyntaxTrees,
  queries: readonly TreeQuery[],
  brought: ReadonlyMap<string, BroughtGrammar>,
): ReadonlyMap<string, TreeRun> => {
  const questions = TreeQuery.listGrammarQuestions(queries, brought);

  return TreeQuery.decideRuns(queries, questions, questions.map(syntaxTrees.read));
};

export { runTreeQueries };
