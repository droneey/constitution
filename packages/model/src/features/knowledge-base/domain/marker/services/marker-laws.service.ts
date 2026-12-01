import { ConceptGraph } from '../../concept/value-objects';
import { BookValues } from '../../contents/value-objects';
import { GlobItem, MarkerForm, MarkNamespace, writeMark } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import {
  createFinding,
  FindingCode,
  FindingReason,
  LawFamily,
  writeFindingId,
} from '../../finding/value-objects';
import { ATOM } from '../../place/value-objects';
import { Placed } from '../../record/value-objects';
import { checkIsPlaceSeen } from '../../scope/value-objects';
import { checkIsMember, compareCodePoints, listReachedNodes } from '../../shared/utils';
import type { BookId } from '../../shelf/value-objects';
import { coreChapter, Shelf } from '../../shelf/value-objects';
import { MarkerPattern, MarkerRecord } from '../value-objects';

interface BookMarkers {
  readonly book: BookId | undefined;
  readonly markers: readonly MarkerRecord[];
}

const createMarkingFinding = (
  code: FindingCode,
  subject: string,
  detail: readonly string[],
): Finding =>
  createFinding(LawFamily.Marking, code, {
    detail,
    subject,
  });

interface ConceptGlobs {
  readonly concept: string;
  readonly globs: readonly string[];
  readonly id: string;
}

const listConceptGlobs = (markers: readonly MarkerRecord[]): readonly ConceptGlobs[] =>
  markers.flatMap(({ concept, id, pattern }) => {
    if (pattern?.form !== MarkerForm.Glob) {
      return [];
    }

    // Stryker disable next-line ConditionalExpression: a glob of no concept is a kind of none and holds no kind, so it reads and holds no place; it narrows the type
    return concept === undefined
      ? []
      : [
          {
            concept,
            globs: pattern.globs,
            id,
          },
        ];
  });

type GlobReference = Extract<
  GlobItem,
  {
    readonly concept: string;
  }
>;

const listReferences = (globs: readonly string[]): readonly string[] =>
  // Stryker disable next-line MethodExpression: a path read as a reference names no concept, so it reaches no place and closes no cycle
  globs
    .map(GlobItem.read)
    .filter((globItem): globItem is GlobReference => 'concept' in globItem)
    .map(({ concept }) => concept);

const listCycleFindings = (
  values: BookValues,
  markers: readonly MarkerRecord[],
): readonly Finding[] => {
  const globMarkers = listConceptGlobs(markers);

  const readPlaces = (genus: string): ReadonlySet<string> =>
    new Set(
      globMarkers
        .filter(({ concept }) =>
          ConceptGraph.checkIsKindOf(values.concepts, {
            concept,
            genus,
          }),
        )
        .flatMap(({ globs }) => listReferences(globs)),
    );

  const listReachable = (start: string): ReadonlySet<string> =>
    listReachedNodes(
      [
        start,
      ],
      readPlaces,
    );

  return globMarkers.flatMap(({ concept, globs, id }) =>
    listReferences(globs)
      .filter((reference) =>
        [
          ...ConceptGraph.listKinds(values.concepts, concept),
        ].some((holder) => listReachable(reference).has(holder)),
      )
      .map((reference) =>
        createMarkingFinding(FindingCode.ReferenceCycle, id, [
          reference,
        ]),
      ),
  );
};

// Why: excluding items are read in their order, so only globs of none may be sorted.
const sortGlobs = (globs: readonly string[]): readonly string[] =>
  globs.some(GlobItem.checkIsNegated)
    ? globs
    : [
        ...new Set(globs),
      ].sort(compareCodePoints);

const getMarkerKey = (
  marker: MarkerRecord,
  rendered: readonly string[] | undefined,
): string | undefined => {
  const { pattern } = marker;

  if (pattern === undefined) {
    return;
  }

  return JSON.stringify([
    marker.concept,
    MarkerRecord.checkIsContent(marker) ? marker.host : undefined,
    pattern.form === MarkerForm.Glob ? sortGlobs(rendered ?? pattern.globs) : pattern,
  ]);
};

const listRestatedFindings = (values: BookValues, read: BookMarkers): readonly Finding[] => {
  const globMarkers = BookValues.listGlobMarkers(values, read.markers);
  const keyed = read.markers.flatMap((marker) => {
    const key = getMarkerKey(marker, globMarkers.get(marker.id)?.globs);

    return key === undefined
      ? []
      : [
          {
            key,
            marker,
            placed: Placed.create(read.book, marker),
          },
        ];
  });

  return keyed.flatMap((one) =>
    keyed
      .filter((other) => other.key === one.key)
      .filter((other) => {
        const isOtherSeen = checkIsPlaceSeen(values.shelf, {
          reader: one.placed,
          named: other.placed,
        });
        const isSeen = checkIsPlaceSeen(values.shelf, {
          reader: other.placed,
          named: one.placed,
        });

        return isOtherSeen && (!isSeen || compareCodePoints(one.marker.id, other.marker.id) > 0);
      })
      .map((other) =>
        createMarkingFinding(FindingCode.MarkerRestated, one.marker.id, [
          other.marker.id,
        ]),
      ),
  );
};

const listHostAndEventFindings = (
  values: BookValues,
  markers: readonly MarkerRecord[],
): readonly Finding[] => {
  const concepts = [
    ...values.concepts.genera.keys(),
  ];
  const globMarkers = listConceptGlobs(markers);

  const checkHasFiles = (host: string): boolean =>
    globMarkers.some(({ concept }) =>
      ConceptGraph.checkIsKindOf(values.concepts, {
        concept,
        genus: host,
      }),
    );

  return markers.flatMap((marker) => {
    const { host, pattern } = marker;

    return [
      ...(MarkerRecord.checkIsContent(marker) &&
      checkIsMember(concepts, host) &&
      !checkHasFiles(host)
        ? [
            createMarkingFinding(FindingCode.HostMarksNoFile, marker.id, [
              host,
            ]),
          ]
        : []),
      ...(pattern?.form === MarkerForm.Event && marker.place.chapter === coreChapter
        ? [
            createMarkingFinding(FindingCode.EventInCore, marker.id, [
              writeFindingId(marker.concept),
            ]),
          ]
        : []),
    ];
  });
};

const listUnmarkedValueFindings = (
  values: BookValues,
  markers: readonly MarkerRecord[],
): readonly Finding[] =>
  [
    ...values.settings,
  ].flatMap(([parameter, setters]) =>
    setters
      .filter((setter) => setter.holdsIn.size > 0)
      .flatMap((setter) => {
        const read = writeMark(MarkNamespace.Parameter, parameter);
        const mine = Shelf.closeChapters(values.shelf, [
          setter.chapter,
        ]);
        const readers = markers.flatMap((marker) =>
          marker.pattern?.form === MarkerForm.Glob &&
          marker.pattern.globs.some((glob) => glob.includes(read))
            ? [
                {
                  globs: marker.pattern.globs,
                  marker,
                },
              ]
            : [],
        );

        return readers
          .filter(({ globs, marker }) => {
            const conditions = BookValues.getMarkerConditions(values, marker);
            const widened = new Set([
              ...conditions,
              ...mine,
            ]);
            const isChanged = globs.some(
              (glob) =>
                BookValues.renderPattern(values, glob, {
                  conditions,
                  declared: conditions,
                  isGlob: true,
                }) !==
                BookValues.renderPattern(values, glob, {
                  conditions: widened,
                  declared: widened,
                  isGlob: true,
                }),
            );
            const hasOwn = readers.some(
              ({ marker: other }) =>
                other.concept === marker.concept &&
                BookValues.getMarkerConditions(values, other).has(setter.chapter),
            );

            return (
              [
                ...conditions,
              ].every((chapter) => mine.has(chapter)) &&
              isChanged &&
              !hasOwn
            );
          })
          .map(({ marker }) =>
            createMarkingFinding(FindingCode.ValueMarksNothing, setter.chapter, [
              parameter,
              marker.id,
            ]),
          );
      }),
  );

interface AtomRead {
  readonly defaults: ReadonlyMap<string, unknown>;
  readonly markers: readonly MarkerRecord[];
  readonly sets: readonly (readonly [
    string,
    unknown,
  ])[];
}

const listAtomFindings = (values: BookValues, read: AtomRead): readonly Finding[] =>
  read.markers.flatMap((marker) => {
    if (marker.pattern?.form !== MarkerForm.Glob) {
      return [];
    }

    return [
      ...MarkerPattern.listParameterReads(marker.pattern),
    ]
      .filter((parameter) => values.parameters.has(parameter))
      .flatMap((parameter) =>
        [
          read.defaults.get(parameter),
          ...read.sets.filter(([id]) => id === parameter).map(([, given]) => given),
        ]
          .filter((given) => typeof given !== 'string' || !ATOM.test(given))
          .map(() =>
            createFinding(LawFamily.Records, FindingCode.BadValue, {
              detail: [
                FindingReason.GlobReadsNoAtom,
                MarkerForm.Glob,
                parameter,
              ],
              subject: marker.id,
            }),
          ),
      );
  });

export {
  listAtomFindings,
  listCycleFindings,
  listHostAndEventFindings,
  listRestatedFindings,
  listUnmarkedValueFindings,
};
