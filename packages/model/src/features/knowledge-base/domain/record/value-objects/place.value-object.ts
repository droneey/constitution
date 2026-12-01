import type { BookId, ChapterId } from '../../shelf/value-objects';
import { SliceName, writeSliced } from '../../shelf/value-objects';

/** Where a record lies, its slice none at the chapter level. */
interface Place {
  readonly chapter: ChapterId;
  readonly slice: SliceName | undefined;
}

const getPlaceName = (place: Place): string => writeSliced(place.chapter, place.slice);

const CHAPTER_LEVEL_TEXT = '';

const Place = {
  getName: getPlaceName,
  writeSlice: (place: Place): string =>
    place.slice === undefined ? CHAPTER_LEVEL_TEXT : SliceName.write(place.slice),
  getQualifiedName: (place: Place, book: BookId | undefined): string =>
    writeSliced(book === undefined ? place.chapter : `${book}/${place.chapter}`, place.slice),
};

export { Place };
