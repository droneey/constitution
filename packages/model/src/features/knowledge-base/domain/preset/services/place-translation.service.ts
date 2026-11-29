import type { ReadBook } from '../../book/value-objects';
import { BookValues } from '../../contents/value-objects';
import type { YamlValue } from '../../document/value-objects';
import { translatePlace } from '../../place/services';
import type { Join, PlaceTranslation } from '../../place/value-objects';
import { readRegexPlace, TranslationStatus } from '../../place/value-objects';
import { Shelf } from '../../shelf/value-objects';
import type { PlaceReading } from '../value-objects';

/** Translates a `!regex` value over a join: `no-place` where it is no place, else the place's one translation. */
const translateRegexPlace = (raw: YamlValue, join: Join): PlaceTranslation => {
  const place = readRegexPlace(raw);

  return place === undefined
    ? {
        status: TranslationStatus.NoPlace,
      }
    : translatePlace(place, join);
};

const translateBookPlace = (read: ReadBook, reading: PlaceReading): PlaceTranslation => {
  const values = BookValues.create(read);

  return translateRegexPlace(
    reading.place,
    BookValues.createHeldJoin(values, {
      chapters: Shelf.closeChapters(values.shelf, reading.declared),
      globMarkers: BookValues.listGlobMarkers(values, read.markers),
    }),
  );
};

export { translateBookPlace, translateRegexPlace };
