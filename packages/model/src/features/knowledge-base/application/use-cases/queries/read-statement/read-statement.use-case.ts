import type { BookFiles } from '../../../../domain/book/value-objects';
import { requireDefined } from '../../../../domain/shared/utils';
import type { Statement } from '../../../../domain/statement/services';
import type { InputRefusal } from '../../shared/parse-chapters';
import type { DeclarationAndLibrary } from '../check-declaration';
import type { ReadingDependencies } from '../read-book';
import { createReadStatements } from '../read-statements';

/**
 * A rule by `<book>/<id>`, the books that may hold it, and the unit it is read in,
 * with the file it is read for or none; no unit, to read it as its book does.
 */
interface StatementQuestion {
  readonly library: readonly BookFiles[];
  readonly rule: string;
  readonly unit:
    | {
        readonly declaration: DeclarationAndLibrary['declaration'];
        readonly path: string | undefined;
      }
    | undefined;
}

/**
 * Reads a rule's statement as a value: its demand and its exemptions, each part in order,
 * each bold term resolved to its concepts and each parameter filled with its values in force,
 * in the unit for its file, or for no file under the rule's conditions where no unit is given.
 * It answers `unknown` where the library holds no such rule,
 * and refuses a unit's declaration it cannot read.
 */
const createReadStatement =
  (ports: ReadingDependencies) =>
  (input: StatementQuestion): InputRefusal | Statement => {
    const answer = createReadStatements(ports)({
      library: input.library,
      rules: [
        input.rule,
      ],
      unit: input.unit,
    });

    return 'status' in answer
      ? answer
      : // Stryker disable next-line StringLiteral: the message only a person reads
        requireDefined(answer[0], 'one rule asked reads as one statement');
  };

export type { StatementQuestion };
export { createReadStatement };
