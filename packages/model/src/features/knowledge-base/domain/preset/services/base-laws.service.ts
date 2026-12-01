import { listEntryReads, PresetBook } from '../../contents/value-objects';
import type { YamlValue } from '../../document/value-objects';
import { checkHoldsMark, GlobItem } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { RecordId } from '../../record/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { ChapterId } from '../../shelf/value-objects';
import { Shelf } from '../../shelf/value-objects';
import type { PresetBase, PresetEntry, PresetRecords } from '../value-objects';
import {
  LeafWrite,
  listSettingLeaves,
  listSettingNodes,
  PresetTag,
  readRegex,
  readSettingList,
  unwrapSetting,
  writeCanonical,
  writeLeafKey,
  writeLeafName,
} from '../value-objects';

interface EntryWrites {
  readonly items: ReadonlyMap<string, ReadonlyMap<string, ReadonlySet<string>>>;
  readonly leaves: ReadonlyMap<string, ReadonlySet<string>>;
  readonly scalars: ReadonlyMap<string, ReadonlySet<string>>;
}

const addTo = <TKey>(map: Map<TKey, Set<string>>, key: TKey, rule: string): void => {
  map.set(key, (map.get(key) ?? new Set()).add(rule));
};

const listEntryWrites = (entries: readonly PresetEntry[]): EntryWrites => {
  const leaves = new Map<string, Set<string>>();
  const scalars = new Map<string, Set<string>>();
  const items = new Map<string, Map<string, Set<string>>>();

  for (const entry of entries) {
    for (const leaf of listSettingLeaves(entry.files)) {
      const key = writeLeafKey(leaf.path);
      const list = readSettingList(leaf.value);

      addTo(leaves, key, entry.rule);

      if (list === undefined) {
        addTo(scalars, key, entry.rule);
      } else {
        const byItem = items.get(key) ?? new Map<string, Set<string>>();

        for (const member of list) {
          addTo(byItem, writeCanonical(member), entry.rule);
        }

        items.set(key, byItem);
      }
    }
  }

  return {
    items,
    leaves,
    scalars,
  };
};

interface Literal {
  readonly key: string;
  readonly text: string;
}

const readLiteral = (node: YamlValue): Literal | undefined => {
  const raw = unwrapSetting(node);

  if (typeof raw === 'number') {
    return {
      key: `number\u0000${raw}`,
      text: String(raw),
    };
  }

  return typeof raw === 'string' && !checkHoldsMark(raw)
    ? {
        key: `text\u0000${raw}`,
        text: raw,
      }
    : undefined;
};

const listParameterLiterals = (
  book: PresetBook,
  chapter: ChapterId,
): ReadonlyMap<string, ReadonlySet<string>> => {
  const closure = Shelf.closeChapters(book.values.shelf, [
    chapter,
  ]);
  const chapters = new Map(
    book.read.chapters.map((record) => [
      record.id,
      record,
    ]),
  );
  const givenMembers = new Map<string, Set<string>>();

  for (const parameter of book.read.parameters.filter(
    (record) => !RecordId.checkIsQualified(record.id) && closure.has(record.place.chapter),
  )) {
    for (const given of [
      parameter.fallback,
      ...[
        ...closure,
      ].map((each) => chapters.get(each)?.sets.get(parameter.id)?.value),
    ]) {
      for (const member of Array.isArray(given)
        ? given
        : [
            given,
          ]) {
        const literal = readLiteral(member);

        if (literal !== undefined) {
          addTo(givenMembers, literal.key, parameter.id);
        }
      }
    }
  }

  return givenMembers;
};

const listHolders = (writes: EntryWrites, at: string, setting: YamlValue): ReadonlySet<string> => {
  const list = readSettingList(setting);

  if (list === undefined) {
    return writes.leaves.get(at) ?? new Set();
  }

  const written = writes.items.get(at) ?? new Map<string, ReadonlySet<string>>();

  return new Set([
    ...(writes.scalars.get(at) ?? []),
    ...list.flatMap((member) => [
      ...(written.get(writeCanonical(member)) ?? []),
      ...(typeof member === 'string' && GlobItem.checkIsNegated(member)
        ? [
            ...written.values(),
          ].flatMap((rules) => [
            ...rules,
          ])
        : []),
    ]),
  ]);
};

const listBaseFindings = (
  book: PresetBook,
  base: PresetBase,
  question: {
    readonly names: ReadonlySet<string>;
    readonly writes: EntryWrites;
  },
): {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
} => {
  const reads = listEntryReads(base.files);
  const literals = listParameterLiterals(book, base.place.chapter);

  const createBaseFinding = (code: FindingCode, detail: readonly string[]): Finding =>
    createFinding(LawFamily.Presets, code, {
      detail,
      subject: base.file,
    });

  const literalFindings = listSettingLeaves(base.files).flatMap((leaf) =>
    (
      readSettingList(leaf.value) ?? [
        leaf.value,
      ]
    ).flatMap((member) => {
      const literal = readLiteral(member);

      return literal === undefined
        ? []
        : [
            ...(literals.get(literal.key) ?? []),
          ]
            .sort(compareCodePoints)
            .map((parameter) => ({
              finding: createBaseFinding(
                question.names.has(parameter)
                  ? FindingCode.BaseLiteralIsName
                  : FindingCode.BaseLiteralIsParameter,
                [
                  parameter,
                  literal.text,
                  writeLeafName(leaf.path),
                ],
              ),
              isNote: question.names.has(parameter),
            }));
    }),
  );

  return {
    findings: [
      ...[
        ...reads.parameters,
      ]
        .sort(compareCodePoints)
        .map((parameter) =>
          createBaseFinding(FindingCode.BaseReadsRecord, [
            'parameter',
            parameter,
          ]),
        ),
      ...[
        ...reads.concepts,
      ]
        .sort(compareCodePoints)
        .map((concept) =>
          createBaseFinding(FindingCode.BaseReadsRecord, [
            'marker',
            concept,
          ]),
        ),
      ...listSettingNodes(base.files)
        .filter((node) => readRegex(node) !== undefined)
        .map((node) =>
          createBaseFinding(FindingCode.BaseReadsRecord, [
            PresetTag.Regex,
            writeCanonical(node),
          ]),
        ),
      ...listSettingLeaves(base.files).flatMap((leaf) =>
        [
          ...listHolders(question.writes, writeLeafKey(leaf.path), leaf.value),
        ]
          .sort(compareCodePoints)
          .map((rule) =>
            createBaseFinding(FindingCode.BaseLeafHeldByRule, [
              writeLeafName(leaf.path),
              rule,
            ]),
          ),
      ),
      ...literalFindings.filter((each) => !each.isNote).map((each) => each.finding),
      ...(base.hasWhole
        ? [
            createBaseFinding(FindingCode.BaseHoldsWhole, [
              base.tool,
            ]),
          ]
        : []),
    ],
    notes: literalFindings.filter((each) => each.isNote).map((each) => each.finding),
  };
};

interface BaseLeafWrite extends LeafWrite {
  readonly file: string;
  readonly name: string;
}

const listBaseWriteClashes = (writes: readonly BaseLeafWrite[]): readonly Finding[] => {
  const seen = new Set<string>();

  return writes.flatMap((a, index) =>
    writes.slice(index + 1).flatMap((b) => {
      if (!LeafWrite.checkClashes(a, b)) {
        return [];
      }

      const [first, second] =
        // Stryker disable next-line EqualityOperator: two writes of one file give one finding either way round
        compareCodePoints(a.file, b.file) > 0
          ? [
              b.file,
              a.file,
            ]
          : [
              a.file,
              b.file,
            ];
      const key = `${first}\u0000${second}\u0000${a.name}`;

      if (seen.has(key)) {
        return [];
      }

      seen.add(key);

      return [
        createFinding(LawFamily.Presets, FindingCode.BaseClash, {
          detail: [
            second,
            a.name,
          ],
          subject: first,
        }),
      ];
    }),
  );
};

const listBaseClashFindings = (
  book: PresetBook,
  bases: readonly PresetBase[],
): readonly Finding[] => {
  const writes = new Map<string, BaseLeafWrite[]>();

  for (const base of bases) {
    const conditions = PresetBook.getBaseConditionChapters(book, base);

    for (const leaf of listSettingLeaves(base.files).filter(
      (each) => readSettingList(each.value) === undefined,
    )) {
      const key = writeLeafKey(leaf.path);

      writes.set(key, [
        ...(writes.get(key) ?? []),
        {
          conditions,
          file: base.file,
          name: writeLeafName(leaf.path),
          value: writeCanonical(leaf.value),
        },
      ]);
    }
  }

  return [
    ...writes.values(),
  ].flatMap(listBaseWriteClashes);
};

type BasesQuestion = PresetRecords & {
  readonly names: ReadonlySet<string>;
};

const listBasesFindings = (
  book: PresetBook,
  presets: BasesQuestion,
): {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
} => {
  const bases = presets.bases.filter((base) => base.place.slice === undefined);
  const writes = listEntryWrites(presets.entries);
  const baseChecks = bases.map((base) =>
    listBaseFindings(book, base, {
      names: presets.names,
      writes,
    }),
  );

  return {
    findings: [
      ...baseChecks.flatMap((one) => one.findings),
      ...listBaseClashFindings(book, bases),
    ],
    notes: baseChecks.flatMap((one) => one.notes),
  };
};

export type { BaseLeafWrite };
export { listBasesFindings, listBaseWriteClashes };
