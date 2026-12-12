import type { YamlValue } from '@droneey/constitution-model';
import { stringify } from 'smol-toml';
import type { AST } from 'toml-eslint-parser';
import { getStaticTOMLValue, ParseError, parseTOML } from 'toml-eslint-parser';

import type { TomlText } from '../../application/contracts';
import type { Edit } from '../../domain/shared/value-objects';
import { EditKind, Tree } from '../../domain/shared/value-objects';
import type {
  EditQuestion,
  EditSpliced,
  Parsed,
  Rendered,
  Replacement,
} from '../../domain/splice/value-objects';
import { FileText, TextLines } from '../../domain/splice/value-objects';
import type { KeyValue, TomlKey } from './toml-lines.utils';
import {
  checkIsAloneOnLine,
  ITEM_INDENT,
  insertAt,
  listTables,
  placeLines,
  readIndent,
  readLeading,
  readLineIndent,
  spreadArrays,
} from './toml-lines.utils';
import {
  checkIsUnder,
  findArray,
  findKeyValue,
  findLeadStart,
  findTable,
  listItems,
  readKeys,
  removeTables,
} from './toml-tables.utils';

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
    // Why: smol-toml refuses a value TOML cannot hold,
    // a tree that is no map or a none in a list among them, by a TypeError from its writer.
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

const insertKey = (
  { text }: Splicing,
  table: AST.TOMLTable | AST.TOMLTopLevelTable,
  entry: readonly [
    string,
    string,
  ],
): Replacements => {
  const [key, written] = entry;
  const keys = table.body.flatMap((node) =>
    node.type === 'TOMLKeyValue'
      ? [
          node,
        ]
      : [],
  );
  const last = keys.at(-1);
  let offset = 0;

  if (last !== undefined) {
    offset = TextLines.findLineEnd(text, last.range[1]);
  } else if (table.type === 'TOMLTable') {
    offset = TextLines.findLineEnd(text, table.key.range[1]);
  }

  return insertAt(text, {
    lines: `${readIndent(text, keys[0])}${writeKey(key)} = ${placeLines(written, {
      indent: readIndent(text, keys[0]),
      lineEnd: TextLines.readLineEnd(text),
    })}${TextLines.readLineEnd(text)}`,
    offset,
  });
};

// Why: a header names an item of an array of tables only as the last one,
// so no table under an item is written.
const writeTable = (
  text: string,
  place: {
    keys: readonly TomlKey[];
    table: YamlValue;
  },
): string | undefined => {
  const { keys, table } = place;
  const written = keys.every((key) => typeof key === 'string')
    ? stringifyPlain(
        keys.reduceRight<unknown>(
          (inner, key) => ({
            [key]: inner,
          }),
          Tree.convertToPlain(table),
        ),
      )
    : undefined;

  return written === undefined
    ? undefined
    : spreadArrays(written).trimEnd().replaceAll('\n', TextLines.readLineEnd(text));
};

// Why: a table no header names yet, the parent only of sub-tables or of an array of tables,
// gets its own header at the end,
// which TOML allows after its sub-tables (`[tool.pytest]` after `[tool.pytest.ini_options]`).
const appendTable = (
  { text }: Splicing,
  keys: readonly TomlKey[],
  table: YamlValue,
): Replacements => {
  const lineEnd = TextLines.readLineEnd(text);
  const written = writeTable(text, {
    keys,
    table,
  });

  return written === undefined
    ? undefined
    : insertAt(text, {
        lines: `${lineEnd}${written}${lineEnd}`,
        offset: text.length,
      });
};

const setKey = (splicing: Splicing, keys: readonly TomlKey[], setting: YamlValue): Replacements => {
  const found = findKeyValue(splicing.program, keys);
  const parent = keys.slice(0, -1);
  const key = keys.at(-1);
  const table = findTable(splicing.program, parent);
  const written = writeInline(setting);

  if (found !== undefined) {
    return replaceValue(splicing, found, setting);
  }

  if (typeof key !== 'string') {
    return;
  }

  // Why: smol-toml writes a map, and a list of maps, as tables of their own,
  // which go at the end under their headers.
  if (written === undefined) {
    return setting instanceof Map || Array.isArray(setting)
      ? appendTable(splicing, keys, setting)
      : undefined;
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
        written,
      ]);
};

const removeKey = ({ program, text }: Splicing, keys: readonly TomlKey[]): Replacements => {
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

// Why: a header put between an item and its sub-tables would take them,
// so a new last item goes after them.
const insertTable = (
  { program, text }: Splicing,
  keys: readonly TomlKey[],
  added: {
    index: number;
    value: YamlValue;
  },
): Replacements => {
  const items = listItems(program, keys);
  const next = items[added.index];
  const last = items.at(-1);
  const lineEnd = TextLines.readLineEnd(text);
  const written = writeTable(text, {
    keys,
    table: [
      added.value,
    ],
  });

  if (written === undefined || last === undefined) {
    return;
  }

  if (next !== undefined) {
    const start = findLeadStart(text, next.range[0]);

    return [
      {
        end: start,
        start,
        text: `${written}${lineEnd}${lineEnd}`,
      },
    ];
  }

  const end = Math.max(
    ...listTables(program)
      .filter((table) => checkIsUnder(table, last))
      .map((table) => table.range[1]),
  );

  return insertAt(text, {
    lines: `${lineEnd}${written}${lineEnd}`,
    offset: TextLines.findLineEnd(text, end),
  });
};

const spliceIn = (splicing: Splicing, edit: Edit): Replacements => {
  switch (edit.kind) {
    case EditKind.Set:
      return setKey(splicing, readKeys(splicing.program, edit.path), edit.value);
    case EditKind.Remove: {
      const keys = readKeys(splicing.program, edit.path);

      return removeKey(splicing, keys) ?? removeTables(splicing, listItems(splicing.program, keys));
    }
    case EditKind.InsertItem: {
      const keys = readKeys(splicing.program, edit.list);
      const array = findArray(splicing.program, keys);

      return array === undefined
        ? insertTable(splicing, keys, edit)
        : insertItem(splicing, array, edit);
    }
    case EditKind.RemoveItem: {
      const keys = readKeys(splicing.program, edit.list);
      const array = findArray(splicing.program, keys);

      return array === undefined
        ? removeTables(
            splicing,
            listItems(splicing.program, keys).slice(edit.index, edit.index + 1),
          )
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
        // Why: an edit's replacements come in the text's order,
        // so the last is made first and the others keep their spans.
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
