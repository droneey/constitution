import type { Brand } from '../../shelf/value-objects';
import { BookId } from '../../shelf/value-objects';

type QualifiedId = Brand<string, 'QualifiedId'>;

interface QualifiedParts {
  readonly book: BookId;
  readonly id: QualifiedId;
  readonly local: string;
}

const SEPARATOR = '/';

const checkIsQualified = (id: string): id is QualifiedId => id.includes(SEPARATOR);

const readQualified = (id: string): QualifiedParts | undefined => {
  if (!checkIsQualified(id)) {
    return;
  }

  const at = id.indexOf(SEPARATOR);
  const book = BookId.read(id.slice(0, at));

  return book === undefined
    ? undefined
    : {
        book,
        id,
        local: id.slice(at + SEPARATOR.length),
      };
};

const qualify = (id: string, book: BookId): string =>
  checkIsQualified(id) ? id : `${book}${SEPARATOR}${id}`;

const RecordId = {
  checkIsQualified,
  getBook: (id: string, book: BookId | undefined): BookId | undefined =>
    checkIsQualified(id) ? readQualified(id)?.book : book,
  qualify,
  qualifyIn: (id: string, book: BookId | undefined): string =>
    book === undefined ? id : qualify(id, book),
  readQualified,
};

export { RecordId };
