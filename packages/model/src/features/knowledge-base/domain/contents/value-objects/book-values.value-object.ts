import type { ReadBook } from '../../book/value-objects';
import type { BookChapter } from '../../chapter/value-objects';
import { layerOrder } from '../../chapter/value-objects';
import { ConceptGraph } from '../../concept/value-objects';
import { MarkerForm, MarkNamespace, writeMark } from '../../document/value-objects';
import type { MarkerRecord } from '../../marker/value-objects';
import type { ConceptPlaces, Parameter, Setter } from '../../parameter/value-objects';
import { findValuesInForce, Value, ValueKind } from '../../parameter/value-objects';
import type { GlobMarker, Join } from '../../place/value-objects';
import { createJoin } from '../../place/value-objects';
import { PRESETS_FOLDER, presetsVariable } from '../../preset/value-objects';
import { Place, RecordId } from '../../record/value-objects';
import { escapeRegex } from '../../shared/utils';
import { ChapterId, coreChapter, Shelf } from '../../shelf/value-objects';
import { listParameterReads } from '../../statement/value-objects';

interface BookValues {
  readonly concepts: ConceptGraph;
  readonly homes: ConceptPlaces;
  readonly parameters: ReadonlyMap<string, Parameter>;
  readonly settings: ReadonlyMap<string, readonly Setter[]>;
  readonly shelf: Shelf;
}

const createShelf = (read: ReadBook): Shelf => ({
  books: new Map(
    [
      ...(read.book === undefined
        ? []
        : [
            read.book,
          ]),
      ...read.context.books,
    ].map((book) => [
      book.id,
      {
        requires: new Set(book.requires),
      },
    ]),
  ),
  chapters: new Map(
    read.chapters
      .filter((chapter) => chapter.id !== coreChapter)
      .map((chapter) => [
        chapter.id,
        {
          parents: new Set(
            chapter.parent === undefined
              ? []
              : [
                  chapter.parent,
                ],
          ),
          rank: layerOrder.indexOf(chapter.layer),
          requires: new Set(chapter.requires),
        },
      ]),
  ),
});

const listSetters = (settings: readonly BookChapter[]): ReadonlyMap<string, readonly Setter[]> => {
  const setters = new Map<string, Setter[]>();

  for (const { book, chapter } of ChapterId.listCoreFirst(
    settings,
    (setting) => setting.chapter.id,
  )) {
    for (const [parameter, setting] of chapter.sets) {
      const converted = Value.read(setting.value);

      if (converted !== undefined) {
        setters.set(parameter, [
          ...(setters.get(parameter) ?? []),
          {
            book,
            chapter: chapter.id,
            holdsIn: new Set(setting.holdsIn),
            value: converted,
          },
        ]);
      }
    }
  }

  return setters;
};

const createBookValues = (read: ReadBook): BookValues => ({
  concepts: {
    genera: new Map(
      read.concepts.map((concept) => [
        concept.id,
        new Set(
          concept.kindOf === undefined
            ? []
            : [
                concept.kindOf,
              ],
        ),
      ]),
    ),
    wholes: new Map(
      read.concepts.map((concept) => [
        concept.id,
        new Set(concept.partOf),
      ]),
    ),
  },
  homes: {
    homes: new Map(
      read.concepts.map((concept) => [
        concept.id,
        concept.place.chapter,
      ]),
    ),
    // Why: a book holds no project's files, so no concept's place holds a path when a book is checked.
    places: new Map(),
  },
  parameters: new Map(
    read.parameters.map((parameter) => [
      parameter.id,
      {
        fallback: Value.read(parameter.fallback),
        tighten: parameter.tighten,
      },
    ]),
  ),
  settings: listSetters(
    read.chapters.map((chapter) => ({
      book: read.book?.id,
      chapter,
    })),
  ),
  shelf: createShelf(read),
});

const getMarkerConditions = (values: BookValues, marker: MarkerRecord): ReadonlySet<ChapterId> =>
  Shelf.closeChapters(values.shelf, [
    marker.place.chapter,
    ...ChapterId.readAll(marker.with).filter((chapter) =>
      ChapterId.checkIsAmong(chapter, values.shelf.chapters),
    ),
  ]);

/**
 * Writes a value inside a pattern: a number or a text as it is, a list as the alternation of its items, escaped; none
 * for none, or for a list in a glob, which reads only an atom.
 */
const writePatternValue = (inForce: Value | undefined, isGlob: boolean): string | undefined => {
  switch (inForce?.kind) {
    case undefined:
      return;
    case ValueKind.List:
      return isGlob ? undefined : `(?:${inForce.items.map(escapeRegex).join('|')})`;
    case ValueKind.Number:
      return String(inForce.number);
    case ValueKind.Text:
      return inForce.text;
  }
};

/**
 * How a pattern is read: its reader's conditions, the chapters it declares, which are those conditions and, in a unit,
 * every chapter the unit holds, and whether it is a glob.
 */
interface PatternReading {
  readonly conditions: ReadonlySet<ChapterId>;
  readonly declared: ReadonlySet<ChapterId>;
  readonly isGlob: boolean;
}

const findPatternValue = (
  values: BookValues,
  read: PatternReading & {
    readonly parameter: string;
  },
): string | undefined => {
  const parameter = values.parameters.get(read.parameter);

  if (parameter === undefined) {
    return;
  }

  const [inForce] = findValuesInForce(values.shelf, {
    concepts: values.homes,
    conditions: read.conditions,
    declared: read.declared,
    parameter,
    path: undefined,
    // Stryker disable next-line ArrayDeclaration: a setter that is no record holds no chapter, so no value it sets is in force
    setters: values.settings.get(read.parameter) ?? [],
  });

  return writePatternValue(inForce, read.isGlob);
};

const renderPattern = (
  values: BookValues,
  pattern: string,
  read: PatternReading,
): string | undefined => {
  let rendered = pattern;

  for (const parameter of listParameterReads(pattern)) {
    const written = findPatternValue(values, {
      ...read,
      parameter,
    });

    if (written === undefined) {
      return;
    }

    rendered = rendered.replaceAll(writeMark(MarkNamespace.Parameter, parameter), written);
  }

  return rendered;
};

/** Where glob markers are read: the chapters the unit holds, none in a book's check, and the presets' folder. */
interface GlobReading {
  readonly held: ReadonlySet<ChapterId>;
  readonly presetsFolder: string;
}

const bookReading: GlobReading = {
  held: new Set(),
  presetsFolder: PRESETS_FOLDER,
};

/**
 * Lists the glob markers as a join reads them, each glob's parameters filled for the marker as their reader: in a unit,
 * by the `sets` of every chapter it holds, as were the marker's own declared too; in a book's check, which has no unit,
 * by those of the marker's own conditions alone.
 */
const listGlobMarkers = (
  values: BookValues,
  markers: readonly MarkerRecord[],
  reading: GlobReading = bookReading,
): ReadonlyMap<string, GlobMarker> =>
  new Map(
    markers.flatMap((marker) => {
      if (marker.pattern?.form !== MarkerForm.Glob) {
        return [];
      }

      const conditions = getMarkerConditions(values, marker);
      const rendered = marker.pattern.globs.map((glob) =>
        renderPattern(values, glob, {
          conditions,
          declared: new Set([
            ...reading.held,
            ...conditions,
          ]),
          isGlob: true,
        })?.replaceAll(presetsVariable, reading.presetsFolder),
      );

      if (!rendered.every((glob) => glob !== undefined)) {
        return [];
      }

      return [
        [
          marker.id,
          {
            chapter: marker.place.chapter,
            concept: marker.concept,
            globs: rendered,
            // Why: a required book's marker lies at `<book>:<place>`, a place of that book.
            place: Place.getQualifiedName(marker.place, RecordId.getBook(marker.id, undefined)),
            with: marker.with,
          },
        ],
      ];
    }),
  );

const createBookJoin = (values: BookValues, globMarkers: ReadonlyMap<string, GlobMarker>): Join =>
  createJoin({
    kindsOf: (concept) => ConceptGraph.listKinds(values.concepts, concept),
    markers: globMarkers,
    scope: undefined,
  });

interface HeldMarkers {
  readonly chapters: ReadonlySet<ChapterId>;
  readonly globMarkers: ReadonlyMap<string, GlobMarker>;
}

const createHeldJoin = (values: BookValues, held: HeldMarkers): Join => {
  const requirements = [
    ...values.shelf.books.values(),
  ].flatMap((book) => [
    ...book.requires,
  ]);

  // Why: a required book's marker holds at its chapter level or in a slice a book on the shelf requires (MODEL, Scope).
  const checkIsRequired = (id: string, marker: GlobMarker): boolean => {
    const book = RecordId.getBook(id, undefined);

    return (
      book === undefined ||
      [
        undefined,
        ...requirements
          .filter((requirement) => requirement.book === book)
          .map((requirement) => requirement.slice),
      ].some(
        (slice) =>
          marker.place ===
          Place.getQualifiedName(
            {
              chapter: marker.chapter,
              slice,
            },
            book,
          ),
      )
    );
  };

  return createBookJoin(
    values,
    new Map(
      [
        ...held.globMarkers,
      ].filter(
        ([id, marker]) =>
          // Why: a marker applies only where every chapter its `with` names is held too (MODEL, Marker).
          held.chapters.has(marker.chapter) &&
          marker.with.every((chapter) => ChapterId.checkIsAmong(chapter, held.chapters)) &&
          checkIsRequired(id, marker),
      ),
    ),
  );
};

const BookValues = {
  create: createBookValues,
  createHeldJoin,
  createJoin: createBookJoin,
  getMarkerConditions,
  listGlobMarkers,
  listSetters,
  renderPattern,
  writePatternValue,
};

export { BookValues };
