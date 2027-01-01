import { checkHoldsMark, GlobItem, YamlValue } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { FindingCode } from '../../finding/value-objects';
import { findValuesInForce, Value, ValueKind } from '../../parameter/value-objects';
import { compareCodePoints } from '../../shared/utils';
import { ChapterId } from '../../shelf/value-objects';
import { listParameterReads } from '../../statement/value-objects';
import type { PresetEntry } from '../value-objects';
import {
  LeafWrite,
  listSettingLeaves,
  listSettingLiterals,
  listSettingShapes,
  readSettingList,
  readSettingMap,
  unwrapFormat,
  WILDCARD,
  writeCanonical,
  writeLeafKey,
  writeLeafName,
} from '../value-objects';
import { createEntryFinding, createEntryJoin } from './place-laws.service';
import { listEntryReads, PresetBook } from './preset-book.service';

interface ReadQuestion {
  readonly checkNames: (named: { readonly concept: string; readonly rule: string }) => boolean;
  readonly entries: readonly PresetEntry[];
}

const listReadFindings = (book: PresetBook, question: ReadQuestion): readonly Finding[] =>
  question.entries.flatMap((entry) => {
    const rule = book.rules.get(entry.rule);

    if (rule === undefined) {
      return [];
    }

    const reads = listEntryReads(entry.files);
    const own = listParameterReads(rule.statement);

    return [
      ...[
        ...reads.parameters.difference(own),
      ]
        .sort(compareCodePoints)
        .map((parameter) =>
          createEntryFinding(FindingCode.PresetReadsForeignParameter, entry.rule, [
            parameter,
            entry.file,
          ]),
        ),
      ...[
        ...reads.concepts,
      ]
        .filter(
          (concept) =>
            !question.checkNames({
              rule: rule.id,
              concept,
            }),
        )
        .sort(compareCodePoints)
        .map((concept) =>
          createEntryFinding(FindingCode.PresetReadsForeignMarker, entry.rule, [
            concept,
            entry.file,
          ]),
        ),
    ];
  });

interface EntryLeafWrite extends LeafWrite {
  readonly entry: Pick<PresetEntry, 'file' | 'rule'>;
  readonly name: string;
}

const listLeafWriteClashes = (writes: readonly EntryLeafWrite[]): readonly Finding[] =>
  LeafWrite.listClashes(writes, {
    compare: (a, b) =>
      compareCodePoints(a.entry.rule, b.entry.rule) ||
      compareCodePoints(a.entry.file, b.entry.file),
    writeKey: ([first, second]) =>
      `${first.entry.rule}\u0000${second.entry.rule}\u0000${first.name}`,
  }).map(([first, second]) =>
    createEntryFinding(FindingCode.LeafClash, first.entry.rule, [
      second.entry.rule,
      first.name,
      first.entry.file,
    ]),
  );

const listLeafClashFindings = (
  book: PresetBook,
  entries: readonly PresetEntry[],
): readonly Finding[] => {
  const writes = new Map<string, EntryLeafWrite[]>();

  for (const entry of entries) {
    const conditions = new Set(ChapterId.readAll(PresetBook.getConditionChapters(book, entry)));

    // Why: two shapes at one place clash as two values do, as the unit's merge decides them.
    for (const [file, setting] of entry.files) {
      for (const place of listSettingShapes(unwrapFormat(setting), [
        file,
      ])) {
        const key = `${writeLeafKey(place.path)}\u0001`;

        writes.set(key, [
          ...(writes.get(key) ?? []),
          {
            conditions,
            entry,
            name: writeLeafName(place.path),
            value: place.shape,
          },
        ]);
      }
    }

    for (const leaf of listSettingLeaves(entry.files)) {
      // Why: a regex is a tagged value, which neither reads as a list nor as a map.
      const isCollection =
        readSettingList(leaf.value) !== undefined || readSettingMap(leaf.value) !== undefined;

      if (!isCollection) {
        const key = writeLeafKey(leaf.path);

        writes.set(key, [
          ...(writes.get(key) ?? []),
          {
            conditions,
            entry,
            name: writeLeafName(leaf.path),
            value: writeCanonical(leaf.value),
          },
        ]);
      }
    }
  }

  return [
    ...writes.entries(),
  ]
    .sort(([a], [b]) => compareCodePoints(a, b))
    .flatMap(([, items]) => listLeafWriteClashes(items));
};

// Why: a YAML list may write a number where a parameter's list holds its word,
// so a number counts as its decimal word; a map, a list or a boolean item writes none.
const writeMember = (member: YamlValue): string | undefined => {
  if (typeof member === 'number') {
    return String(member);
  }

  return YamlValue.readAsText(member);
};

const checkIsSameWords = (written: readonly YamlValue[], held: readonly string[]): boolean => {
  const words = written.map(writeMember);
  const sortedHeld = held.toSorted(compareCodePoints);

  return (
    // Stryker disable next-line ConditionalExpression,MethodExpression: a member that writes no word sorts last as undefined, which no held word equals, so the check only narrows the type
    words.every((word): word is string => word !== undefined) &&
    words.length === sortedHeld.length &&
    words.sort(compareCodePoints).every((word, index) => word === sortedHeld[index])
  );
};

const checkWritesValue = (literal: YamlValue, held: Value): boolean => {
  switch (held.kind) {
    case ValueKind.List:
      return (
        Array.isArray(literal) && held.items.length > 0 && checkIsSameWords(literal, held.items)
      );
    case ValueKind.Number:
      return typeof literal === 'number'
        ? literal === held.number
        : typeof literal === 'string' && literal.trim() === String(held.number);
    case ValueKind.Text:
      return (
        held.text.trim() !== '' &&
        typeof literal === 'string' &&
        (literal === held.text || literal.split('/').includes(held.text))
      );
  }
};

interface LiteralQuestion {
  readonly entries: readonly PresetEntry[];
  readonly named: ReadonlyMap<string, ReadonlySet<string>>;
}

const listLiteralFindings = (book: PresetBook, question: LiteralQuestion): readonly Finding[] =>
  question.entries.flatMap((entry) => {
    const rule = book.rules.get(entry.rule);

    if (rule === undefined) {
      return [];
    }

    const literals = [
      ...entry.files.values(),
    ].map(listSettingLiterals);
    const values = literals.flatMap((each) => each.values);
    const keys = literals.flatMap((each) => each.keys);
    const chapters = new Set(ChapterId.readAll(PresetBook.getConditionChapters(book, entry)));
    const parameterFindings = [
      ...listParameterReads(rule.statement),
    ]
      .sort(compareCodePoints)
      .flatMap((parameterId) => {
        const parameter = book.values.parameters.get(parameterId);

        return parameter === undefined
          ? []
          : findValuesInForce(book.values.shelf, {
              concepts: book.values.homes,
              conditions: chapters,
              declared: chapters,
              parameter,
              path: undefined,
              // Stryker disable next-line ArrayDeclaration: a setter that is no record has no chapter, so the value in force drops it
              setters: book.values.settings.get(parameterId) ?? [],
            })
              .filter((held) => values.some((literal) => checkWritesValue(literal, held)))
              .map((held) =>
                createEntryFinding(FindingCode.EntryLiteralIsParameter, entry.rule, [
                  parameterId,
                  Value.write(held),
                  entry.file,
                ]),
              );
      });
    const join = createEntryJoin(book, entry);
    const placeFindings = [
      // Stryker disable next-line ArrayDeclaration: a concept no book declares has no member, so it finds no literal
      ...(question.named.get(rule.id) ?? []),
    ]
      .sort(compareCodePoints)
      .flatMap((concept) => {
        const globs = new Set(
          join.listMembers(concept).flatMap((marker) =>
            // Why: a literal is matched without its negation and only when it holds no mark,
            // so a negated glob or one that starts with a mark never matches one.
            join.listGlobs(marker).flatMap((glob) => [
              glob,
              GlobItem.writeWhole(glob),
            ]),
          ),
        );

        return [
          ...values,
          ...keys,
        ]
          .filter(
            (literal): literal is string =>
              typeof literal === 'string' &&
              WILDCARD.test(literal) &&
              !checkHoldsMark(literal) &&
              globs.has(GlobItem.removeNegation(literal)),
          )
          .map((literal) =>
            createEntryFinding(FindingCode.EntryLiteralIsPlace, entry.rule, [
              concept,
              literal,
              entry.file,
            ]),
          );
      });

    return [
      ...parameterFindings,
      ...placeFindings,
    ];
  });

export type { EntryLeafWrite };
export { listLeafClashFindings, listLeafWriteClashes, listLiteralFindings, listReadFindings };
