import type { YamlValue } from '@droneey/constitution-model';
import { createYamlReader } from '@droneey/constitution-model';
import type { Pair, YAMLMap, YAMLSeq } from 'yaml';
import {
  Document,
  isAlias,
  isCollection,
  isMap,
  isNode,
  isScalar,
  isSeq,
  parseAllDocuments,
  parseDocument,
} from 'yaml';

import type { YamlText } from '../../application/contracts';
import type { Edit, LeafPath, Segment } from '../../domain/shared/value-objects';
import { EditKind } from '../../domain/shared/value-objects';
import type {
  EditQuestion,
  EditSpliced,
  Parsed,
  Rendered,
  Replacement,
  Span,
} from '../../domain/splice/value-objects';
import { FileText, TextLines } from '../../domain/splice/value-objects';

const INDENT_WIDTH = 2;

// Why: a line is never folded, so a long text stays one scalar on one line.
const WRITE_OPTIONS = {
  indent: INDENT_WIDTH,
  lineWidth: 0,
} as const;

/** Whether an edit's path reached a node, or a map that lacks its last key (none: an empty document). */
enum LocatedKind {
  Found = 'found',
  Missing = 'missing',
}

/** A node an edit's path reaches, with the pair holding it in a map, or the map that lacks its last key. */
type Located =
  | {
      readonly key: string;
      readonly kind: LocatedKind.Missing;
      readonly map: YAMLMap | undefined;
    }
  | {
      readonly kind: LocatedKind.Found;
      readonly node: unknown;
      readonly pair: Pair | undefined;
    };

/** The replacements one edit makes, each over a span of the old text it owns; none when it cannot be made. */
type Replacements = readonly Replacement[] | undefined;

const reader = createYamlReader();

// Why: an empty file, or one of comments alone, holds no setting yet, so it reads as an empty map.
const parse = (text: string): Parsed => {
  const read = reader.read(text);

  if (!read.isRead) {
    return FileText.unparsed;
  }

  return FileText.parsed(
    read.value === undefined && parseDocument(text).contents === null ? new Map() : read.value,
  );
};

// Why: the tree goes to the package as maps, never a plain object, so its key order is its own whatever the keys.
const toNative = (node: YamlValue): unknown => {
  if (Array.isArray(node)) {
    return node.map(toNative);
  }

  if (node instanceof Map) {
    return new Map(
      [
        ...node,
      ].map(([key, child]) => [
        key,
        toNative(child),
      ]),
    );
  }

  return typeof node === 'object' && 'tag' in node ? toNative(node.value) : node;
};

const write = (setting: YamlValue): string =>
  new Document(toNative(setting)).toString(WRITE_OPTIONS);

const render = (tree: YamlValue): Rendered => FileText.rendered(write(tree));

// Why: an alias, an anchor or a flow collection on an edit's path cannot be spliced without writing it again (§2).
const checkIsBlocked = (node: unknown): boolean =>
  isAlias(node) ||
  (isCollection(node) && node.flow === true) ||
  (isNode(node) && typeof node.anchor === 'string');

const readSpan = (node: unknown): Span | undefined => {
  const range = isNode(node) ? node.range : undefined;

  return range === undefined || range === null
    ? undefined
    : {
        end: range[1],
        start: range[0],
      };
};

const foundPair = (pair: Pair): Located => ({
  kind: LocatedKind.Found,
  node: pair.value,
  pair,
});

const foundNode = (node: unknown): Located => ({
  kind: LocatedKind.Found,
  node,
  pair: undefined,
});

const stepInto = (node: unknown, segment: Segment): Located | undefined => {
  if ('k' in segment && (isMap(node) || node === null)) {
    const pair = isMap(node)
      ? node.items.find((each) => isScalar(each.key) && String(each.key.value) === segment.k)
      : undefined;

    return pair === undefined
      ? {
          key: segment.k,
          kind: LocatedKind.Missing,
          map: isMap(node) ? node : undefined,
        }
      : foundPair(pair);
  }

  const listed =
    'f' in segment && isSeq(node)
      ? node.items.find((each) => isMap(each) && String(each.get(segment.f)) === segment.v)
      : undefined;

  return listed === undefined ? undefined : foundNode(listed);
};

const locate = (document: Document, path: LeafPath): Located | undefined =>
  path.reduce<Located | undefined>(
    (located, segment) =>
      located?.kind === LocatedKind.Found && !checkIsBlocked(located.node)
        ? stepInto(located.node, segment)
        : undefined,
    foundNode(document.contents),
  );

interface Splicing {
  readonly document: Document;
  readonly text: string;
}

/** Where new lines go: their indent and the file's end of line. */
interface LinePlace {
  readonly indent: string;
  readonly lineEnd: string;
}

const readIndent = (text: string, offset: number): string =>
  ' '.repeat(offset - TextLines.findLineStart(text, offset));

const indentLines = (block: string, at: LinePlace): string =>
  block
    .trimEnd()
    .split('\n')
    .map((line) => `${at.indent}${line}${at.lineEnd}`)
    .join('');

const writeScalar = (setting: YamlValue): string | undefined => {
  const written =
    setting instanceof Map || Array.isArray(setting) ? undefined : write(setting).trimEnd();

  return written?.includes('\n') === true ? undefined : written;
};

// Why: a scalar or an empty collection starts on its key's line, a block scalar's lines following it; a map or a list
// starts below.
const writePair = (key: string, setting: YamlValue, at: LinePlace): string => {
  const opening = `${at.indent}${write(key).trimEnd()}:`;
  const [first = '', ...rest] = write(setting).trimEnd().split('\n');
  const isBlock =
    (setting instanceof Map && setting.size > 0) || (Array.isArray(setting) && setting.length > 0);
  const deeper = `${at.indent}${' '.repeat(INDENT_WIDTH)}`;

  return isBlock
    ? `${opening}${at.lineEnd}${indentLines(write(setting), {
        indent: deeper,
        lineEnd: at.lineEnd,
      })}`
    : `${opening} ${first}${at.lineEnd}${rest.map((line) => `${deeper}${line}${at.lineEnd}`).join('')}`;
};

// Why: a parsed pair's key always has its range, so the pair's span runs from its key to its value's end.
const readPairSpan = (pair: Pair | undefined): Span => {
  const key = readSpan(pair?.key);
  const start = key?.start ?? 0;

  return {
    end: readSpan(pair?.value)?.end ?? key?.end ?? start,
    start,
  };
};

// Why: a block collection's span ends at the start of the line after it, which is already past its last line.
const findSpanEnd = (text: string, end: number): number =>
  text[end - 1] === '\n' ? end : TextLines.findLineEnd(text, end);

const readLines = (text: string, span: Span): Span => ({
  end: findSpanEnd(text, span.end),
  start: TextLines.findLineStart(text, span.start),
});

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

// Why: a new key goes after the map's last pair, with the indent of its first key; into an empty document, at its end.
const insertPair = (
  { text }: Splicing,
  map: YAMLMap | undefined,
  entry: {
    key: string;
    value: YamlValue;
  },
): Replacements => {
  const [first] = map?.items ?? [];
  const lineEnd = TextLines.readLineEnd(text);

  return map === undefined
    ? insertAt(text, {
        lines: writePair(entry.key, entry.value, {
          indent: '',
          lineEnd,
        }),
        offset: text.length,
      })
    : insertAt(text, {
        lines: writePair(entry.key, entry.value, {
          indent: readIndent(text, readPairSpan(first).start),
          lineEnd,
        }),
        offset: findSpanEnd(text, readPairSpan(map.items.at(-1)).end),
      });
};

// Why: a pair's value is replaced by its pair's lines written again, those lines alone.
const replacePair = (
  text: string,
  pair: Pair,
  entry: {
    key: string;
    value: YamlValue;
  },
): Replacements => {
  const lines = readLines(text, readPairSpan(pair));

  return [
    {
      ...lines,
      text: writePair(entry.key, entry.value, {
        indent: readIndent(text, readPairSpan(pair).start),
        lineEnd: TextLines.readLineEnd(text),
      }),
    },
  ];
};

// Why: a scalar is replaced by its own span, so a comment after it stays; any other value replaces its pair's lines.
const replaceFound = (
  text: string,
  located: {
    node: unknown;
    pair: Pair | undefined;
  },
  entry: {
    key: string | undefined;
    value: YamlValue;
  },
): Replacements => {
  const scalar = isScalar(located.node) ? writeScalar(entry.value) : undefined;
  const span = readSpan(located.node);

  if (scalar !== undefined && span !== undefined) {
    return [
      {
        ...span,
        text: scalar,
      },
    ];
  }

  return located.pair === undefined || entry.key === undefined
    ? undefined
    : replacePair(text, located.pair, {
        key: entry.key,
        value: entry.value,
      });
};

const setValue = (splicing: Splicing, path: LeafPath, setting: YamlValue): Replacements => {
  const located = locate(splicing.document, path);
  const last = path.at(-1);

  if (located?.kind === LocatedKind.Missing) {
    return insertPair(splicing, located.map, {
      key: located.key,
      value: setting,
    });
  }

  return located === undefined || checkIsBlocked(located.node)
    ? undefined
    : replaceFound(splicing.text, located, {
        key: last !== undefined && 'k' in last ? last.k : undefined,
        value: setting,
      });
};

const removeValue = (splicing: Splicing, path: LeafPath): Replacements => {
  const located = locate(splicing.document, path);

  return located?.kind === LocatedKind.Found &&
    located.pair !== undefined &&
    !checkIsBlocked(located.node)
    ? [
        {
          ...readLines(splicing.text, readPairSpan(located.pair)),
          text: '',
        },
      ]
    : undefined;
};

/** A block list an edit reaches, and the pair holding it in its map. */
interface FoundSeq {
  readonly pair: Pair | undefined;
  readonly seq: YAMLSeq;
}

const findSeq = (splicing: Splicing, list: LeafPath): FoundSeq | undefined => {
  const located = locate(splicing.document, list);

  return located?.kind === LocatedKind.Found && isSeq(located.node) && !checkIsBlocked(located.node)
    ? {
        pair: located.pair,
        seq: located.node,
      }
    : undefined;
};

const writeItem = (setting: YamlValue, at: LinePlace): string => {
  const [first = '', ...rest] = write(setting).trimEnd().split('\n');

  return `${at.indent}- ${first}${at.lineEnd}${rest
    .map((line) => `${at.indent}${' '.repeat(INDENT_WIDTH)}${line}${at.lineEnd}`)
    .join('')}`;
};

// Why: an item goes on a line of its own, before the item at its index or after the last, with the list's indent.
const insertItem = (
  splicing: Splicing,
  edit: {
    list: LeafPath;
    index: number;
    value: YamlValue;
  },
): Replacements => {
  const { text } = splicing;
  const found = findSeq(splicing, edit.list);
  const items = found?.seq.items ?? [];
  const start = readSpan(found?.seq)?.start;
  const next = readSpan(items[edit.index]);
  const last = readSpan(items.at(-1));

  if (start === undefined || last === undefined || items.some(checkIsBlocked)) {
    return;
  }

  return insertAt(text, {
    lines: writeItem(edit.value, {
      indent: readIndent(text, start),
      lineEnd: TextLines.readLineEnd(text),
    }),
    offset:
      next === undefined ? findSpanEnd(text, last.end) : TextLines.findLineStart(text, next.start),
  });
};

// Why: an item goes with its own lines, comment lines between items staying; the only item of a list leaves `[]`,
// as the target keeps the list (Ambiguity 9).
const removeItem = (
  splicing: Splicing,
  edit: {
    list: LeafPath;
    index: number;
  },
): Replacements => {
  const found = findSeq(splicing, edit.list);
  const listed = found?.seq.items[edit.index];
  const span = checkIsBlocked(listed) ? undefined : readSpan(listed);
  const last = edit.list.at(-1);

  if (span === undefined || found === undefined) {
    return;
  }

  if (found.seq.items.length === 1) {
    return found.pair === undefined || last === undefined || !('k' in last)
      ? undefined
      : replacePair(splicing.text, found.pair, {
          key: last.k,
          value: [],
        });
  }

  return [
    {
      ...readLines(splicing.text, span),
      text: '',
    },
  ];
};

const spliceIn = (splicing: Splicing, edit: Edit): Replacements => {
  switch (edit.kind) {
    case EditKind.Set:
      return edit.path.length === 0 ? undefined : setValue(splicing, edit.path, edit.value);
    case EditKind.Remove:
      return removeValue(splicing, edit.path);
    case EditKind.InsertItem:
      return insertItem(splicing, edit);
    case EditKind.RemoveItem:
      return removeItem(splicing, edit);
  }
};

// Why: a file of several documents, or one the package cannot read, is refused rather than written again.
const spliceEdit = ({ edit, text }: EditQuestion): EditSpliced => {
  const document = parseDocument(text);
  const replacements =
    document.errors.length > 0 || parseAllDocuments(text).length > 1
      ? undefined
      : spliceIn(
          {
            document,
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

/** Creates the YAML format over the `yaml` package: it splices by its nodes' source ranges and never writes a file again. */
const createYamlText = (): YamlText => ({
  parse,
  render,
  spliceEdit,
});

export { createYamlText };
