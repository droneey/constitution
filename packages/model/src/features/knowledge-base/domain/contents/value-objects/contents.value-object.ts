import type { Placed } from '../../record/value-objects';
import type { RuleFacts } from '../../rule/value-objects';
import type { BookValues } from './book-values.value-object';

enum RecordKind {
  Chapter = 'chapter',
  Concept = 'concept',
  Entry = 'entry',
  FactType = 'fact-type',
  Marker = 'marker',
  Parameter = 'parameter',
  Rule = 'rule',
}

const USING_KINDS = [
  RecordKind.Concept,
  RecordKind.FactType,
  RecordKind.Marker,
  RecordKind.Rule,
] as const;

const USED_KINDS = [
  RecordKind.Concept,
  RecordKind.FactType,
  RecordKind.Marker,
  RecordKind.Parameter,
] as const;

interface RecordKey {
  readonly id: string;
  readonly kind: RecordKind;
}

enum ReferenceVia {
  About = 'about',
  Bold = 'bold',
  Concept = 'concept',
  Definition = 'definition',
  Exempts = 'exempts',
  FactType = 'fact_type',
  Host = 'host',
  In = 'in',
  KindOf = 'kind_of',
  PartOf = 'part_of',
  Pattern = 'pattern',
  Reference = 'reference',
  Requires = 'requires',
  Role = 'role',
  Sets = 'sets',
  Statement = 'statement',
  Tightens = 'tightens',
  Uses = 'uses',
  With = 'with',
}

const SCOPED_VIAS = [
  ReferenceVia.About,
  ReferenceVia.Bold,
  ReferenceVia.Concept,
  ReferenceVia.FactType,
  ReferenceVia.Host,
  ReferenceVia.In,
  ReferenceVia.KindOf,
  ReferenceVia.PartOf,
  ReferenceVia.Pattern,
  ReferenceVia.Reference,
  ReferenceVia.Role,
  ReferenceVia.Sets,
  ReferenceVia.Statement,
] as const;

interface Reference {
  readonly from: RecordKey;
  readonly to: RecordKey;
  readonly via: ReferenceVia;
}

interface PlacedRecord {
  readonly key: RecordKey;
  readonly placed: Placed;
}

interface Contents extends BookValues {
  readonly records: ReadonlyMap<string, PlacedRecord>;
  readonly references: readonly Reference[];
  readonly rules: ReadonlyMap<string, RuleFacts>;
}

const getRecordName = (key: RecordKey): string => `${key.kind}:${key.id}`;

const getRuleName = (rule: string): string =>
  getRecordName({
    id: rule,
    kind: RecordKind.Rule,
  });

const RecordKey = {
  getName: getRecordName,
};

export type { Contents, PlacedRecord, Reference };
export { getRuleName, RecordKey, RecordKind, ReferenceVia, SCOPED_VIAS, USED_KINDS, USING_KINDS };
