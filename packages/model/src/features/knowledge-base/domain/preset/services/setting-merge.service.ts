import { YamlValue } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import type { ItemKey } from '../value-objects';
import {
  checkIsSelected,
  KEYED_ITEM_TAG,
  LeafWrite,
  readItemKey,
  readShape,
  Shape,
  writeCanonical,
  writeLeafName,
} from '../value-objects';
import { listBaseWriteClashes } from './base-laws.service';
import { listLeafWriteClashes } from './entry-laws.service';

/**
 * What a base or an entry writes at a place of a file, its value filled for the unit: the conditions of its record,
 * the record's file and the file key it writes, its rule, none for a base, and, for an item `<list>[<field>=<value>]`,
 * the key that selects it.
 */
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
  write.selector === undefined ? readShape(write.value) : Shape.List;

const writeNodeKey = (node: YamlValue): string => {
  const tagged = YamlValue.asTagged(node);

  return tagged === undefined
    ? writeCanonical(node)
    : `!${tagged.tag} ${writeCanonical(tagged.value)}`;
};

/**
 * Keeps the writes that hold a place: all where they agree, else those that agree with the one whose conditions
 * strictly include those of every write that differs from it, an entry over a base by layering; none where no write
 * holds, with the clash of entries (`leaf-clash`) or of bases (`base-clash`).
 */
const decideWrites = (
  path: readonly string[],
  writes: readonly SettingWrite[],
  keyOf: (write: SettingWrite) => string,
): Decided => {
  const entries = writes.filter((write) => write.rule !== undefined);
  const leaves = (entries.length > 0 ? entries : writes).map((write) => ({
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
    value: keyOf(write),
  }));
  const holder = LeafWrite.findHolder(leaves);

  if (holder !== undefined) {
    return {
      findings: [],
      held: writes.filter((write) => keyOf(write) === holder.value),
    };
  }

  return {
    findings: entries.length > 0 ? listLeafWriteClashes(leaves) : listBaseWriteClashes(leaves),
    held: [],
  };
};

const mergeScalars = (path: readonly string[], writes: readonly SettingWrite[]): Merged => {
  const decided = decideWrites(path, writes, (write) => writeNodeKey(write.value));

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
    for (const [key, setting] of YamlValue.asMap(write.value) ?? []) {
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
    ...mergeWrites(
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
    ...(YamlValue.asMap(setting) ?? []),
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

// Why: a list's items form a union in the writers' order, each item once at its first place, and an item a key
// `<list>[<field>=<value>]` names, written by the key or as a plain item, is one item every writer fills (MODEL 340),
// kept tagged with its key's field so the item can be told by it.
const mergeLists = (path: readonly string[], writes: readonly SettingWrite[]): Merged => {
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

    for (const { selector, write: each } of members) {
      const key = selector === undefined ? writeNodeKey(each.value) : writeItemKey(selector);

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

    const filled = mergeWrites(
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

/**
 * Merges what several bases and entries write at one place of a file: maps by key, each key where its first writer
 * put it; lists as a union; a scalar, or two shapes, by the write that holds it. A place no write holds is left out,
 * with its clash.
 */
function mergeWrites(path: readonly string[], writes: readonly SettingWrite[]): Merged {
  const shaped = decideWrites(path, writes, getShape);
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
export { decideWrites, mergeWrites };
