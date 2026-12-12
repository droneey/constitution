import type { BookFiles } from '../../../../domain/book/value-objects';
import type { Statement } from '../../../../domain/statement/services';
import { readStatements } from '../../../../domain/statement/services';
import type { InputRefusal } from '../../shared/parse-chapters';
import { InputStatus } from '../../shared/parse-chapters';
import { createReadUnitBooks } from '../../shared/read-unit-books';
import { createReadUnitDeclaration } from '../../shared/read-unit-declaration';
import type { DeclarationAndLibrary } from '../check-declaration';
import type { ReadingDependencies } from '../read-book';
import { createReadBook } from '../read-book';

/**
 * Rules by `<book>/<id>`, the books that may hold them, and the unit they are read in,
 * with the file they are read for or none; no unit, to read them as their books do.
 */
interface StatementsQuestion {
  readonly library: readonly BookFiles[];
  readonly rules: readonly string[];
  readonly unit:
    | {
        readonly declaration: DeclarationAndLibrary['declaration'];
        readonly path: string | undefined;
      }
    | undefined;
}

/**
 * Reads the statements of many rules at once, as `createReadStatement` reads one,
 * in the order asked: the library and the unit's declaration are read once for all of them.
 * It refuses a unit's declaration it cannot read.
 */
const createReadStatements =
  (ports: ReadingDependencies) =>
  (input: StatementsQuestion): InputRefusal | readonly Statement[] => {
    const { rules, unit } = input;

    if (unit === undefined) {
      return readStatements(input.library.map(createReadBook(ports)), {
        rules,
        unit: undefined,
      });
    }

    const parsed = createReadUnitDeclaration(ports)('unit.declaration', unit.declaration);

    if (parsed.status === InputStatus.Refused) {
      return parsed;
    }

    const books = createReadUnitBooks(ports)(parsed.input, input.library);

    return readStatements(books.library, {
      rules,
      unit: {
        path: unit.path,
        record: books.record,
      },
    });
  };

export type { StatementsQuestion };
export { createReadStatements };
