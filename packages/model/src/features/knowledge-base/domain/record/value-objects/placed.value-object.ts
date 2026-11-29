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

const Placed = {
  create: (book: BookId | undefined, record: PlacedAt): Placed => ({
    book: record.id === undefined ? book : RecordId.getBook(record.id, book),
    home: record.place.chapter,
    ruleConditions: new Set(record.ruleConditions),
    slice: record.place.slice,
    with: new Set(ChapterId.readAll(record.with)),
  }),
  // Why: a finding names a place of the reader's own book as the reference checker does, without its book.
  getPlaceName: (reader: Placed, named: Placed): string =>
    Place.getQualifiedName(
      {
        chapter: named.home,
        slice: named.slice,
      },
      named.book === reader.book ? undefined : named.book,
    ),
};

export type { PlacedAt };
export { Placed };
