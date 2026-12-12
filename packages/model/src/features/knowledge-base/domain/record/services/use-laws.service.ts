import type { ReadBook } from '../../book/value-objects';
import type { Reference } from '../../contents/value-objects';
import {
  getRuleName,
  RecordKey,
  RecordKind,
  ReferenceVia,
  USED_KINDS,
  USING_KINDS,
} from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { checkIsMember, listReachedNodes } from '../../shared/utils';
import type { SliceName } from '../../shelf/value-objects';
import { coreChapter } from '../../shelf/value-objects';
import { Place } from '../value-objects';

// Why: a marker's own concept is used through the marker, so its reference is walked back,
// from the concept.
const listUseEdges = (
  references: readonly Reference[],
): ReadonlyMap<string, readonly Reference[]> =>
  Map.groupBy(
    references.flatMap(({ from, to, via }): readonly Reference[] => {
      if (via === ReferenceVia.Concept) {
        return [
          {
            from: to,
            to: from,
            via,
          },
        ];
      }

      return checkIsMember(USING_KINDS, from.kind) &&
        checkIsMember(USED_KINDS, to.kind) &&
        to.kind !== RecordKind.Marker
        ? [
            {
              from,
              to,
              via,
            },
          ]
        : [];
    }),
    ({ from }) => RecordKey.getName(from),
  );

const addSettingUsers = (
  read: ReadBook,
  users: ReadonlyMap<string, Set<SliceName | undefined>>,
): void => {
  const homes = new Map(
    read.concepts.map((concept) => [
      concept.id,
      concept.place.chapter,
    ]),
  );

  for (const chapter of read.chapters) {
    for (const [parameter, setting] of chapter.sets) {
      for (const key of [
        {
          id: parameter,
          kind: RecordKind.Parameter,
        },
        ...setting.holdsIn
          .filter((concept) => homes.get(concept) !== coreChapter)
          .map((concept) => ({
            id: concept,
            kind: RecordKind.Concept,
          })),
      ]) {
        users.get(RecordKey.getName(key))?.add(undefined);
      }
    }
  }
};

const listUsers = (
  read: ReadBook,
  references: readonly Reference[],
): ReadonlyMap<string, ReadonlySet<SliceName | undefined>> => {
  const edges = listUseEdges(references);
  const users = new Map<string, Set<SliceName | undefined>>();

  const listNext = (name: string): readonly string[] =>
    (edges.get(name) ?? []).map(({ to }) => RecordKey.getName(to));

  for (const rule of read.rules) {
    for (const name of listReachedNodes(
      [
        getRuleName(rule.id),
      ],
      listNext,
    )) {
      users.getOrInsertComputed(name, () => new Set()).add(rule.place.slice);
    }
  }

  addSettingUsers(read, users);

  return users;
};

const listUseFindings = (read: ReadBook, references: readonly Reference[]): readonly Finding[] => {
  const users = listUsers(read, references);
  const conceptPlaces = new Map<string | undefined, Place>(
    read.concepts.map((concept) => [
      concept.id,
      concept.place,
    ]),
  );

  return [
    ...read.concepts.map(
      (record) =>
        [
          RecordKind.Concept,
          record,
          undefined,
        ] as const,
    ),
    ...read.factTypes.map(
      (record) =>
        [
          RecordKind.FactType,
          record,
          undefined,
        ] as const,
    ),
    ...read.parameters.map(
      (record) =>
        [
          RecordKind.Parameter,
          record,
          undefined,
        ] as const,
    ),
    ...read.markers.map(
      (record) =>
        [
          RecordKind.Marker,
          record,
          record.concept,
        ] as const,
    ),
  ].flatMap(([kind, record, concept]) => {
    const used = users.get(
      RecordKey.getName({
        id: record.id,
        kind,
      }),
    );
    const here = record.place.slice;
    const markerConcept = conceptPlaces.get(concept);

    const createBookFinding = (code: FindingCode, detail: readonly string[]): Finding =>
      createFinding(LawFamily.Books, code, {
        detail,
        subject: record.id,
      });

    const markerOutOfPlace =
      markerConcept !== undefined && here !== undefined && markerConcept.slice === undefined
        ? [
            createBookFinding(FindingCode.RecordMisplaced, [
              kind,
              record.place.chapter,
            ]),
          ]
        : [];

    if (used === undefined) {
      return [
        ...markerOutOfPlace,
        createBookFinding(FindingCode.RecordUnused, [
          kind,
        ]),
      ];
    }

    const [only] = used.size === 1 ? used : [];

    return kind === RecordKind.Marker || only === here
      ? markerOutOfPlace
      : [
          createBookFinding(FindingCode.RecordMisplaced, [
            kind,
            Place.getName({
              chapter: record.place.chapter,
              slice: only,
            }),
          ]),
        ];
  });
};

export { listUseFindings };
