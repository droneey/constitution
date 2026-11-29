import type { ReadBook } from '../../book/value-objects';
import type { ConceptGraph, ConceptRecord } from '../../concept/value-objects';
import type { BookValues } from '../../contents/value-objects';
import { Placed } from '../../record/value-objects';
import type { Sight } from '../../scope/value-objects';
import { mapById } from '../../shared/utils';
import type { BookId } from '../../shelf/value-objects';
import { Shelf } from '../../shelf/value-objects';
import type { SeesConcept } from './word-index.value-object';
import { WordIndex } from './word-index.value-object';

interface BookWords {
  readonly book: BookId | undefined;
  readonly concepts: ReadonlyMap<string, ConceptRecord>;
  readonly graph: ConceptGraph;
  readonly index: WordIndex;
  readonly placed: ReadonlyMap<string, Placed>;
  readonly shelf: Shelf;
}

const placeConcept = (words: Pick<BookWords, 'book' | 'shelf'>, concept: ConceptRecord): Placed =>
  Placed.create(words.book, {
    id: concept.id,
    place: concept.place,
    with: Shelf.listHeldChapters(words.shelf, concept.with),
  });

const createBookWords = (read: ReadBook, values: BookValues): BookWords => {
  const placing = {
    book: read.book?.id,
    shelf: values.shelf,
  };

  return {
    ...placing,
    concepts: mapById(read.concepts),
    graph: values.concepts,
    index: WordIndex.create(read.concepts),
    placed: new Map(
      read.concepts.map((concept) => [
        concept.id,
        placeConcept(placing, concept),
      ]),
    ),
  };
};

const createSeesConcept =
  (words: BookWords, sight: Sight): SeesConcept =>
  (concept): boolean => {
    const placed = words.placed.get(concept);

    return placed !== undefined && sight(placed);
  };

const BookWords = {
  create: createBookWords,
  createSeesConcept,
  placeConcept,
};

export { BookWords };
