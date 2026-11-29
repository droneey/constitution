import type { BookId, ChapterId, SliceName } from '../../shelf/value-objects';

/** Where a record lies: its chapter, and the slice of the chapter, none at the chapter level. */
interface Place {
  readonly chapter: ChapterId;
  readonly slice: SliceName | undefined;
}

const getPlaceName = (place: Place): string =>
  place.slice === undefined ? place.chapter : `${place.chapter}/${place.slice}`;

// Why: a finding names the chapter level as the reference checker does, by an empty slice.
const CHAPTER_LEVEL_TEXT = '';

const Place = {
  getName: getPlaceName,
  writeSlice: (place: Place): string => place.slice ?? CHAPTER_LEVEL_TEXT,
  getQualifiedName: (place: Place, book: BookId | undefined): string =>
    book === undefined ? getPlaceName(place) : `${book}:${getPlaceName(place)}`,
};

export { Place };
