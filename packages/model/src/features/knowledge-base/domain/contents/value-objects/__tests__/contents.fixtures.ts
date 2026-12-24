import type { Placed } from '../../../record/value-objects';
import { requireDefined } from '../../../shared/utils';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId, shelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { Contents, PlacedRecord, Reference, ReferenceVia } from '../contents.value-object';
import { RecordKey, RecordKind } from '../contents.value-object';

interface PlacedOf {
  readonly book?: string;
  readonly home: string;
  readonly ruleConditions?: readonly string[];
  readonly slice?: string;
  readonly with?: readonly string[];
}

interface RecordOf extends PlacedOf {
  readonly id: string;
  readonly kind?: RecordKind;
}

const buildPlaced = (at: PlacedOf): Placed => ({
  book: buildBookId(at.book ?? 'std'),
  home: ChapterId.create(at.home),
  ruleConditions: new Set((at.ruleConditions ?? []).map(ChapterId.create)),
  slice: at.slice,
  with: new Set((at.with ?? []).map(ChapterId.create)),
});

const buildRecords = (...records: readonly RecordOf[]): ReadonlyMap<string, PlacedRecord> =>
  new Map(
    records.map((record) => {
      const key = {
        id: record.id,
        kind: record.kind ?? RecordKind.Rule,
      };

      return [
        RecordKey.getName(key),
        {
          key,
          placed: buildPlaced(record),
        },
      ];
    }),
  );

const readKey = (text: string): RecordKey => {
  const [written, id = ''] = text.split(' ');

  return {
    id,
    kind: requireDefined(
      Object.values(RecordKind).find((kind) => kind === written),
      'the text names no kind of a record',
    ),
  };
};

// Why: a record is written as its kind and its id, such as `rule keep-it`.
const buildReference = (from: string, via: ReferenceVia, to: string): Reference => ({
  from: readKey(from),
  to: readKey(to),
  via,
});

// Why: the empty model of tests/quint/laws.test.qnt,
// so a case ported from there reads as it does there.
const buildContents = (given: Partial<Contents>): Contents => ({
  concepts: {
    genera: new Map(),
    wholes: new Map(),
  },
  homes: {
    homes: new Map(),
    places: new Map(),
  },
  parameters: new Map(),
  records: new Map(),
  references: [],
  rules: new Map(),
  settings: new Map(),
  shelf,
  ...given,
});

export { buildContents, buildPlaced, buildRecords, buildReference };
