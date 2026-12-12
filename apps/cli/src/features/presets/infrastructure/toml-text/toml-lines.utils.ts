import type { AST } from 'toml-eslint-parser';
import { parseTOML } from 'toml-eslint-parser';

import type { Replacement } from '../../domain/splice/value-objects';
import { TextLines } from '../../domain/splice/value-objects';

const readKeyName = (key: AST.TOMLBare | AST.TOMLQuoted): string =>
  key.type === 'TOMLBare' ? key.name : key.value;

// Why: an item of an array of tables is keyed by its index, a number,
// so it never meets a table's key of the same digits.
type TomlKey = number | string;

interface KeyValue {
  readonly keys: readonly TomlKey[];
  readonly node: AST.TOMLKeyValue;
  readonly table: AST.TOMLTable | AST.TOMLTopLevelTable;
}

const listTableKeys = (table: AST.TOMLTable | AST.TOMLTopLevelTable): readonly TomlKey[] =>
  table.type === 'TOMLTable' ? table.resolvedKey : [];

const listTables = (program: AST.TOMLProgram): readonly (AST.TOMLTable | AST.TOMLTopLevelTable)[] =>
  program.body.flatMap((top) => [
    top,
    ...top.body.filter((node): node is AST.TOMLTable => node.type === 'TOMLTable'),
  ]);

const listKeyValues = (program: AST.TOMLProgram): readonly KeyValue[] =>
  listTables(program).flatMap((table) =>
    table.body.flatMap((node) =>
      node.type === 'TOMLKeyValue'
        ? [
            {
              keys: [
                ...listTableKeys(table),
                ...node.key.keys.map(readKeyName),
              ],
              node,
              table,
            },
          ]
        : [],
    ),
  );

const ITEM_INDENT = '  ';

const readIndent = (text: string, node: AST.TOMLKeyValue | undefined): string =>
  node === undefined ? '' : text.slice(TextLines.findLineStart(text, node.range[0]), node.range[0]);

const insertAt = (
  text: string,
  at: {
    offset: number;
    lines: string;
  },
): readonly Replacement[] => {
  const isLastLineOpen = at.offset === text.length && text !== '' && !text.endsWith('\n');

  return [
    {
      end: at.offset,
      start: at.offset,
      text: `${isLastLineOpen ? TextLines.readLineEnd(text) : ''}${at.lines}`,
    },
  ];
};

const checkIsAloneOnLine = (text: string, start: number): boolean =>
  text.slice(TextLines.findLineStart(text, start), start).trim() === '';

const readLeading = (text: string, start: number): string =>
  text.slice(TextLines.findLineStart(text, start), start);

const readLineIndent = (text: string, offset: number): string => {
  const line = text.slice(TextLines.findLineStart(text, offset), offset);

  return line.slice(0, line.length - line.trimStart().length);
};

const placeLines = (written: string, { indent, lineEnd }: LinePlace): string =>
  written.replaceAll('\n', `${lineEnd}${indent}`);

interface LinePlace {
  readonly indent: string;
  readonly lineEnd: string;
}

const spreadArray = (text: string, array: AST.TOMLArray, indent: string): string => {
  const items = array.elements.map((element) =>
    element.type === 'TOMLArray'
      ? spreadArray(text, element, `${indent}${ITEM_INDENT}`)
      : text.slice(element.range[0], element.range[1]),
  );

  return items.length === 0
    ? '[]'
    : `[\n${items.map((written) => `${indent}${ITEM_INDENT}${written},\n`).join('')}${indent}]`;
};

// Why: every list the CLI writes holds one item a line,
// so a change to one item is one line of a diff; an inline table holds its lists on its own line,
// as TOML 1.0 asks.
const spreadArrays = (text: string): string => {
  const arrays = listKeyValues(parseTOML(text)).flatMap(({ node }) =>
    node.value.type === 'TOMLArray'
      ? [
          node.value,
        ]
      : [],
  );

  return arrays.reduceRight(
    (spread, array) =>
      `${spread.slice(0, array.range[0])}${spreadArray(text, array, readLineIndent(text, array.range[0]))}${spread.slice(array.range[1])}`,
    text,
  );
};

export type { KeyValue, TomlKey };
export {
  checkIsAloneOnLine,
  ITEM_INDENT,
  insertAt,
  listKeyValues,
  listTableKeys,
  listTables,
  placeLines,
  readIndent,
  readLeading,
  readLineIndent,
  spreadArrays,
};
