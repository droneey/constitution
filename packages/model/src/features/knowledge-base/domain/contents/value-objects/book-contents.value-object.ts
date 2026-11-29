import type { ReadBook } from '../../book/value-objects';
import { GlobItem, MarkerForm } from '../../document/value-objects';
import type { FactTypeRecord } from '../../fact-type/value-objects';
import { MarkerPattern } from '../../marker/value-objects';
import type { PlacedAt } from '../../record/value-objects';
import { Placed } from '../../record/value-objects';
import { Level } from '../../rule/value-objects';
import { mapById } from '../../shared/utils';
import type { BookId } from '../../shelf/value-objects';
import { listParameterReads } from '../../statement/value-objects';
import type { BookValues } from './book-values.value-object';
import type { Contents, PlacedRecord, Reference } from './contents.value-object';
import { RecordKey, RecordKind, ReferenceVia } from './contents.value-object';

const keyOf = (kind: RecordKind, id: string): RecordKey => ({
  id,
  kind,
});

const placeKey = (
  book: BookId | undefined,
  key: RecordKey,
  record: Omit<PlacedAt, 'id'>,
): PlacedRecord => ({
  key,
  placed: Placed.create(book, {
    ...record,
    id: key.id,
  }),
});

const listPlacedRecords = (read: ReadBook): readonly PlacedRecord[] => {
  const book = read.book?.id;

  return [
    ...read.chapters.map((chapter) =>
      placeKey(book, keyOf(RecordKind.Chapter, chapter.id), {
        place: {
          chapter: chapter.id,
          slice: undefined,
        },
        with: [],
      }),
    ),
    ...read.concepts.map((concept) =>
      placeKey(book, keyOf(RecordKind.Concept, concept.id), concept),
    ),
    ...read.factTypes.map((factType) =>
      placeKey(book, keyOf(RecordKind.FactType, factType.id), factType),
    ),
    ...read.parameters.map((parameter) =>
      placeKey(book, keyOf(RecordKind.Parameter, parameter.id), {
        place: parameter.place,
        with: [],
      }),
    ),
    ...read.markers.map((marker) => placeKey(book, keyOf(RecordKind.Marker, marker.id), marker)),
    ...[
      ...read.rules,
      ...read.context.rules,
    ].map((rule) => placeKey(book, keyOf(RecordKind.Rule, rule.id), rule)),
  ];
};

const listReferencedConcepts = (pattern: MarkerPattern | undefined): readonly string[] =>
  pattern?.form === MarkerForm.Glob
    ? pattern.globs.map(GlobItem.read).flatMap((globItem) =>
        'concept' in globItem
          ? [
              globItem.concept,
            ]
          : [],
      )
    : [];

const referTo =
  (from: RecordKey) =>
  (kind: RecordKind, via: ReferenceVia) =>
  (id: string): Reference => ({
    from,
    to: keyOf(kind, id),
    via,
  });

const listWithReferences = (from: RecordKey, chapters: readonly string[]): readonly Reference[] =>
  chapters.map(referTo(from)(RecordKind.Chapter, ReferenceVia.With));

const listFieldReferences = (read: ReadBook): readonly Reference[] => [
  ...read.chapters.flatMap((chapter) => {
    const refer = referTo(keyOf(RecordKind.Chapter, chapter.id));

    return [
      ...chapter.requires.map(refer(RecordKind.Chapter, ReferenceVia.Requires)),
      ...[
        ...chapter.sets,
      ].flatMap(([parameter, setting]) => [
        refer(RecordKind.Parameter, ReferenceVia.Sets)(parameter),
        ...setting.holdsIn.map(refer(RecordKind.Concept, ReferenceVia.In)),
      ]),
    ];
  }),
  ...read.concepts.flatMap((concept) => {
    const key = keyOf(RecordKind.Concept, concept.id);
    const refer = referTo(key);

    return [
      ...listWithReferences(key, concept.with),
      ...concept.partOf.map(refer(RecordKind.Concept, ReferenceVia.PartOf)),
      ...(concept.kindOf === undefined
        ? []
        : [
            refer(RecordKind.Concept, ReferenceVia.KindOf)(concept.kindOf),
          ]),
    ];
  }),
  ...read.factTypes.flatMap((factType) => {
    const key = keyOf(RecordKind.FactType, factType.id);

    return [
      ...listWithReferences(key, factType.with),
      ...factType.roles.map((role) =>
        referTo(key)(RecordKind.Concept, ReferenceVia.Role)(role.concept),
      ),
    ];
  }),
  ...read.markers.flatMap((marker) => {
    const key = keyOf(RecordKind.Marker, marker.id);
    const refer = referTo(key);

    return [
      ...(marker.concept === undefined
        ? []
        : [
            refer(RecordKind.Concept, ReferenceVia.Concept)(marker.concept),
          ]),
      ...(marker.host === undefined
        ? []
        : [
            refer(RecordKind.Concept, ReferenceVia.Host)(marker.host),
          ]),
      ...listWithReferences(key, marker.with),
      ...listReferencedConcepts(marker.pattern).map(
        refer(RecordKind.Concept, ReferenceVia.Reference),
      ),
      ...[
        ...MarkerPattern.listParameterReads(marker.pattern),
      ].map(refer(RecordKind.Parameter, ReferenceVia.Pattern)),
    ];
  }),
  ...read.rules.flatMap((rule) => {
    const key = keyOf(RecordKind.Rule, rule.id);
    const refer = referTo(key);

    return [
      ...listWithReferences(key, rule.with),
      ...(rule.factType === undefined
        ? []
        : [
            refer(RecordKind.FactType, ReferenceVia.FactType)(rule.factType),
          ]),
      ...(rule.about.concept === undefined
        ? []
        : [
            refer(RecordKind.Concept, ReferenceVia.About)(rule.about.concept),
          ]),
      ...(rule.tightens === undefined
        ? []
        : [
            refer(RecordKind.Rule, ReferenceVia.Tightens)(rule.tightens),
          ]),
      ...[
        ...listParameterReads(rule.statement),
      ].map(refer(RecordKind.Parameter, ReferenceVia.Statement)),
    ];
  }),
];

interface ContentsQuestion {
  readonly references: readonly Reference[];
  readonly values: BookValues;
}

const findRolePosition = (
  factType: FactTypeRecord | undefined,
  role: string | undefined,
): number | undefined => {
  const position = factType?.roles.findIndex((each) => each.id === role) ?? -1;

  return position < 0 ? undefined : position;
};

const createBookContents = (read: ReadBook, question: ContentsQuestion): Contents => {
  // Why: a rule of no fact type is looked up too, and none answers it.
  const factTypes: ReadonlyMap<string | undefined, FactTypeRecord> = mapById(read.factTypes);

  return {
    ...question.values,
    records: new Map(
      listPlacedRecords(read).map((record) => [
        RecordKey.getName(record.key),
        record,
      ]),
    ),
    references: [
      ...listFieldReferences(read),
      ...question.references,
    ],
    rules: new Map(
      [
        ...read.rules,
        ...read.context.rules,
      ].map((rule) => [
        rule.id,
        {
          about: rule.about.concept,
          factType: rule.factType,
          level: rule.level ?? Level.Should,
          parameters: listParameterReads(rule.statement),
          role: rule.about.role,
          rolePosition: findRolePosition(factTypes.get(rule.factType), rule.about.role),
          tightens: new Set(
            rule.tightens === undefined
              ? []
              : [
                  rule.tightens,
                ],
          ),
        },
      ]),
    ),
  };
};

export type { ContentsQuestion };
export { createBookContents };
