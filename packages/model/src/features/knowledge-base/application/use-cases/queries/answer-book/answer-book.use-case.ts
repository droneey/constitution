import { listBookAnswers } from '../../../../domain/book/services';
import type { BookAnswers } from '../../../../domain/book/value-objects';
import { BookValues } from '../../../../domain/contents/value-objects';
import type { BookAndLibrary } from '../../shared/read-joined-book';
import { createReadJoinedBook } from '../../shared/read-joined-book';
import type { ReadingDependencies } from '../read-book';

/**
 * Answers of a book's own rules and concepts, read with the books it requires: the kin rule pairs,
 * the concepts no content marker marks, the rules reached only by path,
 * the MUSTs nothing meters and the rules no marker reaches.
 */
const createAnswerBook =
  (ports: ReadingDependencies) =>
  (input: BookAndLibrary): BookAnswers => {
    const { read } = createReadJoinedBook(ports)(input);

    return listBookAnswers(read, BookValues.create(read).concepts);
  };

export { createAnswerBook };
