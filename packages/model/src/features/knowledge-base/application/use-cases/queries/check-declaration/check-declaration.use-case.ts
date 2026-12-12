import type { BookFiles } from '../../../../domain/book/value-objects';
import { checkDeclaration } from '../../../../domain/check/services';
import type { CheckFindings } from '../../../../domain/check/value-objects';
import { listBooksFoundTwice, readDeclaration } from '../../../../domain/declaration/services';
import { createReadUnitBooks } from '../../shared/read-unit-books';
import type { ReadingDependencies } from '../read-book';

/**
 * A unit's declaration, its `constitution.yaml` named by its unit, and its library:
 * the books its `books` may name,
 * each by the name it was found by, its id or the path the declaration names it by.
 */
interface DeclarationAndLibrary {
  readonly declaration: {
    readonly name: string;
    readonly text: string;
  };
  readonly library: readonly BookFiles[];
}

/**
 * Checks a unit's declaration: the shape of its fields,
 * then, against the books it lists read together, the books its library holds twice under one id,
 * the overrides that do not lower their rule,
 * the chapters, rules, books and paths it names that no book holds,
 * the overrides of a rule in a chapter it turns off,
 * the chapters it leaves out though one it declares requires them,
 * the parameters set for it to clashing values or left with none, and its notes.
 */
const createCheckDeclaration =
  (ports: ReadingDependencies) =>
  (input: DeclarationAndLibrary): CheckFindings => {
    const read = readDeclaration(
      input.declaration.name,
      ports.yamlReader.read(input.declaration.text),
    );

    if (read.record === undefined) {
      // Stryker disable next-line ArrayDeclaration: a declaration that gives no record is checked against no book
      return checkDeclaration(read, []);
    }

    const books = createReadUnitBooks(ports)(read.record, input.library);
    const checked = checkDeclaration(
      {
        findings: read.findings,
        record: books.record,
      },
      books.library,
    );

    return {
      ...checked,
      findings: [
        ...listBooksFoundTwice(read.record, books.found),
        ...checked.findings,
      ],
    };
  };

export type { DeclarationAndLibrary };
export { createCheckDeclaration };
