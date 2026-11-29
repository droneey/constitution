import type { ReadBook } from '../../book/value-objects';
import { ConceptGraph } from '../../concept/value-objects';
import type { YamlMap } from '../../document/value-objects';
import { markerMark } from '../../document/value-objects';
import type { Join } from '../../place/value-objects';
import { createJoin } from '../../place/value-objects';
import type { PresetBase, PresetEntry } from '../../preset/value-objects';
import { listSettingTexts } from '../../preset/value-objects';
import { Placed } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { createPlaceSight } from '../../scope/value-objects';
import { mapById } from '../../shared/utils';
import { ChapterId, coreChapter, Shelf } from '../../shelf/value-objects';
import { listParameterReads } from '../../statement/value-objects';
import { BookValues } from './book-values.value-object';

interface PresetBook {
  readonly read: ReadBook;
  readonly rules: ReadonlyMap<string, RuleRecord>;
  readonly values: BookValues;
}

const createPresetBook = (read: ReadBook, values: BookValues): PresetBook => ({
  read,
  rules: mapById([
    ...read.rules,
    ...read.context.rules,
  ]),
  values,
});

const listEntryHeads = (book: PresetBook, entry: PresetEntry): readonly ChapterId[] => {
  const rule = book.rules.get(entry.rule);

  return [
    ...new Set([
      ...(entry.place.chapter === coreChapter
        ? []
        : [
            entry.place.chapter,
          ]),
      ...(rule === undefined || rule.place.chapter === coreChapter
        ? []
        : [
            rule.place.chapter,
          ]),
      ...ChapterId.readAll(rule?.with ?? []),
    ]),
  ];
};

const placeEntry = (book: PresetBook, entry: PresetEntry): Placed => {
  const rule = book.rules.get(entry.rule);

  return Placed.create(book.read.book?.id, {
    place: entry.place,
    ruleConditions:
      rule === undefined
        ? []
        : Shelf.listHeldChapters(book.values.shelf, [
            rule.place.chapter,
            ...rule.with,
          ]),
    with: Shelf.listHeldChapters(book.values.shelf, entry.with),
  });
};

const getConditionChapters = (book: PresetBook, entry: PresetEntry): ReadonlySet<string> => {
  const rule = book.rules.get(entry.rule);

  const known = (chapters: readonly string[]): readonly ChapterId[] =>
    Shelf.listHeldChapters(book.values.shelf, chapters);

  return new Set([
    ...Shelf.closeChapters(book.values.shelf, [
      ...known([
        entry.tool,
      ]),
      ...known(entry.with),
      ...(rule === undefined
        ? []
        : [
            rule.place.chapter,
            ...known(rule.with),
          ]),
    ]),
    ...(entry.place.slice === undefined
      ? []
      : [
          entry.place.slice,
        ]),
  ]);
};

const getBaseConditionChapters = (book: PresetBook, base: PresetBase): ReadonlySet<ChapterId> =>
  Shelf.closeChapters(book.values.shelf, [
    base.place.chapter,
    ...Shelf.listHeldChapters(book.values.shelf, base.with),
  ]);

const listEntryReads = (
  files: YamlMap,
): {
  readonly concepts: ReadonlySet<string>;
  readonly parameters: ReadonlySet<string>;
} => {
  const texts = listSettingTexts(files);

  return {
    // Why: `split` keeps a regex's one group, so every second piece is the concept a mark names.
    concepts: new Set(
      texts.flatMap((text) => text.split(markerMark).filter((_piece, index) => index % 2 === 1)),
    ),
    parameters: new Set(
      texts.flatMap((text) => [
        ...listParameterReads(text),
      ]),
    ),
  };
};

const createReaderJoin = (
  book: PresetBook,
  reader: Placed,
  conditions: ReadonlySet<string>,
): Join => {
  const sees = createPlaceSight(book.values.shelf, reader);
  const globMarkers = BookValues.listGlobMarkers(book.values, book.read.markers);
  const seen = new Set(
    book.read.markers
      .filter((marker) => sees(Placed.create(book.read.book?.id, marker)))
      .map((marker) => marker.id),
  );

  return createJoin({
    kindsOf: (concept) => ConceptGraph.listKinds(book.values.concepts, concept),
    markers: globMarkers,
    scope: new Set([
      ...conditions,
      ...[
        ...globMarkers,
      ]
        .filter(([id]) => seen.has(id))
        .map(([, globMarker]) => globMarker.place),
    ]),
  });
};

const PresetBook = {
  create: createPresetBook,
  createReaderJoin,
  getBaseConditionChapters,
  getConditionChapters,
  listEntryHeads,
  placeEntry,
};

export { listEntryReads, PresetBook };
