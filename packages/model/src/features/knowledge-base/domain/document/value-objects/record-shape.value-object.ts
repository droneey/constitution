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
  Chapters = 'chapters',
  Concept = 'concept',
  Concepts = 'concepts',
  Data = 'data',
  Default = 'default',
  Definition = 'definition',
  FactType = 'fact-type',
  FactTypes = 'fact-types',
  Grammars = 'grammars',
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

const fieldsOfShape: Readonly<Record<RecordShape, readonly RecordField[]>> = {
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
    RecordField.Data,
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
};

/** The form a marker matches by: an event, globs, a regex or a tree-sitter query. */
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

const fieldsOfForm: Readonly<Record<MarkerForm, readonly RecordField[]>> = {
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
};

const listFields: ReadonlySet<RecordField> = new Set([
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
  RecordField.Data,
  RecordField.Overrides,
]);
const mapFields: ReadonlySet<RecordField> = new Set([
  RecordField.About,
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
const nullableFields: Readonly<Record<RecordShape, ReadonlySet<RecordField>>> = {
  [RecordShape.Book]: new Set(),
  [RecordShape.Chapter]: new Set(),
  [RecordShape.Concept]: new Set([
    RecordField.KindOf,
    RecordField.Definition,
  ]),
  [RecordShape.Declaration]: new Set(),
  [RecordShape.FactType]: new Set(),
  [RecordShape.Marker]: new Set([
    RecordField.Host,
  ]),
  [RecordShape.Parameter]: new Set([
    RecordField.Tighten,
  ]),
  [RecordShape.Rule]: new Set([
    RecordField.Tightens,
  ]),
  [RecordShape.Vocabulary]: new Set(),
};

export {
  CONTENT_FORMS,
  fieldsOfForm,
  fieldsOfShape,
  listFields,
  MARKER_FORMS,
  MarkerForm,
  mapFields,
  nullableFields,
  RecordField,
  RecordShape,
  textFields,
  WITH_SHAPES,
};
