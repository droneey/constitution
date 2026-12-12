import type { YamlReader, YamlValue } from '@droneey/constitution-model';
import { YamlReadStatus } from '@droneey/constitution-model';
import type { Pair, YAMLMap, YAMLSeq } from 'yaml';
import {
  Document,
  isAlias,
  isCollection,
  isMap,
  isNode,
  isScalar,
  isSeq,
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

const INDENT_SPACES = 2;

// Why: a line is never folded, so a long text stays one scalar on one line.
const WRITE_OPTIONS = {
  indent: INDENT_SPACES,
  lineWidth: 0,
} as const;

enum LocatedKind {
  Found = 'found',
  Missing = 'missing',
}

interface HeldPair {
  readonly key: string;
  readonly pair: Pair;
}

type Located =
  | {
      readonly key: string;
      readonly kind: LocatedKind.Missing;
      readonly map: YAMLMap | undefined;
    }
  | {
      readonly held: HeldPair | undefined;
      readonly kind: LocatedKind.Found;
      readonly node: unknown;
    };

type Replacements = readonly Replacement[] | undefined;

interface YamlTextPorts {
  readonly yamlReader: YamlReader;
}

const parse = ({ yamlReader }: YamlTextPorts, text: string): Parsed => {
  const read = yamlReader.read(text);

  if (read.status === YamlReadStatus.Refused) {
    return FileText.unparsed;
  }

  return FileText.createParsed(parseDocument(text).contents === null ? new Map() : read.value);
};

// Why: the tree goes to the package as maps, never a plain object,
// so its key order is its own whatever the keys.
const convertToNative = (node: YamlValue): unknown => {
  if (Array.isArray(node)) {
    return node.map(convertToNative);
  }

  if (node instanceof Map) {
    return new Map(
      node.entries().map(([key, child]) => [
        key,
        convertToNative(child),
      ]),
    );
  }

  return typeof node === 'object' && 'tag' in node ? convertToNative(node.value) : node;
};

const write = (setting: YamlValue): string =>
  new Document(convertToNative(setting)).toString(WRITE_OPTIONS);

const render = (tree: YamlValue): Rendered => FileText.createRendered(write(tree));

// Why: an alias, an anchor or a flow collection on an edit's path cannot be spliced
// without writing it again.
const checkIsBlocked = (node: unknown): boolean =>
  isAlias(node) ||
  (isCollection(node) && node.flow === true) ||
  (isNode(node) && typeof node.anchor === 'string');

// Why: the package leaves a node's range out as `null` or `undefined`, so both read as no span.
const readSpan = (node: unknown): Span | undefined => {
  const range = (isNode(node) ? node.range : undefined) ?? undefined;

  return range === undefined
    ? undefined
    : {
        end: range[1],
        start: range[0],
      };
};

const createFoundPair = (held: HeldPair): Located => ({
  held,
  kind: LocatedKind.Found,
  node: held.pair.value,
});

const createFoundNode = (node: unknown): Located => ({
  held: undefined,
  kind: LocatedKind.Found,
  node,
});

const stepInto = (node: unknown, segment: Segment): Located => {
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
      : createFoundPair({
          key: segment.k,
          pair,
        });
  }

  const listed =
    'f' in segment && isSeq(node)
      ? node.items.find((each) => isMap(each) && String(each.get(segment.f)) === segment.v)
      : undefined;

  return createFoundNode(listed);
};

const locate = (document: Document, path: LeafPath): Located | undefined =>
  path.reduce<Located | undefined>(
    (located, segment) =>
      located?.kind === LocatedKind.Found && !checkIsBlocked(located.node)
        ? stepInto(located.node, segment)
        : undefined,
    createFoundNode(document.contents),
  );

interface Splicing {
  readonly document: Document;
  readonly text: string;
}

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

const writePair = (key: string, setting: YamlValue, at: LinePlace): string => {
  const opening = `${at.indent}${write(key).trimEnd()}:`;
  const isBlock =
    (setting instanceof Map && setting.size > 0) || (Array.isArray(setting) && setting.length > 0);
  const deeper = `${at.indent}${' '.repeat(INDENT_SPACES)}`;

  if (isBlock) {
    return `${opening}${at.lineEnd}${indentLines(write(setting), {
      indent: deeper,
      lineEnd: at.lineEnd,
    })}`;
  }

  const inline = write(setting).trimEnd().replaceAll('\n', `${at.lineEnd}${deeper}`);

  return `${opening} ${inline}${at.lineEnd}`;
};

const readPairSpan = (pair: Pair): Span => {
  const key = readSpan(pair.key);
  // Stryker disable next-line OptionalChaining: a parsed pair's key always holds its range, an empty key's too
  const start = key?.start ?? 0;
  // Stryker disable next-line OptionalChaining: a parsed pair's key always holds its range, an empty key's too
  const keyEnd = key?.end ?? start;

  return {
    end: readSpan(pair.value)?.end ?? keyEnd,
    start,
  };
};

// Why: a block collection's span ends at the start of the line after it,
// which is already past its last line.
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
): Replacements => {
  const isLastLineOpen = at.offset === text.length && text !== '' && !text.endsWith('\n');

  return [
    {
      end: at.offset,
      start: at.offset,
      text: `${isLastLineOpen ? TextLines.readLineEnd(text) : ''}${at.lines}`,
    },
  ];
};

const insertPair = (
  { text }: Splicing,
  map: YAMLMap | undefined,
  entry: {
    key: string;
    value: YamlValue;
  },
): Replacements => {
  const last = map?.items.at(-1);
  const lineEnd = TextLines.readLineEnd(text);

  return last === undefined
    ? insertAt(text, {
        lines: writePair(entry.key, entry.value, {
          indent: '',
          lineEnd,
        }),
        offset: text.length,
      })
    : insertAt(text, {
        lines: writePair(entry.key, entry.value, {
          indent: readIndent(text, readPairSpan(last).start),
          lineEnd,
        }),
        offset: findSpanEnd(text, readPairSpan(last).end),
      });
};

const replacePair = (text: string, { key, pair }: HeldPair, setting: YamlValue): Replacements => {
  const lines = readLines(text, readPairSpan(pair));

  return [
    {
      ...lines,
      text: writePair(key, setting, {
        indent: readIndent(text, readPairSpan(pair).start),
        lineEnd: TextLines.readLineEnd(text),
      }),
    },
  ];
};

// Why: a scalar is replaced by its own span, so a comment after it stays.
const replaceFound = (
  text: string,
  located: {
    held: HeldPair | undefined;
    node: unknown;
  },
  setting: YamlValue,
): Replacements => {
  const scalar = isScalar(located.node) ? writeScalar(setting) : undefined;
  const span = readSpan(located.node);

  if (
    scalar !== undefined &&
    // Stryker disable next-line ConditionalExpression: a scalar the package parsed always holds its range
    span !== undefined
  ) {
    return [
      {
        ...span,
        text: scalar,
      },
    ];
  }

  return located.held === undefined ? undefined : replacePair(text, located.held, setting);
};

const setValue = (splicing: Splicing, path: LeafPath, setting: YamlValue): Replacements => {
  const located = locate(splicing.document, path);

  if (located?.kind === LocatedKind.Missing) {
    return insertPair(splicing, located.map, {
      key: located.key,
      value: setting,
    });
  }

  return located === undefined || checkIsBlocked(located.node)
    ? undefined
    : replaceFound(splicing.text, located, setting);
};

const removeValue = (splicing: Splicing, path: LeafPath): Replacements => {
  const located = locate(splicing.document, path);

  return located?.kind === LocatedKind.Found &&
    located.held !== undefined &&
    !checkIsBlocked(located.node)
    ? [
        {
          ...readLines(splicing.text, readPairSpan(located.held.pair)),
          text: '',
        },
      ]
    : undefined;
};

interface FoundSequence {
  readonly held: HeldPair | undefined;
  readonly node: YAMLSeq;
}

const findSequence = (splicing: Splicing, list: LeafPath): FoundSequence | undefined => {
  const located = locate(splicing.document, list);

  return located?.kind === LocatedKind.Found && isSeq(located.node) && !checkIsBlocked(located.node)
    ? {
        held: located.held,
        node: located.node,
      }
    : undefined;
};

const writeItem = (setting: YamlValue, at: LinePlace): string =>
  `${at.indent}- ${write(setting)
    .trimEnd()
    .replaceAll('\n', `${at.lineEnd}${at.indent}${' '.repeat(INDENT_SPACES)}`)}${at.lineEnd}`;

const insertItem = (
  splicing: Splicing,
  edit: {
    list: LeafPath;
    index: number;
    value: YamlValue;
  },
): Replacements => {
  const { text } = splicing;
  const found = findSequence(splicing, edit.list);
  // Stryker disable next-line ArrayDeclaration: an absent list holds no span either, so it is refused below as well
  const items = found?.node.items ?? [];
  const start = readSpan(found?.node)?.start;
  const next = readSpan(items[edit.index]);
  const last = readSpan(items.at(-1));

  if (
    items.some(checkIsBlocked) ||
    // Stryker disable next-line ConditionalExpression: a parsed block list and its items hold their ranges, so its span is found with its last item's
    start === undefined ||
    // Stryker disable next-line ConditionalExpression: a parsed block list and its items hold their ranges, so its last item's span is found with its own
    last === undefined
  ) {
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

const removeItem = (
  splicing: Splicing,
  edit: {
    list: LeafPath;
    index: number;
  },
): Replacements => {
  const found = findSequence(splicing, edit.list);

  if (found === undefined) {
    return;
  }

  const listed = found.node.items[edit.index];
  const span = checkIsBlocked(listed) ? undefined : readSpan(listed);

  if (span === undefined) {
    return;
  }

  if (found.node.items.length === 1) {
    return found.held === undefined ? undefined : replacePair(splicing.text, found.held, []);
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

// Why: the package counts a second document as an error, so a file of several documents is refused,
// never written again.
const spliceEdit = ({ edit, text }: EditQuestion): EditSpliced => {
  const document = parseDocument(text);
  const replacements =
    document.errors.length > 0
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
        // Why: an edit's replacements come in the text's order,
        // so the last is made first and the others keep their spans.
        replacements.reduceRight(
          (spliced, replacement) => TextLines.replace(spliced, replacement),
          text,
        ),
        replacements,
      );
};

const createYamlText = (ports: YamlTextPorts): YamlText => ({
  parse: (text) => parse(ports, text),
  render,
  spliceEdit,
});

export { createYamlText };
