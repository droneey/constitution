import { ReadBook } from '../../../../domain/book/value-objects';
import {
  checkBook,
  listAskedGrammars,
  listGrammarFindings,
} from '../../../../domain/check/services';
import type { CheckFindings } from '../../../../domain/check/value-objects';
import { BookValues } from '../../../../domain/contents/value-objects';
import { listTreeQueries } from '../../../../domain/marker/services';
import type { BookId } from '../../../../domain/shelf/value-objects';
import type { SyntaxTrees } from '../../../contracts';
import type { BookAndLibrary } from '../../shared/read-joined-book';
import { createReadJoinedBook } from '../../shared/read-joined-book';
import { runTreeQueries } from '../../shared/run-tree-queries';
import type { ReadingDependencies } from '../read-book';

/**
 * A book checked: its records, every finding of the model's laws, and the notes, which never fail.
 * `absent` holds the id of each book it, or a book it requires, requires and the library lacks;
 * the findings are those of the book read without it.
 */
interface BookCheck extends CheckFindings {
  readonly absent: readonly BookId[];
  readonly read: ReadBook;
}

/**
 * What a book's check is handed:
 * the YAML reader, and the syntax trees its tree-sitter markers' fixtures run on.
 */
interface CheckingDependencies extends ReadingDependencies {
  readonly syntaxTrees: SyntaxTrees;
}

/**
 * Checks a book by the model's laws, read with every book it requires,
 * its tree-sitter markers' fixtures run, and the grammars it brings read, through the port.
 */
const createCheckBook =
  (ports: CheckingDependencies) =>
  (input: BookAndLibrary): BookCheck => {
    const joined = createReadJoinedBook(ports)(input);
    const { read } = joined;
    const values = BookValues.create(read);

    const { findings, notes } = checkBook(joined, {
      trees: runTreeQueries(
        ports.syntaxTrees,
        listTreeQueries(values, ReadBook.listOwnMarkers(read)),
        read.grammars,
      ),
      values,
    });

    return {
      absent: joined.absent,
      findings: [
        ...findings,
        ...listGrammarFindings(
          listAskedGrammars(read).map(({ question, subject }) => ({
            reading: ports.syntaxTrees.read(question),
            subject,
          })),
        ),
      ],
      notes,
      read,
    };
  };

export type { BookCheck, CheckingDependencies };
export { createCheckBook };
