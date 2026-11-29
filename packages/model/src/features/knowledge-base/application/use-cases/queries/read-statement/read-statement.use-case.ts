import type { BookFiles } from '../../../../domain/book/value-objects';
import type { Statement } from '../../../../domain/statement/services';
import { readStatement } from '../../../../domain/statement/services';
import type { InputRefusal } from '../../shared/parse-chapters';
import { createReadUnitDeclaration } from '../../shared/read-unit-declaration';
import type { DeclarationAndLibrary } from '../check-declaration';
import type { ReadingDependencies } from '../read-book';
import { createReadBook } from '../read-book';

/**
 * A rule by `<book>/<id>`, the books that may hold it, and the unit it is read in, with the file it is read for or
 * none; no unit, to read it as its book does.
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
 * Reads a rule's statement as a value: its demand and its exemptions, each part in order, each bold term resolved to
 * its concepts and each parameter filled with its values in force, in the unit for its file, or for no file under the
 * rule's conditions where no unit is given. It answers `unknown` where the library holds no such rule, and refuses a
 * unit's declaration it cannot read.
 */
const createReadStatement =
  (ports: ReadingDependencies) =>
  (input: StatementQuestion): InputRefusal | Statement => {
    const { rule, unit } = input;
    const declared =
      unit === undefined
        ? undefined
        : {
            parsed: createReadUnitDeclaration(ports)('unit.declaration', unit.declaration),
            path: unit.path,
          };

    if (declared?.parsed.isParsed === false) {
      return declared.parsed;
    }

    return readStatement(input.library.map(createReadBook(ports)), {
      rule,
      unit:
        declared === undefined
          ? undefined
          : {
              path: declared.path,
              record: declared.parsed.input,
            },
    });
  };

export type { StatementQuestion };
export { createReadStatement };
