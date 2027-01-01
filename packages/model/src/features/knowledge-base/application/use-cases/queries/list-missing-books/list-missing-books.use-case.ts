import { listAbsentBooks, readDeclaration } from '../../../../domain/declaration/services';
import { compareCodePoints } from '../../../../domain/shared/utils';
import type { BookId } from '../../../../domain/shelf/value-objects';
import { BookItem } from '../../../../domain/shelf/value-objects';
import { createReadUnitBooks } from '../../shared/read-unit-books';
import type { DeclarationAndLibrary } from '../check-declaration';
import type { ReadingDependencies } from '../read-book';

/**
 * What a unit's library lacks: the paths its `books` names that no book of it was found at,
 * and the ids its books, or the books they reach, require that no book of it gives,
 * each once, in code-point order.
 */
interface MissingBooks {
  readonly ids: readonly BookId[];
  readonly paths: readonly string[];
}

/** Lists what a unit's library lacks; a declaration that cannot be read lacks none. */
const createListMissingBooks =
  (ports: ReadingDependencies) =>
  (input: DeclarationAndLibrary): MissingBooks => {
    const { record } = readDeclaration(
      input.declaration.name,
      ports.yamlReader.read(input.declaration.text),
    );

    if (record === undefined) {
      return {
        ids: [],
        paths: [],
      };
    }

    const books = createReadUnitBooks(ports)(record, input.library);

    return {
      ids: [
        ...listAbsentBooks(books.record, books.library),
      ].sort(compareCodePoints),
      paths: [
        ...new Set(books.record.books.filter(BookItem.checkIsPath).map(({ path }) => path)),
      ].sort(compareCodePoints),
    };
  };

export type { MissingBooks };
export { createListMissingBooks };
