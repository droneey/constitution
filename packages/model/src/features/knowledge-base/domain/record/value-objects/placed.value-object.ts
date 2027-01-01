import type { BookId, SliceName } from '../../shelf/value-objects';
import { ChapterId } from '../../shelf/value-objects';
import { Place } from './place.value-object';
import { RecordId } from './record-id.value-object';

interface Placed {
  readonly book: BookId | undefined;
  readonly home: ChapterId;
  readonly ruleConditions: ReadonlySet<ChapterId>;
  readonly slice: SliceName | undefined;
  readonly with: ReadonlySet<ChapterId>;
}

interface PlacedAt {
  readonly id?: string;
  readonly place: Place;
  readonly ruleConditions?: Iterable<ChapterId>;
  readonly with: readonly string[];
}

interface Sighting {
  readonly named: Placed;
  readonly reader: Placed;
}

const createPlaced = (book: BookId | undefined, record: PlacedAt): Placed => ({
  book: record.id === undefined ? book : RecordId.getBook(record.id, book),
  home: record.place.chapter,
  ruleConditions: new Set(record.ruleConditions),
  slice: record.place.slice,
  with: new Set(ChapterId.readAll(record.with)),
});

const Placed = {
  create: createPlaced,
  // Why: a sight reads only the place of what it sees,
  // and a reader placed so states no conditions of its own.
  createAlone: (book: BookId | undefined, record: Pick<PlacedAt, 'id' | 'place'>): Placed =>
    createPlaced(book, {
      ...record,
      // Stryker disable next-line ArrayDeclaration: a chapter's id holds no space, so the mutant's text names no chapter
      with: [],
    }),
  getPlaceName: ({ named, reader }: Sighting): string =>
    Place.getQualifiedName(
      {
        chapter: named.home,
        slice: named.slice,
      },
      named.book === reader.book ? undefined : named.book,
    ),
};

export type { PlacedAt, Sighting };
export { Placed };
