import type { TreeRun } from '../../../../domain/marker/value-objects';
import { TreeQuery } from '../../../../domain/marker/value-objects';
import type { SyntaxTrees } from '../../../contracts';

const runTreeQueries = (
  syntaxTrees: SyntaxTrees,
  queries: readonly TreeQuery[],
): ReadonlyMap<string, TreeRun> => {
  const questions = TreeQuery.listGrammarQuestions(queries);

  return TreeQuery.decideRuns(queries, questions, questions.map(syntaxTrees.read));
};

export { runTreeQueries };
