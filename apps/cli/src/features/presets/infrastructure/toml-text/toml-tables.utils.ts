import type { AST } from 'toml-eslint-parser';

import { LeafPath } from '../../domain/shared/value-objects';
import type { Replacement } from '../../domain/splice/value-objects';
import { TextLines } from '../../domain/splice/value-objects';
import type { KeyValue, TomlKey, TomlTable } from './toml-lines.utils';
import { listKeyValues, listTableKeys, listTables } from './toml-lines.utils';
import { readTomlTree } from './toml-tree.utils';

const checkIsSame = (keys: readonly TomlKey[], path: readonly TomlKey[]): boolean =>
  keys.length === path.length && keys.every((key, index) => key === path[index]);

// Why: an item is keyed by its index, as the parser keys an item of an array of tables;
// an item no list holds is keyed by NaN, which equals no key, so its edit is refused.
const readKeys = (program: AST.TOMLProgram, path: LeafPath): readonly TomlKey[] => {
  const tree = readTomlTree(program);

  return path.map((segment, at) => {
    if ('key' in segment) {
      return segment.key;
    }

    const list = LeafPath.findValue(tree, path.slice(0, at));

    return Array.isArray(list)
      ? list.indexOf(LeafPath.findValue(tree, path.slice(0, at + 1)))
      : Number.NaN;
  });
};

const findKeyValue = (program: AST.TOMLProgram, keys: readonly TomlKey[]): KeyValue | undefined =>
  listKeyValues(program).find((each) => checkIsSame(each.keys, keys));

const findTable = (program: AST.TOMLProgram, keys: readonly TomlKey[]): TomlTable | undefined =>
  listTables(program).find((table) => checkIsSame(listTableKeys(table), keys));

const findArray = (
  program: AST.TOMLProgram,
  keys: readonly TomlKey[],
): AST.TOMLArray | undefined => {
  const found = findKeyValue(program, keys)?.node.value;

  return found?.type === 'TOMLArray' ? found : undefined;
};

const listItems = (program: AST.TOMLProgram, keys: readonly TomlKey[]): readonly TomlTable[] =>
  listTables(program).filter((table) => {
    const tableKeys = listTableKeys(table);

    return typeof tableKeys.at(-1) === 'number' && checkIsSame(tableKeys.slice(0, -1), keys);
  });

const checkIsUnder = (table: TomlTable, parent: TomlTable): boolean => {
  const parentKeys = listTableKeys(parent);

  return checkIsSame(listTableKeys(table).slice(0, parentKeys.length), parentKeys);
};

// Why: the comment lines right above a header are its item's.
const findLeadStart = (text: string, offset: number): number => {
  const start = TextLines.findLineStart(text, offset);
  const previous = TextLines.findLineStart(text, start - 1);

  return text.slice(previous, start).trimStart().startsWith('#')
    ? findLeadStart(text, previous)
    : start;
};

// Why: an item is added after a blank line,
// so it goes with that line and gives back the text it was added to.
const removeTables = (
  {
    program,
    text,
  }: {
    program: AST.TOMLProgram;
    text: string;
  },
  items: readonly TomlTable[],
): readonly Replacement[] | undefined =>
  items.length === 0
    ? undefined
    : items.map((table) => {
        const lead = findLeadStart(text, table.range[0]);
        const before = TextLines.findLineStart(text, lead - 1);
        const end = Math.max(
          ...listTables(program)
            .filter((under) => checkIsUnder(under, table))
            .map((under) => under.range[1]),
        );

        return {
          end: TextLines.findLineEnd(text, end),
          start: text.slice(before, lead).trim() === '' ? before : lead,
          text: '',
        };
      });

export {
  checkIsUnder,
  findArray,
  findKeyValue,
  findLeadStart,
  findTable,
  listItems,
  readKeys,
  removeTables,
};
