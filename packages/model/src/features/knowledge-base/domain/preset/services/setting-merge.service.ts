import { YamlValue } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import type { ItemKey } from '../value-objects';
import {
  checkIsSelected,
  KEYED_ITEM_TAG,
  LeafWrite,
  readItemKey,
  readSettingShape,
  Shape,
  writeCanonical,
  writeLeafName,
} from '../value-objects';
import type { BaseLeafWrite } from './base-laws.service';
import { listBaseWriteClashes } from './base-laws.service';
import type { EntryLeafWrite } from './entry-laws.service';
import { listLeafWriteClashes } from './entry-laws.service';

interface SettingWrite {
  readonly conditions: ReadonlySet<string>;
  readonly file: string;
  readonly key: string;
  readonly rule: string | undefined;
  readonly selector: ItemKey | undefined;
  readonly value: YamlValue;
}

interface Merged {
  readonly findings: readonly Finding[];
  readonly values: readonly YamlValue[];
}

interface Decided {
  readonly findings: readonly Finding[];
  readonly held: readonly SettingWrite[];
}

const getShape = (write: SettingWrite): Shape =>
  write.selector === undefined ? readSettingShape(write.value) : Shape.List;

const writeLeaf = (
  path: readonly string[],
  write: SettingWrite,
  compared: string,
): BaseLeafWrite & EntryLeafWrite => ({
  conditions: write.conditions,
  entry: {
    file: write.file,
    // Stryker disable next-line StringLiteral: a base's clash reads its file and its name, never its rule
    rule: write.rule ?? '',
  },
  file: write.file,
  name: writeLeafName([
    write.key,
    ...path,
  ]),
  value: compared,
});

const decideSettingWrites = (
  path: readonly string[],
  writes: readonly SettingWrite[],
  readKey: (write: SettingWrite) => string,
): Decided => {
  const entries = writes.filter((write) => write.rule !== undefined);
  const leaves = (entries.length > 0 ? entries : writes).map((write) =>
    writeLeaf(path, write, readKey(write)),
  );
  const holder = LeafWrite.findHolder(leaves);

  if (holder !== undefined) {
    return {
      findings: [],
      held: writes.filter((write) => readKey(write) === holder.value),
    };
  }

  return {
    findings: entries.length > 0 ? listLeafWriteClashes(leaves) : listBaseWriteClashes(leaves),
    held: [],
  };
};

const mergeScalars = (path: readonly string[], writes: readonly SettingWrite[]): Merged => {
  const decided = decideSettingWrites(path, writes, (write) => writeCanonical(write.value));

  return {
    findings: decided.findings,
    values: decided.held.slice(0, 1).map((write) => write.value),
  };
};

const listParts = (
  writes: readonly SettingWrite[],
): ReadonlyMap<string, readonly SettingWrite[]> => {
  const parts = new Map<string, SettingWrite[]>();

  for (const write of writes) {
    // Stryker disable next-line ArrayDeclaration: the writes merged as maps all hold maps
    for (const [key, setting] of YamlValue.readAsMap(write.value) ?? []) {
      const selector = readItemKey(key);
      const target = selector?.list ?? key;

      parts.set(target, [
        ...(parts.get(target) ?? []),
        {
          ...write,
          selector,
          value: setting,
        },
      ]);
    }
  }

  return parts;
};

const mergeMaps = (path: readonly string[], writes: readonly SettingWrite[]): Merged => {
  const merged = [
    ...listParts(writes),
  ].map(([target, parts]) => ({
    target,
    ...mergeSettingWrites(
      [
        ...path,
        target,
      ],
      parts,
    ),
  }));

  return {
    findings: merged.flatMap((each) => each.findings),
    values: [
      new Map(
        merged.flatMap((each) =>
          each.values.map(
            (setting) =>
              [
                each.target,
                setting,
              ] as const,
          ),
        ),
      ),
    ],
  };
};

const writeSelected = (selector: ItemKey, setting: YamlValue): YamlValue =>
  new Map([
    [
      selector.field,
      selector.equals,
    ],
    ...(YamlValue.readAsMap(setting) ?? []),
  ]);

const writeItemKey = (selector: ItemKey): string =>
  `${selector.list}[${selector.field}=${selector.equals}]`;

const writeKeyedItem = (selector: ItemKey, member: YamlValue): YamlValue => ({
  tag: KEYED_ITEM_TAG,
  value: new Map([
    [
      'field',
      selector.field,
    ],
    [
      'item',
      member,
    ],
  ]),
});

const checkRepeats = (write: SettingWrite): boolean => {
  const canonicals = YamlValue.listItems(write.value).map(writeCanonical);

  return new Set(canonicals).size < canonicals.length;
};

// Why: a repeat is kept only in a list one write gives alone,
// so beside another writer it clashes whatever the conditions of either;
// a clash a base takes part in is the bases' own.
const listRepeatClashes = (
  path: readonly string[],
  writes: readonly SettingWrite[],
): readonly Finding[] => {
  const leaves = writes.map((write, index) => ({
    ...writeLeaf(path, write, String(index)),
    conditions: new Set<string>(),
  }));

  return writes.every((write) => write.rule !== undefined)
    ? listLeafWriteClashes(leaves)
    : listBaseWriteClashes(leaves);
};

// Why: a list one write gives alone is written as it stands,
// repeats included (biome's `:BLANK_LINE:` groups);
// the items of several writes form a union in the writers' order,
// each item once at its first place, and a repeat among them clashes;
// an item a key `<list>[<field>=<value>]` names, written by the key or as a plain item,
// is one item every writer fills, kept tagged with its key's field so the item can be told by it.
const mergeLists = (path: readonly string[], writes: readonly SettingWrite[]): Merged => {
  const isAlone = writes.length === 1;

  if (!isAlone && writes.some(checkRepeats)) {
    return {
      findings: listRepeatClashes(path, writes),
      values: [],
    };
  }

  const selectors = writes
    .map(({ selector }) => selector)
    .filter((selector): selector is ItemKey => selector !== undefined);
  const slots = new Map<string, SettingWrite[]>();
  const selected = new Map<string, ItemKey | undefined>();

  for (const write of writes) {
    const members =
      write.selector === undefined
        ? YamlValue.listItems(write.value).map((member) => ({
            selector: selectors.find((each) => checkIsSelected(each, member)),
            write: {
              ...write,
              value: member,
            },
          }))
        : [
            {
              selector: write.selector,
              write: {
                ...write,
                selector: undefined,
                value: writeSelected(write.selector, write.value),
              },
            },
          ];

    for (const [index, { selector, write: each }] of members.entries()) {
      const plainKey = isAlone ? String(index) : writeCanonical(each.value);
      const key = selector === undefined ? plainKey : writeItemKey(selector);

      slots.set(key, [
        ...(slots.get(key) ?? []),
        each,
      ]);
      selected.set(key, selector);
    }
  }

  const merged = [
    ...slots,
  ].map(([key, slot]) => {
    const selector = selected.get(key);

    if (selector === undefined) {
      return {
        findings: [],
        values: slot.slice(0, 1).map((write) => write.value),
      };
    }

    const filled = mergeSettingWrites(
      [
        ...path.slice(0, -1),
        key,
      ],
      slot,
    );

    return {
      findings: filled.findings,
      values: filled.values.map((member) => writeKeyedItem(selector, member)),
    };
  });

  return {
    findings: merged.flatMap((each) => each.findings),
    values: [
      merged.flatMap((each) => each.values),
    ],
  };
};

function mergeSettingWrites(path: readonly string[], writes: readonly SettingWrite[]): Merged {
  const shaped = decideSettingWrites(path, writes, getShape);
  const [first] = shaped.held;

  if (first === undefined) {
    return {
      findings: shaped.findings,
      values: [],
    };
  }

  const merge = {
    [Shape.List]: mergeLists,
    [Shape.Map]: mergeMaps,
    [Shape.Scalar]: mergeScalars,
  }[getShape(first)];
  const merged = merge(path, shaped.held);

  return {
    findings: [
      ...shaped.findings,
      ...merged.findings,
    ],
    values: merged.values,
  };
}

export type { SettingWrite };
export { decideSettingWrites, mergeSettingWrites };
