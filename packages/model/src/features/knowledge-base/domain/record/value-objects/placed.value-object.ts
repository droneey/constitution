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

const Placed = {
  create: (book: BookId | undefined, record: PlacedAt): Placed => ({
    book: record.id === undefined ? book : RecordId.getBook(record.id, book),
    home: record.place.chapter,
    ruleConditions: new Set(record.ruleConditions),
    slice: record.place.slice,
    with: new Set(ChapterId.readAll(record.with)),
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
