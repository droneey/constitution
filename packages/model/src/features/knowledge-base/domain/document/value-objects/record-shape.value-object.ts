enum RecordShape {
  Book = 'book',
  Chapter = 'chapter',
  Concept = 'concept',
  Declaration = 'declaration',
  FactType = 'fact-type',
  Marker = 'marker',
  Parameter = 'parameter',
  Rule = 'rule',
  Vocabulary = 'vocabulary',
}

enum RecordField {
  About = 'about',
  Admitted = 'admitted',
  Books = 'books',
  Chapter = 'chapter',
  Chapters = 'chapters',
  Concept = 'concept',
  Concepts = 'concepts',
  Default = 'default',
  Definition = 'definition',
  Exclude = 'exclude',
  FactType = 'fact-type',
  FactTypes = 'fact-types',
  Grammars = 'grammars',
  Hooks = 'hooks',
  Host = 'host',
  Id = 'id',
  In = 'in',
  KindOf = 'kind-of',
  Level = 'level',
  Neg = 'neg',
  Overrides = 'overrides',
  Parameters = 'parameters',
  PartOf = 'part-of',
  Pos = 'pos',
  Preferred = 'preferred',
  Query = 'query',
  Reading = 'reading',
  Reason = 'reason',
  Requires = 'requires',
  Role = 'role',
  Roles = 'roles',
  Rule = 'rule',
  Sets = 'sets',
  Tighten = 'tighten',
  Tightens = 'tightens',
  Type = 'type',
  Value = 'value',
  Whole = 'whole',
  With = 'with',
}

const WITH_SHAPES = [
  RecordShape.Rule,
  RecordShape.Marker,
  RecordShape.Concept,
  RecordShape.FactType,
] as const;

const fieldsOfShape = {
  [RecordShape.Rule]: [
    RecordField.Level,
    RecordField.FactType,
    RecordField.About,
    RecordField.With,
    RecordField.Tightens,
  ],
  [RecordShape.Concept]: [
    RecordField.Id,
    RecordField.Preferred,
    RecordField.Admitted,
    RecordField.KindOf,
    RecordField.PartOf,
    RecordField.With,
    RecordField.Definition,
  ],
  [RecordShape.FactType]: [
    RecordField.Id,
    RecordField.Roles,
    RecordField.Reading,
    RecordField.With,
  ],
  [RecordShape.Chapter]: [
    RecordField.Requires,
    RecordField.Sets,
  ],
  [RecordShape.Vocabulary]: [
    RecordField.Concepts,
    RecordField.FactTypes,
    RecordField.Parameters,
  ],
  [RecordShape.Book]: [
    RecordField.Id,
    RecordField.Requires,
  ],
  [RecordShape.Declaration]: [
    RecordField.Books,
    RecordField.Chapters,
    RecordField.Exclude,
    RecordField.Overrides,
  ],
  [RecordShape.Parameter]: [
    RecordField.Id,
    RecordField.Type,
    RecordField.Default,
    RecordField.Tighten,
  ],
  [RecordShape.Marker]: [
    RecordField.Id,
    RecordField.Concept,
  ],
} satisfies Readonly<Record<RecordShape, readonly RecordField[]>>;

/** The form a marker matches by. */
enum MarkerForm {
  Event = 'event',
  Glob = 'glob',
  Regex = 'regex',
  TreeSitter = 'tree-sitter',
}

// Why: a finding names a marker's forms in this order, whatever order its fields are written in.
const MARKER_FORMS = [
  MarkerForm.Glob,
  MarkerForm.Regex,
  MarkerForm.TreeSitter,
  MarkerForm.Event,
] as const;

const CONTENT_FORMS = [
  MarkerForm.Regex,
  MarkerForm.TreeSitter,
] as const;

const fieldsOfForm = {
  [MarkerForm.Event]: [],
  [MarkerForm.Glob]: [
    RecordField.Pos,
    RecordField.Neg,
  ],
  [MarkerForm.Regex]: [
    RecordField.Host,
    RecordField.Pos,
    RecordField.Neg,
  ],
  [MarkerForm.TreeSitter]: [
    RecordField.Host,
    RecordField.Pos,
    RecordField.Neg,
  ],
} satisfies Readonly<Record<MarkerForm, readonly RecordField[]>>;

const fieldsHoldingLists: ReadonlySet<RecordField> = new Set([
  RecordField.With,
  RecordField.Admitted,
  RecordField.PartOf,
  RecordField.Roles,
  RecordField.Pos,
  RecordField.Neg,
  RecordField.Concepts,
  RecordField.FactTypes,
  RecordField.Parameters,
  RecordField.Requires,
  RecordField.Books,
  RecordField.Chapters,
  RecordField.Exclude,
  RecordField.Overrides,
]);
// Why: a declaration that names no hook leaves `hooks` out,
// so it is the one field a declaration may omit.
const DECLARATION_OPTIONAL_FIELDS = [
  RecordField.Hooks,
] as const;

const fieldsHoldingMaps: ReadonlySet<RecordField> = new Set([
  RecordField.About,
  RecordField.Hooks,
  RecordField.Sets,
]);
const textFields: ReadonlySet<RecordField> = new Set([
  RecordField.Id,
  RecordField.Preferred,
  RecordField.Reading,
  RecordField.FactType,
  RecordField.Level,
  RecordField.Type,
  RecordField.Tighten,
  RecordField.Concept,
]);

const nullableFields = {
  [RecordShape.Book]: new Set<RecordField>(),
  [RecordShape.Chapter]: new Set<RecordField>(),
  [RecordShape.Concept]: new Set<RecordField>([
    RecordField.KindOf,
    RecordField.Definition,
  ]),
  [RecordShape.Declaration]: new Set<RecordField>(),
  [RecordShape.FactType]: new Set<RecordField>(),
  [RecordShape.Marker]: new Set<RecordField>([
    RecordField.Host,
  ]),
  [RecordShape.Parameter]: new Set<RecordField>([
    RecordField.Tighten,
  ]),
  [RecordShape.Rule]: new Set<RecordField>([
    RecordField.Tightens,
  ]),
  [RecordShape.Vocabulary]: new Set<RecordField>(),
} satisfies Readonly<Record<RecordShape, ReadonlySet<RecordField>>>;

export {
  CONTENT_FORMS,
  DECLARATION_OPTIONAL_FIELDS,
  fieldsHoldingLists,
  fieldsHoldingMaps,
  fieldsOfForm,
  fieldsOfShape,
  MARKER_FORMS,
  MarkerForm,
  nullableFields,
  RecordField,
  RecordShape,
  textFields,
  WITH_SHAPES,
};
