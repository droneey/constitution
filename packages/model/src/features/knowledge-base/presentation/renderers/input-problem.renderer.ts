import type { InputProblem } from '../../application/use-cases/shared/parse-chapters';
import { placedProblemMessage, problemMessages } from './input-problem.messages';

/**
 * Writes a problem of an operation's input as a sentence for a person: the field it is in, and what is wrong there. The
 * wording is the renderer's own and may change; a caller that branches reads the problem's path and code.
 */
const describeInputProblem = (problem: InputProblem): string =>
  placedProblemMessage(problem.path, problemMessages[problem.problem]);

export { describeInputProblem };
