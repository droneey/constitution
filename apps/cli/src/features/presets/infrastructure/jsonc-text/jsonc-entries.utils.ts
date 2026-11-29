import type { YamlValue } from '@droneey/constitution-model';
import type { Node } from 'jsonc-parser';

import type { Edit, LeafPath } from '../../domain/shared/value-objects';
import { EditKind, Tree } from '../../domain/shared/value-objects';
import type { EditSpliced, Span } from '../../domain/splice/value-objects';
import { FileText, TextLines } from '../../domain/splice/value-objects';
import type { Layout } from './jsonc-tree.utils';
import { JsonTree } from './jsonc-tree.utils';

const COMMENT = /\/[/*]/;

const checkIsAloneBefore = (text: string, offset: number): boolean =>
  text.slice(TextLines.findLineStart(text, offset), offset).trim() === '';

const readIndent = (text: string, offset: number): string =>
  text.slice(TextLines.findLineStart(text, offset), offset).replaceAll(/\S.*$/g, '');

const findNext = (text: string, from: number): number => {
  const match = /\S/.exec(text.slice(from));

  return match === null ? text.length : from + match.index;
};

const nodeEnd = (node: Node): number => node.offset + node.length;

const readChildren = (node: Node): readonly Node[] => node.children ?? [];

const readKey = (property: Node): string => String(readChildren(property)[0]?.value);

const stepTo = (node: Node, segment: LeafPath[number]): Node | undefined => {
  if ('k' in segment) {
    return node.type === 'object'
      ? readChildren(node).find((property) => readKey(property) === segment.k)
      : undefined;
  }

  const items = node.type === 'array' ? readChildren(node) : [];

  return 'f' in segment
    ? items.find((each) => {
        const listed = JsonTree.readNode(each);

        return (
          listed instanceof Map &&
          listed.has(segment.f) &&
          String(listed.get(segment.f)) === segment.v
        );
      })
    : items.find((each) => Tree.checkIsEqual(JsonTree.readNode(each), segment.i));
};

const readValueNode = (node: Node): Node =>
  node.type === 'property' ? (readChildren(node)[1] ?? node) : node;

// Why: a path steps from a property to its value before its next step, and ends at the entry it names.
const findEntry = (root: Node, path: LeafPath): Node | undefined =>
  path.reduce<Node | undefined>(
    (node, segment) => (node === undefined ? undefined : stepTo(readValueNode(node), segment)),
    root,
  );

interface Splicing {
  readonly layout: Layout;
  readonly root: Node;
  readonly text: string;
}

const spliced = (
  splicing: Splicing,
  replacements: readonly (Span & {
    readonly text: string;
  })[],
): EditSpliced =>
  FileText.editSpliced(
    replacements
      .toSorted((left, right) => right.start - left.start)
      .reduce((text, replacement) => TextLines.replace(text, replacement), splicing.text),
    replacements,
  );

const setValue = (splicing: Splicing, entry: Node, setting: YamlValue): EditSpliced => {
  const node = readValueNode(entry);
  const written = JsonTree.write(setting, {
    indent: readIndent(splicing.text, entry.offset),
    layout: splicing.layout,
  });

  return written === undefined
    ? FileText.notSpliced
    : spliced(splicing, [
        {
          end: nodeEnd(node),
          start: node.offset,
          text: written,
        },
      ]);
};

/** A new entry of a container: its text, written at the indent of its siblings. */
interface NewEntry {
  readonly container: Node;
  readonly entry: (indent: string) => string | undefined;
  readonly index: number;
}

const insertIntoEmpty = (splicing: Splicing, added: NewEntry): EditSpliced => {
  const { lineEnd, unit } = splicing.layout;
  const { container } = added;
  const outer = readIndent(splicing.text, container.offset);
  const interior = splicing.text.slice(container.offset + 1, nodeEnd(container) - 1);
  const closing = nodeEnd(container) - 1;
  const entry = added.entry(`${outer}${unit}`);

  if (entry === undefined || COMMENT.test(interior)) {
    return FileText.notSpliced;
  }

  if (container.type === 'array' || !interior.includes('\n')) {
    return spliced(splicing, [
      {
        end: closing,
        start: container.offset + 1,
        text:
          container.type === 'array'
            ? entry
            : `${lineEnd}${outer}${unit}${entry}${lineEnd}${outer}`,
      },
    ]);
  }

  return spliced(splicing, [
    {
      end: TextLines.findLineStart(splicing.text, closing),
      start: TextLines.findLineStart(splicing.text, closing),
      text: `${outer}${unit}${entry}${lineEnd}`,
    },
  ]);
};

// Why: a new entry goes after its last sibling, or before the sibling at its index, on its own line where they are on
// theirs; a comment after the sibling stays on the sibling's line, the comma before it.
const insertEntry = (splicing: Splicing, added: NewEntry): EditSpliced => {
  const { text } = splicing;
  const siblings = readChildren(added.container);
  const next = siblings[added.index];
  const last = siblings.at(-1);

  if (last === undefined) {
    return insertIntoEmpty(splicing, added);
  }

  const anchor = next ?? last;
  const isOwnLine = checkIsAloneBefore(text, anchor.offset);
  const indent = readIndent(text, anchor.offset);
  const entry = added.entry(indent);
  const gap = isOwnLine ? `${splicing.layout.lineEnd}${indent}` : ' ';

  if (entry === undefined) {
    return FileText.notSpliced;
  }

  if (next !== undefined) {
    return spliced(splicing, [
      {
        end: next.offset,
        start: next.offset,
        text: `${entry},${gap}`,
      },
    ]);
  }

  const afterLast = findNext(text, nodeEnd(last));
  const lineEnd = TextLines.findLineEnd(text, nodeEnd(last));
  const rest = text.slice(nodeEnd(last), lineEnd);

  if (text[afterLast] === ',') {
    return FileText.notSpliced;
  }

  return isOwnLine && COMMENT.test(rest)
    ? spliced(splicing, [
        {
          end: nodeEnd(last),
          start: nodeEnd(last),
          text: ',',
        },
        {
          end: lineEnd - (text[lineEnd - 1] === '\n' ? splicing.layout.lineEnd.length : 0),
          start: lineEnd - (text[lineEnd - 1] === '\n' ? splicing.layout.lineEnd.length : 0),
          text: `${gap}${entry}`,
        },
      ])
    : spliced(splicing, [
        {
          end: nodeEnd(last),
          start: nodeEnd(last),
          text: `,${gap}${entry}`,
        },
      ]);
};

const findComma = (text: string, from: number): number | undefined => {
  const at = findNext(text, from);

  return text[at] === ',' ? at : undefined;
};

// Why: an entry alone on its lines takes them whole; one sharing its line takes the blanks after it, not a comment.
const takeLine = (text: string, span: Span): Span => {
  const lineEnd = TextLines.findLineEnd(text, span.end);
  const isLineRest = text.slice(span.end, lineEnd).trim() === '';
  const blanks = /^[ \t]*/.exec(text.slice(span.end))?.[0].length ?? 0;

  return checkIsAloneBefore(text, span.start) && isLineRest
    ? {
        end: lineEnd,
        start: TextLines.findLineStart(text, span.start),
      }
    : {
        end: span.end + blanks,
        start: span.start,
      };
};

const removeSpan = (splicing: Splicing, spans: readonly Span[]): EditSpliced =>
  spans.some((span) => COMMENT.test(splicing.text.slice(span.start, span.end)))
    ? FileText.notSpliced
    : spliced(
        splicing,
        spans.map((span) => ({
          ...span,
          text: '',
        })),
      );

// Why: an entry goes with its own lines and its comma, never a neighbour's comment; the only item of a list leaves
// `[]`, the only key of a map its braces' own lines (as jsonc-parser leaves them, Ambiguity 9).
const removeEntry = (splicing: Splicing, container: Node, entry: Node): EditSpliced => {
  const { text } = splicing;
  const siblings = readChildren(container);
  const index = siblings.indexOf(entry);
  const previous = siblings[index - 1];
  const comma = findComma(text, nodeEnd(entry));
  const own = takeLine(text, {
    end: comma === undefined ? nodeEnd(entry) : comma + 1,
    start: entry.offset,
  });

  if (siblings.length === 1 && container.type === 'array') {
    return removeSpan(splicing, [
      {
        end: nodeEnd(container) - 1,
        start: container.offset + 1,
      },
    ]);
  }

  if (index < siblings.length - 1 || previous === undefined) {
    return removeSpan(splicing, [
      own,
    ]);
  }

  const previousComma = findComma(text, nodeEnd(previous)) ?? nodeEnd(previous);
  const gap = text.slice(previousComma + 1, own.start);

  return !gap.includes('\n') && gap.trim() === ''
    ? removeSpan(splicing, [
        {
          end: entry.offset + entry.length,
          start: previousComma,
        },
      ])
    : removeSpan(splicing, [
        {
          end: previousComma + 1,
          start: previousComma,
        },
        own,
      ]);
};

const parentOf = (root: Node, path: LeafPath): Node | undefined => {
  const parent = path.length === 1 ? root : findEntry(root, path.slice(0, -1));

  return parent === undefined ? undefined : readValueNode(parent);
};

const writeProperty =
  (key: string, setting: YamlValue, layout: Layout) =>
  (indent: string): string | undefined => {
    const written = JsonTree.write(setting, {
      indent,
      layout,
    });

    return written === undefined ? undefined : `${JSON.stringify(key)}: ${written}`;
  };

const setEdit = (
  splicing: Splicing,
  edit: Extract<
    Edit,
    {
      kind: EditKind.Set;
    }
  >,
): EditSpliced => {
  const entry = findEntry(splicing.root, edit.path);
  const last = edit.path.at(-1);
  const parent = edit.path.length === 0 ? undefined : parentOf(splicing.root, edit.path);

  if (entry !== undefined && edit.path.length > 0) {
    return setValue(splicing, entry, edit.value);
  }

  return last !== undefined && 'k' in last && parent?.type === 'object'
    ? insertEntry(splicing, {
        container: parent,
        entry: writeProperty(last.k, edit.value, splicing.layout),
        index: readChildren(parent).length,
      })
    : FileText.notSpliced;
};

const findList = (splicing: Splicing, list: LeafPath): Node | undefined => {
  const entry = list.length === 0 ? splicing.root : findEntry(splicing.root, list);
  const node = entry === undefined ? undefined : readValueNode(entry);

  return node?.type === 'array' ? node : undefined;
};

const spliceItem = (
  splicing: Splicing,
  edit: Extract<
    Edit,
    {
      kind: EditKind.InsertItem | EditKind.RemoveItem;
    }
  >,
): EditSpliced => {
  const list = findList(splicing, edit.list);
  const listed = list === undefined ? undefined : readChildren(list)[edit.index];

  if (list === undefined) {
    return FileText.notSpliced;
  }

  if (edit.kind === EditKind.RemoveItem) {
    return listed === undefined ? FileText.notSpliced : removeEntry(splicing, list, listed);
  }

  return insertEntry(splicing, {
    container: list,
    entry: (indent) =>
      JsonTree.write(edit.value, {
        indent,
        layout: splicing.layout,
      }),
    index: edit.index,
  });
};

const removeKey = (splicing: Splicing, path: LeafPath): EditSpliced => {
  const entry = findEntry(splicing.root, path);
  const parent = parentOf(splicing.root, path);

  return entry === undefined || parent === undefined || path.length === 0
    ? FileText.notSpliced
    : removeEntry(splicing, parent, entry);
};

const spliceIn = (splicing: Splicing, edit: Edit): EditSpliced => {
  switch (edit.kind) {
    case EditKind.Set:
      return setEdit(splicing, edit);
    case EditKind.Remove:
      return removeKey(splicing, edit.path);
    case EditKind.InsertItem:
    case EditKind.RemoveItem:
      return spliceItem(splicing, edit);
  }
};

const JsonEntries = {
  spliceIn,
};

export { JsonEntries };
