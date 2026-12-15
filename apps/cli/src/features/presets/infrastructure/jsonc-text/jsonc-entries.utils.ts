import type { YamlValue } from '@droneey/constitution-model';
import type { Node } from 'jsonc-parser';

import type { Edit, LeafPath } from '../../domain/shared/value-objects';
import { EditKind, Tree } from '../../domain/shared/value-objects';
import type { EditSpliced, Span } from '../../domain/splice/value-objects';
import { FileText, TextLines } from '../../domain/splice/value-objects';
import type { Layout } from './jsonc-tree.utils';
import { JsonTree } from './jsonc-tree.utils';

const checkIsAloneBefore = (text: string, offset: number): boolean =>
  text.slice(TextLines.findLineStart(text, offset), offset).trim() === '';

const readIndent = (text: string, offset: number): string =>
  text.slice(TextLines.findLineStart(text, offset), offset).replaceAll(/\S.*/g, '');

const findNext = (text: string, from: number): number =>
  text.length - text.slice(from).trimStart().length;

const findNodeEnd = (node: Node): number => node.offset + node.length;

const { readChildren, readKey, readValueNode } = JsonTree;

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

const findEntry = (root: Node | undefined, path: LeafPath): Node | undefined =>
  path.reduce<Node | undefined>(
    (node, segment) => (node === undefined ? undefined : stepTo(readValueNode(node), segment)),
    root,
  );

interface Splicing {
  readonly layout: Layout;
  readonly root: Node | undefined;
  readonly text: string;
}

const createSpliced = (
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
    : createSpliced(splicing, [
        {
          end: findNodeEnd(node),
          start: node.offset,
          text: written,
        },
      ]);
};

interface NewEntry {
  readonly container: Node;
  readonly entry: (indent: string) => string | undefined;
}

const insertIntoEmpty = (splicing: Splicing, added: NewEntry): EditSpliced => {
  const { lineEnd, unit } = splicing.layout;
  const { container } = added;
  const outer = readIndent(splicing.text, container.offset);
  const interior = splicing.text.slice(container.offset + 1, findNodeEnd(container) - 1);
  const closing = findNodeEnd(container) - 1;
  const entry = added.entry(`${outer}${unit}`);

  if (
    entry === undefined ||
    JsonTree.checkHoldsComment(splicing.text, {
      end: closing,
      start: container.offset + 1,
    })
  ) {
    return FileText.notSpliced;
  }

  if (!interior.includes('\n')) {
    return createSpliced(splicing, [
      {
        end: closing,
        start: container.offset + 1,
        text: `${lineEnd}${outer}${unit}${entry}${lineEnd}${outer}`,
      },
    ]);
  }

  return createSpliced(splicing, [
    {
      end: TextLines.findLineStart(splicing.text, closing),
      start: TextLines.findLineStart(splicing.text, closing),
      text: `${outer}${unit}${entry}${lineEnd}`,
    },
  ]);
};

interface LineAt {
  readonly container: Node;
  readonly offset: number;
}

const findLineBreak = ({ layout, text }: Splicing, at: LineAt): number => {
  const lineEnd = TextLines.findLineEnd(text, at.offset);

  return Math.min(
    lineEnd - (text[lineEnd - 1] === '\n' ? layout.lineEnd.length : 0),
    findNodeEnd(at.container) - 1,
  );
};

// Why: a trailing comma stays the file's own style, so the new entry goes after it,
// on its own line where its sibling is on its, and takes a comma of its own.
const insertAfterComma = (
  splicing: Splicing,
  after: {
    readonly comma: number;
    readonly container: Node;
    readonly isOwnLine: boolean;
    readonly text: string;
  },
): EditSpliced => {
  const at = after.isOwnLine
    ? findLineBreak(splicing, {
        container: after.container,
        offset: after.comma,
      })
    : after.comma + 1;

  return createSpliced(splicing, [
    {
      end: at,
      start: at,
      text: after.text,
    },
  ]);
};

const insertEntry = (splicing: Splicing, added: NewEntry): EditSpliced => {
  const { text } = splicing;
  const last = readChildren(added.container).at(-1);

  if (last === undefined) {
    return insertIntoEmpty(splicing, added);
  }

  const isOwnLine = checkIsAloneBefore(text, last.offset);
  const indent = readIndent(text, last.offset);
  const entry = added.entry(indent);
  const gap = isOwnLine ? `${splicing.layout.lineEnd}${indent}` : ' ';

  if (entry === undefined) {
    return FileText.notSpliced;
  }

  const afterLast = findNext(text, findNodeEnd(last));
  const lineEnd = TextLines.findLineEnd(text, findNodeEnd(last));
  const hasComment = JsonTree.checkHoldsComment(text, {
    end: lineEnd,
    start: findNodeEnd(last),
  });

  if (text[afterLast] === ',') {
    return insertAfterComma(splicing, {
      comma: afterLast,
      container: added.container,
      isOwnLine,
      text: `${gap}${entry},`,
    });
  }

  const lineBreak = findLineBreak(splicing, {
    container: added.container,
    offset: findNodeEnd(last),
  });

  return isOwnLine && hasComment
    ? createSpliced(splicing, [
        {
          end: findNodeEnd(last),
          start: findNodeEnd(last),
          text: ',',
        },
        {
          end: lineBreak,
          start: lineBreak,
          text: `${gap}${entry}`,
        },
      ])
    : createSpliced(splicing, [
        {
          end: findNodeEnd(last),
          start: findNodeEnd(last),
          text: `,${gap}${entry}`,
        },
      ]);
};

const findComma = (text: string, from: number): number | undefined => {
  const at = findNext(text, from);

  return text[at] === ',' ? at : undefined;
};

const takeLine = (text: string, span: Span): Span => {
  const lineEnd = TextLines.findLineEnd(text, span.end);
  const isLineRest = text.slice(span.end, lineEnd).trim() === '';
  const rest = text.slice(span.end);
  const blanks = rest.length - rest.replace(/^[ \t]+/, '').length;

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
  spans.some((span) => JsonTree.checkHoldsComment(splicing.text, span))
    ? FileText.notSpliced
    : createSpliced(
        splicing,
        spans.map((span) => ({
          ...span,
          text: '',
        })),
      );

interface HeldEntry {
  readonly container: Node;
  readonly entry: Node;
}

const removeEntry = (splicing: Splicing, { container, entry }: HeldEntry): EditSpliced => {
  const { text } = splicing;
  const siblings = readChildren(container);
  const index = siblings.indexOf(entry);
  const previous = siblings[index - 1];
  const comma = findComma(text, findNodeEnd(entry));
  const own = takeLine(text, {
    end: comma === undefined ? findNodeEnd(entry) : comma + 1,
    start: entry.offset,
  });

  if (index < siblings.length - 1 || previous === undefined) {
    return removeSpan(splicing, [
      own,
    ]);
  }

  const previousComma = findComma(text, findNodeEnd(previous)) ?? findNodeEnd(previous);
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

const findParent = (root: Node | undefined, path: LeafPath): Node | undefined => {
  const parent = findEntry(root, path.slice(0, -1));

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
  const parent = findParent(splicing.root, edit.path);

  if (entry !== undefined && edit.path.length > 0) {
    return setValue(splicing, entry, edit.value);
  }

  return last !== undefined && 'k' in last && parent?.type === 'object'
    ? insertEntry(splicing, {
        container: parent,
        entry: writeProperty(last.k, edit.value, splicing.layout),
      })
    : FileText.notSpliced;
};

const findList = (splicing: Splicing, list: LeafPath): Node | undefined => {
  const entry = findEntry(splicing.root, list);
  const node = entry === undefined ? undefined : readValueNode(entry);

  return node?.type === 'array' ? node : undefined;
};

// Why: keeping each comment beside its item would take a comment parser for each format,
// so a list the books edit is written again whole, one item a line, without the comments
// among its items; a comment after `[` speaks of the whole list and stays.
const replaceItems = (
  splicing: Splicing,
  list: Node,
  change: (items: readonly string[], indent: string) => readonly string[] | undefined,
): EditSpliced => {
  const { text } = splicing;
  const { lineEnd, unit } = splicing.layout;
  const indent = readIndent(text, list.offset);
  const items = change(
    readChildren(list).map((child) => text.slice(child.offset, findNodeEnd(child))),
    `${indent}${unit}`,
  );
  const rest = text
    .slice(list.offset + 1, TextLines.findLineEnd(text, list.offset))
    .replace(/\r?\n/, '');
  const comment = rest.trim();
  const isComment =
    comment.startsWith('//') ||
    (comment.startsWith('/*') && comment.indexOf('*/', 2) === comment.length - 2);
  const opening = isComment ? rest : '';

  return items === undefined
    ? FileText.notSpliced
    : createSpliced(splicing, [
        {
          end: findNodeEnd(list),
          start: list.offset,
          text:
            items.length === 0 && opening === ''
              ? '[]'
              : `[${opening}${items.map((each) => `${lineEnd}${indent}${unit}${each}`).join(',')}${lineEnd}${indent}]`,
        },
      ]);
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

  if (list === undefined) {
    return FileText.notSpliced;
  }

  return edit.kind === EditKind.RemoveItem
    ? replaceItems(splicing, list, (items) =>
        edit.index < items.length ? items.toSpliced(edit.index, 1) : undefined,
      )
    : replaceItems(splicing, list, (items, indent) => {
        const written = JsonTree.write(edit.value, {
          indent,
          layout: splicing.layout,
        });

        return written === undefined ? undefined : items.toSpliced(edit.index, 0, written);
      });
};

const removeKey = (splicing: Splicing, path: LeafPath): EditSpliced => {
  const entry = findEntry(splicing.root, path);
  const parent = findParent(splicing.root, path);

  return entry === undefined ||
    // Stryker disable next-line ConditionalExpression: an entry found has its parent found too, the path to it a part of its own
    parent === undefined ||
    path.length === 0
    ? FileText.notSpliced
    : removeEntry(splicing, {
        container: parent,
        entry,
      });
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
