import type { YamlValue } from '@droneey/constitution-model';
import { stringify } from 'smol-toml';
import type { AST } from 'toml-eslint-parser';
import { getStaticTOMLValue, ParseError, parseTOML } from 'toml-eslint-parser';

import type { TomlText } from '../../application/contracts';
import type { Edit, LeafPath } from '../../domain/shared/value-objects';
import { EditKind, Tree } from '../../domain/shared/value-objects';
import type {
  EditQuestion,
  EditSpliced,
  Parsed,
  Rendered,
  Replacement,
} from '../../domain/splice/value-objects';
import { FileText, TextLines } from '../../domain/splice/value-objects';
import type { KeyValue } from './toml-lines.utils';
import {
  ITEM_INDENT,
  listKeyValues,
  listTableKeys,
  listTables,
  placeLines,
  readLineIndent,
  spreadArrays,
} from './toml-lines.utils';

const BARE_KEY = /^[\w-]+$/;

const INLINE_KEY = 'v';

const INLINE_START = 'v = ';

const readPrograms = (text: string): readonly AST.TOMLProgram[] => {
  try {
    return [
      parseTOML(text),
    ];
  } catch (error) {
    if (error instanceof ParseError) {
      return [];
    }

    throw error;
  }
};

const writeTexts = (plain: unknown): readonly string[] => {
  try {
    return [
      stringify(plain),
    ];
  } catch (error) {
    // Why: smol-toml refuses a value TOML cannot hold, a tree that is no map or a none in a list among them, by a
    // TypeError from its writer.
    if (error instanceof TypeError) {
      return [];
    }

    throw error;
  }
};

const parseText = (text: string): AST.TOMLProgram | undefined => {
  const [program] = readPrograms(text);

  return program;
};

const parse = (text: string): Parsed => {
  const program = parseText(text);

  return program === undefined
    ? FileText.unparsed
    : FileText.createParsed(Tree.convertFromPlain(getStaticTOMLValue(program)));
};

const stringifyPlain = (plain: unknown): string | undefined => {
  const [text] = writeTexts(plain);

  return text;
};

const render = (tree: YamlValue): Rendered => {
  const written = stringifyPlain(Tree.convertToPlain(tree));
  const text = written === undefined ? undefined : spreadArrays(written);

  if (text === undefined) {
    return FileText.unrendered;
  }

  // Why: smol-toml ends every text it writes with an end of line, which spreading the lists keeps.
  return FileText.createRendered(text);
};

const writeInline = (setting: YamlValue): string | undefined => {
  const written = stringifyPlain({
    [INLINE_KEY]: Tree.convertToPlain(setting),
  });

  return written?.startsWith(INLINE_START) === true
    ? spreadArrays(written).slice(INLINE_START.length).trimEnd()
    : undefined;
};

const writeKey = (key: string): string => (BARE_KEY.test(key) ? key : JSON.stringify(key));

const checkIsSame = (keys: readonly string[], path: readonly string[]): boolean =>
  keys.length === path.length && keys.every((key, index) => key === path[index]);

// Why: only a map's keys reach a TOML leaf the CLI edits; a keyed item or a list item on the way is in an array of
// tables or an inline array, which is refused rather than written again.
const readKeys = (path: LeafPath): readonly string[] | undefined => {
  const keys = path.flatMap((segment) =>
    'k' in segment
      ? [
          segment.k,
        ]
      : [],
  );

  return keys.length === path.length ? keys : undefined;
};

const findKeyValue = (program: AST.TOMLProgram, keys: readonly string[]): KeyValue | undefined =>
  listKeyValues(program).find((each) => checkIsSame(each.keys, keys));

const findTable = (
  program: AST.TOMLProgram,
  keys: readonly string[],
): AST.TOMLTable | AST.TOMLTopLevelTable | undefined =>
  listTables(program).find(
    (table) =>
      (table.type === 'TOMLTopLevelTable' || table.kind === 'standard') &&
      checkIsSame(listTableKeys(table), keys),
  );

interface Splicing {
  readonly program: AST.TOMLProgram;
  readonly text: string;
}

type Replacements = readonly Replacement[] | undefined;

const replaceValue = ({ text }: Splicing, found: KeyValue, setting: YamlValue): Replacements => {
  const written = setting instanceof Map ? undefined : writeInline(setting);

  return written === undefined || found.node.value.type === 'TOMLInlineTable'
    ? undefined
    : [
        {
          end: found.node.value.range[1],
          start: found.node.value.range[0],
          text: placeLines(written, {
            indent: readLineIndent(text, found.node.range[0]),
            lineEnd: TextLines.readLineEnd(text),
          }),
        },
      ];
};

const readIndent = (text: string, node: AST.TOMLKeyValue | undefined): string =>
  node === undefined ? '' : text.slice(TextLines.findLineStart(text, node.range[0]), node.range[0]);

const insertAt = (
  text: string,
  at: {
    offset: number;
    lines: string;
  },
): Replacements => [
  {
    end: at.offset,
    start: at.offset,
    text: `${at.offset === text.length && text !== '' && !text.endsWith('\n') ? TextLines.readLineEnd(text) : ''}${at.lines}`,
  },
];

const insertKey = (
  { text }: Splicing,
  table: AST.TOMLTable | AST.TOMLTopLevelTable,
  entry: readonly [
    string,
    YamlValue,
  ],
): Replacements => {
  const [key, setting] = entry;
  const keys = table.body.flatMap((node) =>
    node.type === 'TOMLKeyValue'
      ? [
          node,
        ]
      : [],
  );
  const last = keys.at(-1);
  const written = writeInline(setting);
  let offset = 0;

  if (last !== undefined) {
    offset = TextLines.findLineEnd(text, last.range[1]);
  } else if (table.type === 'TOMLTable') {
    offset = TextLines.findLineEnd(text, table.key.range[1]);
  }

  return written === undefined
    ? undefined
    : insertAt(text, {
        lines: `${readIndent(text, keys[0])}${writeKey(key)} = ${placeLines(written, {
          indent: readIndent(text, keys[0]),
          lineEnd: TextLines.readLineEnd(text),
        })}${TextLines.readLineEnd(text)}`,
        offset,
      });
};

const writeTable = (keys: readonly string[], table: YamlValue): string | undefined =>
  stringifyPlain(
    keys.reduceRight<unknown>(
      (inner, key) => ({
        [key]: inner,
      }),
      Tree.convertToPlain(table),
    ),
  );

// Why: a table no header names yet, the parent only of sub-tables or of an array of tables, gets its own header at
// the end, which TOML allows after its sub-tables (`[tool.pytest]` after `[tool.pytest.ini_options]`).
const appendTable = (
  { text }: Splicing,
  keys: readonly string[],
  table: YamlValue,
): Replacements => {
  const lineEnd = TextLines.readLineEnd(text);
  const written = writeTable(keys, table);

  return written === undefined
    ? undefined
    : insertAt(text, {
        lines: `${lineEnd}${written.trimEnd().replaceAll('\n', lineEnd)}${lineEnd}`,
        offset: text.length,
      });
};

const setKey = (splicing: Splicing, keys: readonly string[], setting: YamlValue): Replacements => {
  const found = findKeyValue(splicing.program, keys);
  const parent = keys.slice(0, -1);
  // Stryker disable next-line StringLiteral: an empty path is refused before it gets here, so the path ends in a key
  const key = keys.at(-1) ?? '';
  const table = findTable(splicing.program, parent);

  if (found !== undefined) {
    return replaceValue(splicing, found, setting);
  }

  if (setting instanceof Map) {
    return appendTable(splicing, keys, setting);
  }

  return table === undefined
    ? appendTable(
        splicing,
        parent,
        new Map([
          [
            key,
            setting,
          ],
        ]),
      )
    : insertKey(splicing, table, [
        key,
        setting,
      ]);
};

const removeKey = ({ program, text }: Splicing, keys: readonly string[]): Replacements => {
  const found = findKeyValue(program, keys);

  return found === undefined
    ? undefined
    : [
        {
          end: TextLines.findLineEnd(text, found.node.range[1]),
          start: TextLines.findLineStart(text, found.node.range[0]),
          text: '',
        },
      ];
};

const findArray = (
  program: AST.TOMLProgram,
  keys: readonly string[],
): AST.TOMLArray | undefined => {
  const found = findKeyValue(program, keys)?.node.value;

  return found?.type === 'TOMLArray' ? found : undefined;
};

const checkIsAloneOnLine = (text: string, start: number): boolean =>
  text.slice(TextLines.findLineStart(text, start), start).trim() === '';

const readLeading = (text: string, start: number): string =>
  text.slice(TextLines.findLineStart(text, start), start);

const insertItem = (
  { text }: Splicing,
  array: AST.TOMLArray,
  added: {
    index: number;
    value: YamlValue;
  },
): Replacements => {
  const lineEnd = TextLines.readLineEnd(text);
  const indent = readLineIndent(text, array.range[0]);
  const inline = writeInline(added.value);
  const written =
    inline === undefined
      ? undefined
      : placeLines(inline, {
          indent: `${indent}${ITEM_INDENT}`,
          lineEnd,
        });
  const next = array.elements[added.index];
  const last = array.elements.at(-1);

  if (written === undefined) {
    return;
  }

  if (next !== undefined) {
    const gap = checkIsAloneOnLine(text, next.range[0])
      ? `${lineEnd}${readLeading(text, next.range[0])}`
      : ' ';

    return [
      {
        end: next.range[0],
        start: next.range[0],
        text: `${written},${gap}`,
      },
    ];
  }

  if (last === undefined) {
    return [
      {
        end: array.range[1] - 1,
        start: array.range[0] + 1,
        text: `${lineEnd}${indent}${ITEM_INDENT}${written},${lineEnd}${indent}`,
      },
    ];
  }

  return checkIsAloneOnLine(text, last.range[0])
    ? [
        {
          end: last.range[1],
          start: last.range[1],
          text: `,${lineEnd}${readLeading(text, last.range[0])}${written}`,
        },
      ]
    : [
        {
          end: last.range[1],
          start: last.range[1],
          text: `, ${written}`,
        },
      ];
};

const removeItem = ({ text }: Splicing, array: AST.TOMLArray, index: number): Replacements => {
  const listed = array.elements[index];

  if (listed === undefined) {
    return;
  }

  const after = text.slice(listed.range[1]);
  const comma = /^\s*,/.exec(after)?.[0].length ?? 0;
  const blanks = /^[ \t]+/.exec(text.slice(listed.range[1] + comma))?.[0].length ?? 0;
  const end = listed.range[1] + comma + blanks;
  const lineEnd = TextLines.findLineEnd(text, end);
  const isOwnLine =
    checkIsAloneOnLine(text, listed.range[0]) && text.slice(end, lineEnd).trim() === '';
  const previous = array.elements[index - 1];

  if (isOwnLine) {
    return [
      {
        end: lineEnd,
        start: TextLines.findLineStart(text, listed.range[0]),
        text: '',
      },
    ];
  }

  return comma === 0 && previous !== undefined
    ? [
        {
          end: listed.range[1],
          start: previous.range[1],
          text: '',
        },
      ]
    : [
        {
          end,
          start: listed.range[0],
          text: '',
        },
      ];
};

const spliceIn = (splicing: Splicing, edit: Edit): Replacements => {
  switch (edit.kind) {
    case EditKind.Set: {
      const keys = readKeys(edit.path);

      return keys === undefined || keys.length === 0
        ? undefined
        : setKey(splicing, keys, edit.value);
    }
    case EditKind.Remove: {
      const keys = readKeys(edit.path);

      return keys === undefined ? undefined : removeKey(splicing, keys);
    }
    case EditKind.InsertItem:
    case EditKind.RemoveItem: {
      const keys = readKeys(edit.list);
      const array = keys === undefined ? undefined : findArray(splicing.program, keys);

      if (array === undefined) {
        return;
      }

      return edit.kind === EditKind.InsertItem
        ? insertItem(splicing, array, edit)
        : removeItem(splicing, array, edit.index);
    }
  }
};

const spliceEdit = ({ edit, text }: EditQuestion): EditSpliced => {
  const program = parseText(text);
  const replacements =
    program === undefined
      ? undefined
      : spliceIn(
          {
            program,
            text,
          },
          edit,
        );

  return replacements === undefined
    ? FileText.notSpliced
    : FileText.editSpliced(
        // Why: an edit's replacements come in the text's order, so the last is made first and the others keep their spans.
        replacements.reduceRight(
          (spliced, replacement) => TextLines.replace(spliced, replacement),
          text,
        ),
        replacements,
      );
};

const createTomlText = (): TomlText => ({
  parse,
  render,
  spliceEdit,
});

export { createTomlText };
