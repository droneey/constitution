import type { YamlMap, YamlValue } from '../../document/value-objects';
import { referenceItem } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, FindingReason, LawFamily } from '../../finding/value-objects';
import type { MarkerRecord } from '../../marker/value-objects';
import type { Join, PlaceItem, SplitList } from '../../place/value-objects';
import {
  checkIsGuarded,
  getFolder,
  readRegexPlace,
  readSplitParts,
} from '../../place/value-objects';
import { getPlacedConditions } from '../../scope/value-objects';
import { requireDefined } from '../../shared/utils';
import type { PresetEntry } from '../value-objects';
import {
  BACKREFERENCE,
  listPlainTexts,
  listSettingNodes,
  listSettingSplices,
  readRegex,
  readSettingList,
  readSettingMap,
  readSplice,
  readSplitItem,
  SpliceForm,
} from '../value-objects';
import { PresetBook } from './preset-book.service';

const createEntryFinding = (
  code: FindingCode,
  subject: string,
  detail: readonly string[],
): Finding =>
  createFinding(LawFamily.PresetEntries, code, {
    detail,
    subject,
  });

const createEntryJoin = (book: PresetBook, entry: PresetEntry): Join => {
  const placed = PresetBook.placeEntry(book, entry);

  return PresetBook.createReaderJoin(book, placed, getPlacedConditions(book.values.shelf, placed));
};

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
  const partPathPlacements = reader.markers
    .filter((marker) => members.has(marker.id))
    .flatMap((marker) => [
      ...marker.positives,
      ...marker.negatives,
    ])
    .filter(
      (path) =>
        join.decide({
          concept: asked.part,
          path,
        }).isMarked,
    )
    .map((path) => {
      // Why: a path at the root lies in no folder, which no instance's chain holds.
      const inside: ReadonlySet<string | undefined> = join.decide({
        concept: asked.whole,
        path,
      }).chain;

      return {
        isInside: inside.has(getFolder(path)),
        isInWhole: inside.size > 0,
      };
    });

  return (
    partPathPlacements.some((each) => each.isInside) &&
    partPathPlacements.some((each) => each.isInWhole && !each.isInside)
  );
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
        createEntryFinding(FindingCode.JoinEmpty, entry.rule, [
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
          createEntryFinding(FindingCode.PartInInstanceUntested, entry.rule, [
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
  captured: readonly PlaceItem[],
): readonly Finding[] => [
  ...(captured.length === 0
    ? [
        createEntryFinding(FindingCode.BackreferenceWithoutInstance, entry.rule, [
          FindingReason.NoInstance,
          entry.file,
        ]),
      ]
    : []),
  ...captured
    .filter((placeItem) => placeItem.length === 1)
    .map((placeItem) => placeItem[0])
    .flatMap((concept) => {
      if (!join.checkHasInstance(concept) || join.checkIsMixed(concept)) {
        return [
          createEntryFinding(FindingCode.BackreferenceWithoutInstance, entry.rule, [
            concept,
            entry.file,
          ]),
        ];
      }

      return join.checkIsRanked(concept)
        ? []
        : [
            createEntryFinding(FindingCode.JoinUnwritable, entry.rule, [
              concept,
              FindingReason.Instance,
              entry.file,
            ]),
          ];
    }),
];

const listRegexPlaceFindings = (entry: PresetEntry, reader: PlaceReader): readonly Finding[] => {
  const { join } = reader;
  const places = listSettingNodes(entry.files)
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

  const captured = places.flatMap((place) => {
    const index = join.findCapturing(place);
    // Stryker disable next-line ConditionalExpression: an undefined index reads no item, as the guard gives none
    const giving = index === undefined ? undefined : place[index];

    return giving === undefined
      ? []
      : [
          giving,
        ];
  });
  const findings = places.flatMap((place) =>
    listItemFindings(reader, {
      entry,
      place,
    }),
  );

  return listPlainTexts(entry.files).some((text) => BACKREFERENCE.test(text))
    ? [
        ...findings,
        ...listInstanceFindings(entry, join, captured),
      ]
    : findings;
};

const listSpliceFindings = (entry: PresetEntry, join: Join): readonly Finding[] =>
  listSettingSplices(entry.files).flatMap(({ concept, form }) => {
    const { isWritable } = readSplice(join, concept, form);

    return [
      ...(join.checkIsEmpty(concept)
        ? [
            createEntryFinding(FindingCode.JoinEmpty, entry.rule, [
              concept,
              entry.file,
            ]),
          ]
        : []),
      ...(isWritable
        ? []
        : [
            createEntryFinding(FindingCode.JoinUnwritable, entry.rule, [
              concept,
              form,
              entry.file,
            ]),
          ]),
    ];
  });

interface SplitWrite {
  readonly file: string;
  readonly files: YamlMap;
  readonly join: Join;
  readonly rule: string;
}

interface ListedItem {
  readonly list: string;
  readonly map: string;
  readonly member: YamlValue;
  readonly write: SplitWrite;
}

// Why: a tool reads its include list and its exclude list under one map,
// so a split is judged over the lists right under each map,
// and a file that is one list over that list alone.
const listMapItems = (
  raw: YamlValue,
  path: readonly string[],
  write: SplitWrite,
): readonly ListedItem[] => {
  const list = readSettingList(raw);

  if (list !== undefined) {
    return list.map((member) => ({
      member,
      list: JSON.stringify(path),
      map: JSON.stringify(path.length > 1 ? path.slice(0, -1) : path),
      write,
    }));
  }

  return [
    ...(readSettingMap(raw) ?? []),
  ].flatMap(([key, setting]) =>
    listMapItems(
      setting,
      [
        ...path,
        key,
      ],
      write,
    ),
  );
};

const checkHoldsNegation = (join: Join, concept: string): boolean =>
  readSplitParts(join.listLists(concept)).exclude.length > 0;

// Why: a tool with two lists reads a `!` as a name,
// so an item written with one beside a split is a dead literal,
// as is a whole place that holds a `!`.
const checkIsNegatedBesideSplit = ({ member, write }: ListedItem): boolean => {
  if (typeof member !== 'string') {
    return false;
  }

  // Stryker disable next-line OptionalChaining: the pattern always sets its groups
  const reference = referenceItem.exec(member)?.groups;

  return reference?.negated === ''
    ? // Stryker disable next-line StringLiteral: the message only a person reads
      checkHoldsNegation(write.join, requireDefined(reference.id, 'The pattern sets its group id'))
    : member.startsWith('!');
};

// Why: a positive item beside `.include` is part of the include, so it meets the same rule; a
// whole place there holds no `!` its lists could guard by, or it is mixed.
const listIncluded = ({ member, write }: ListedItem): readonly SplitList[] => {
  const split = readSplitItem(member);

  if (split !== undefined) {
    return split.form === SpliceForm.Include ? write.join.listLists(split.concept) : [];
  }

  return typeof member === 'string' && !member.startsWith('!')
    ? [
        [
          {
            glob: member,
            isNegated: false,
          },
        ],
      ]
    : [];
};

const createSplitFinding = (at: ListedItem, name: string, reason: FindingReason): Finding =>
  createEntryFinding(FindingCode.JoinUnwritable, at.write.rule, [
    name,
    reason,
    at.write.file,
  ]);

interface SplitMember extends ListedItem {
  readonly concept: string;
  readonly form: SpliceForm;
}

const listPartialFindings = (forms: readonly SplitMember[]): readonly Finding[] =>
  [
    ...new Set(forms.map((each) => each.concept)),
  ].flatMap((concept) => {
    const own = forms.filter((each) => each.concept === concept);
    // Stryker disable next-line StringLiteral: the message only a person reads
    const first = requireDefined(own[0], 'a concept is listed only where one of its forms is');
    const isPartial =
      own.some((one) => own.some((other) => other.list === one.list && other.form !== one.form)) ||
      (new Set(own.map((each) => each.form)).size === 1 &&
        checkHoldsNegation(first.write.join, concept));

    return isPartial
      ? [
          createSplitFinding(first, concept, FindingReason.Partial),
        ]
      : [];
  });

// Why: module names are a list of their own,
// never read beside a tool's include and exclude lists of paths.
const judgeSplitMap = (items: readonly ListedItem[]): readonly Finding[] => {
  const forms = items.flatMap((at): readonly SplitMember[] => {
    const split = readSplitItem(at.member);

    return split === undefined || split.form === SpliceForm.Module
      ? []
      : [
          {
            ...at,
            ...split,
          },
        ];
  });
  const includes = forms.filter((each) => each.form === SpliceForm.Include);
  const lists = new Set(includes.map((each) => each.list));
  const isLeaking = !checkIsGuarded(items.filter((at) => lists.has(at.list)).flatMap(listIncluded));

  return forms.length === 0
    ? []
    : [
        ...(isLeaking
          ? [
              createSplitFinding(
                // Stryker disable next-line StringLiteral: the message only a person reads
                requireDefined(includes[0], 'a leak reads an include part'),
                [
                  ...new Set(includes.map((each) => each.concept)),
                ].join(', '),
                FindingReason.Leak,
              ),
            ]
          : []),
        ...listPartialFindings(forms),
        ...items
          .filter(checkIsNegatedBesideSplit)
          .map((at) => createSplitFinding(at, String(at.member), FindingReason.Mixed)),
      ];
};

const listSplitFindings = (writes: readonly SplitWrite[]): readonly Finding[] =>
  [
    ...Map.groupBy(
      writes.flatMap((write) =>
        [
          ...write.files,
        ].flatMap(([file, setting]) =>
          listMapItems(
            setting,
            [
              file,
            ],
            write,
          ),
        ),
      ),
      (at) => at.map,
    ).values(),
  ].flatMap(judgeSplitMap);

// Why: a book has no project, so its check reads each entry's place in the entry's conditions;
// a unit reads it in its declared chapters, by the same laws.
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
      ...(unit === undefined
        ? listSplitFindings([
            {
              file: entry.file,
              files: entry.files,
              join: reader.join,
              rule: entry.rule,
            },
          ])
        : []),
    ];
  });

export type { SplitWrite };
export { createEntryFinding, createEntryJoin, listPlaceFindings, listSplitFindings };
