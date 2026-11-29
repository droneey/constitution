import { PresetBook } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, FindingReason, LawFamily } from '../../finding/value-objects';
import type { MarkerRecord } from '../../marker/value-objects';
import type { Join, PlaceItem } from '../../place/value-objects';
import { getFolder, readRegexPlace } from '../../place/value-objects';
import { getConditions } from '../../scope/value-objects';
import type { PresetEntry } from '../value-objects';
import {
  BACKREFERENCE,
  listNodes,
  listPlainTexts,
  listSplices,
  readRegex,
  readSplice,
} from '../value-objects';

const findingOf = (code: FindingCode, subject: string, detail: readonly string[]): Finding =>
  createFinding(LawFamily.PresetEntries, code, {
    detail,
    subject,
  });

/** A join an entry's places are read in, and the markers it reads, whose fixtures test a part's instance. */
interface PlaceReader {
  readonly join: Join;
  readonly markers: readonly MarkerRecord[];
}

const checkIsPartTested = (
  reader: PlaceReader,
  asked: {
    readonly part: string;
    readonly whole: string;
  },
): boolean => {
  const { join } = reader;
  const members = new Set(
    [
      asked.whole,
      asked.part,
    ].flatMap((concept) => join.listMembers(concept)),
  );
  const ins = reader.markers
    .filter((marker) => members.has(marker.id))
    .flatMap((marker) => [
      ...marker.positives,
      ...marker.negatives,
    ])
    .filter((path) => join.decide(asked.part, path).isMarked)
    .map((path) => {
      // Why: a path at the root lies in no folder, which no instance's chain holds.
      const inside: ReadonlySet<string | undefined> = join.decide(asked.whole, path).chain;

      return {
        isInside: inside.has(getFolder(path)),
        isInWhole: inside.size > 0,
      };
    });

  return ins.some((each) => each.isInside) && ins.some((each) => each.isInWhole && !each.isInside);
};

const listItemFindings = (
  reader: PlaceReader,
  at: {
    readonly entry: PresetEntry;
    readonly place: readonly PlaceItem[];
  },
): readonly Finding[] => {
  const { join } = reader;
  const { entry, place } = at;

  return place.flatMap((placeItem) => {
    const [whole, part] = placeItem;

    if (join.checkIsEmpty(part ?? whole) || (part !== undefined && !join.checkHasInstance(whole))) {
      return [
        findingOf(FindingCode.JoinEmpty, entry.rule, [
          placeItem.join('/'),
          entry.file,
        ]),
      ];
    }

    return part === undefined ||
      checkIsPartTested(reader, {
        part,
        whole,
      })
      ? []
      : [
          findingOf(FindingCode.PartInInstanceUntested, entry.rule, [
            whole,
            part,
            entry.file,
          ]),
        ];
  });
};

const listInstanceFindings = (
  entry: PresetEntry,
  join: Join,
  read: {
    readonly captured: readonly PlaceItem[];
    readonly forms: readonly string[];
  },
): readonly Finding[] => {
  const { captured, forms } = read;

  return [
    ...(captured.length === 0
      ? [
          findingOf(FindingCode.BackreferenceWithoutInstance, entry.rule, [
            FindingReason.NoInstance,
            entry.file,
          ]),
        ]
      : []),
    ...[
      ...captured.filter((placeItem) => placeItem.length === 1).map((placeItem) => placeItem[0]),
      ...forms,
    ].flatMap((concept) => {
      if (!join.checkHasInstance(concept) || join.checkIsMixed(concept)) {
        return [
          findingOf(FindingCode.BackreferenceWithoutInstance, entry.rule, [
            concept,
            entry.file,
          ]),
        ];
      }

      return join.checkIsRanked(concept)
        ? []
        : [
            findingOf(FindingCode.JoinUnwritable, entry.rule, [
              concept,
              FindingReason.Instance,
              entry.file,
            ]),
          ];
    }),
  ];
};

const listRegexPlaceFindings = (entry: PresetEntry, reader: PlaceReader): readonly Finding[] => {
  const { join } = reader;
  const places = listNodes(entry.files)
    .map(readRegex)
    .flatMap((regex) => {
      const place = regex === undefined ? undefined : readRegexPlace(regex.value);

      return place === undefined
        ? []
        : [
            place,
          ];
    });

  if (places.length === 0) {
    return [];
  }

  const forms = places.flatMap((place) =>
    'of' in place
      ? [
          place.of,
        ]
      : [],
  );
  const itemPlaces = places.filter((place): place is readonly PlaceItem[] => !('of' in place));
  const captured = itemPlaces.flatMap((place) => {
    const index = join.capture(place);
    // Stryker disable next-line ConditionalExpression: an undefined index reads no item, as the guard gives none
    const giving = index === undefined ? undefined : place[index];

    return giving === undefined
      ? []
      : [
          giving,
        ];
  });
  const findings = [
    ...forms
      .filter((concept) => join.checkIsEmpty(concept))
      .map((concept) =>
        findingOf(FindingCode.JoinEmpty, entry.rule, [
          concept,
          entry.file,
        ]),
      ),
    ...itemPlaces.flatMap((place) =>
      listItemFindings(reader, {
        entry,
        place,
      }),
    ),
  ];

  const readsInstance =
    listPlainTexts(entry.files).some((text) => BACKREFERENCE.test(text)) || forms.length > 0;

  return readsInstance
    ? [
        ...findings,
        ...listInstanceFindings(entry, join, {
          captured,
          forms,
        }),
      ]
    : findings;
};

const listSpliceFindings = (entry: PresetEntry, join: Join): readonly Finding[] =>
  listSplices(entry.files).flatMap(({ concept, form }) => {
    const { isUnwritable } = readSplice(join, concept, form);

    return [
      ...(join.checkIsEmpty(concept)
        ? [
            findingOf(FindingCode.JoinEmpty, entry.rule, [
              concept,
              entry.file,
            ]),
          ]
        : []),
      ...(isUnwritable
        ? [
            findingOf(FindingCode.JoinUnwritable, entry.rule, [
              concept,
              form,
              entry.file,
            ]),
          ]
        : []),
    ];
  });

const createEntryJoin = (book: PresetBook, entry: PresetEntry): Join => {
  const placed = PresetBook.placeEntry(book, entry);

  return PresetBook.createReaderJoin(book, placed, getConditions(book.values.shelf, placed));
};

// Why: a book has no project, so its check reads each entry's place in the entry's conditions; a unit reads it in its
// declared chapters (MODEL, Presets, Values), by the same laws.
const listPlaceFindings = (
  book: PresetBook,
  entries: readonly PresetEntry[],
  unit: PlaceReader | undefined,
): readonly Finding[] =>
  entries.flatMap((entry) => {
    const reader = unit ?? {
      join: createEntryJoin(book, entry),
      markers: book.read.markers,
    };

    return [
      ...listRegexPlaceFindings(entry, reader),
      ...listSpliceFindings(entry, reader.join),
    ];
  });

export { listPlaceFindings };
