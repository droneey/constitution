import type { Contents } from '../../src/features/knowledge-base/domain/contents/value-objects';
import {
  RecordKey,
  RecordKind,
  ReferenceVia,
} from '../../src/features/knowledge-base/domain/contents/value-objects';
import type { Declaration } from '../../src/features/knowledge-base/domain/declaration/value-objects';
import type { Finding } from '../../src/features/knowledge-base/domain/finding/value-objects';
import type { Setter } from '../../src/features/knowledge-base/domain/parameter/value-objects';
import type { RuleFacts } from '../../src/features/knowledge-base/domain/rule/value-objects';
import { Level } from '../../src/features/knowledge-base/domain/rule/value-objects';
import type { ChapterId } from '../../src/features/knowledge-base/domain/shelf/value-objects';
import {
  drawTraces,
  readFields,
  readMembers,
  readText,
  readTextMap,
  readTexts,
  readWhole,
} from './itf.fixtures';
import {
  readChapterIds,
  readConcepts,
  readDeclaration,
  readParameter,
  readPlaced,
  readPlaceName,
  readSetter,
  readShelf,
} from './quint-model.fixtures';

type PlacedRecord = NonNullable<ReturnType<Contents['records']['get']>>;

interface LawsDrawn {
  readonly contents: Contents;
  readonly declaration: Declaration;
  readonly findings: readonly string[];
  readonly readers: readonly ReadonlySet<ChapterId>[];
}

const readPairs = (
  raw: unknown,
  where: string,
): [
  unknown,
  unknown,
][] => {
  if (!(raw instanceof Map)) {
    throw new Error(`${where}: not a map`);
  }

  return [
    ...raw,
  ];
};

const readRecordKey = (raw: unknown, where: string): RecordKey => {
  const fields = readFields(raw, where);
  const kind = readText(fields.kind, where);
  const found = Object.values(RecordKind).find((known) => known === kind);

  if (found === undefined) {
    throw new Error(`${where}: no record kind ${kind}`);
  }

  return {
    id: readText(fields.id, where),
    kind: found,
  };
};

const readVia = (raw: unknown, where: string): ReferenceVia => {
  const via = readText(raw, where);
  const found = Object.values(ReferenceVia).find((known) => known === via);

  if (found === undefined) {
    throw new Error(`${where}: no reference field ${via}`);
  }

  return found;
};

const readLevel = (raw: unknown, where: string): Level =>
  readText(readFields(raw, where).tag, where) === 'Must' ? Level.Must : Level.Should;

const readOption = <T>(
  raw: unknown,
  where: string,
  read: (raw: unknown, at: string) => T,
): T | undefined => {
  const variant = readFields(raw, where);

  return readText(variant.tag, where) === 'Some' ? read(variant.value, where) : undefined;
};

const readRule = (raw: unknown, where: string): RuleFacts => {
  const fields = readFields(raw, where);

  return {
    about: readText(fields.about, where),
    factType: readText(fields.factType, where),
    level: readLevel(fields.level, where),
    parameters: readTexts(fields.params, where),
    role: readOption(fields.role, where, readText),
    rolePosition: readOption(fields.rolePos, where, readWhole),
    tightens: readTexts(fields.tightens, where),
  };
};

const readContents = (raw: unknown): Contents => {
  const fields = readFields(raw, 'model');

  return {
    concepts: {
      genera: readTextMap(fields.genus, 'genus', readTexts),
      wholes: readTextMap(fields.partOf, 'partOf', readTexts),
    },
    parameters: readTextMap(fields.parameters, 'parameters', readParameter),
    homes: readConcepts(fields.concepts),
    records: new Map(
      readPairs(fields.records, 'records').map(
        ([key, placed]): [
          string,
          PlacedRecord,
        ] => {
          const recordKey = readRecordKey(key, 'records');

          return [
            RecordKey.getName(recordKey),
            {
              key: recordKey,
              placed: readPlaced(placed, recordKey.id),
            },
          ];
        },
      ),
    ),
    references: readMembers(fields.refs, 'refs').map((member) => {
      const reference = readFields(member, 'refs');

      return {
        from: readRecordKey(reference.from, 'refs'),
        to: readRecordKey(reference.to, 'refs'),
        via: readVia(reference.via, 'refs'),
      };
    }),
    rules: readTextMap(fields.rules, 'rules', readRule),
    settings: readTextMap(fields.sets, 'sets', (entry, at): readonly Setter[] =>
      readMembers(entry, at).map(readSetter),
    ),
    shelf: readShelf(fields.shelf),
  };
};

const getFindingKey = (
  finding: Pick<Finding, 'detail' | 'subject'> & {
    readonly code: string;
    readonly family: string;
  },
): string =>
  [
    finding.family,
    finding.code,
    finding.subject,
    finding.detail.join(','),
  ].join('|');

const readFindingKey = (raw: unknown): string => {
  const fields = readFields(raw, 'finding');
  const detail = fields.detail;

  if (!Array.isArray(detail)) {
    throw new Error('finding: its detail is no list');
  }

  const place = readOption(fields.place, 'finding', readPlaceName);

  return getFindingKey({
    code: readText(fields.code, 'finding'),
    detail: [
      ...detail.map((word) => readText(word, 'finding')),
      ...(place === undefined
        ? []
        : [
            place,
          ]),
    ],
    family: readText(fields.law, 'finding'),
    subject: readText(fields.subject, 'finding'),
  });
};

const readLawsDrawn = (raw: unknown): LawsDrawn => {
  const state = readFields(raw, 'state');

  return {
    contents: readContents(state.model),
    declaration: readDeclaration(state.declaration),
    findings: [
      ...new Set(readMembers(state.findings, 'findings').map(readFindingKey)),
    ].sort(),
    readers: readMembers(state.readers, 'readers').map((member) =>
      readChapterIds(member, 'readers'),
    ),
  };
};

const drawLawStates = (seed: string): readonly LawsDrawn[] =>
  drawTraces('quint/mbt_laws.qnt', seed).map(readLawsDrawn);

// Why: a law that gives a finding twice is a defect the spec's set of findings would hide.
const sortFindings = (findings: readonly Finding[]): readonly string[] =>
  findings.map(getFindingKey).sort();

export type { LawsDrawn };
export { drawLawStates, sortFindings };
