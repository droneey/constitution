import type { AST } from 'toml-eslint-parser';
import { parseTOML } from 'toml-eslint-parser';

import { TextLines } from '../../domain/splice/value-objects';

const readKeyName = (key: AST.TOMLBare | AST.TOMLQuoted): string =>
  key.type === 'TOMLBare' ? key.name : key.value;

interface KeyValue {
  readonly keys: readonly string[];
  readonly node: AST.TOMLKeyValue;
  readonly table: AST.TOMLTable | AST.TOMLTopLevelTable;
}

const listTableKeys = (table: AST.TOMLTable | AST.TOMLTopLevelTable): readonly string[] =>
  table.type === 'TOMLTable' ? table.resolvedKey.map(String) : [];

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

// Why: every list the CLI writes holds one item a line, so a change to one item is one line of a diff; an inline
// table holds its lists on its own line, as TOML 1.0 asks.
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

export type { KeyValue };
export {
  ITEM_INDENT,
  listKeyValues,
  listTableKeys,
  listTables,
  placeLines,
  readLineIndent,
  spreadArrays,
};
