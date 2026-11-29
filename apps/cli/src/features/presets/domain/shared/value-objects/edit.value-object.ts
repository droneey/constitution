import type { YamlValue } from '@droneey/constitution-model';

import type { Segment } from './leaf-path.value-object';
import { LeafPath } from './leaf-path.value-object';

/** What an edit does to a file's tree, each member's value its name. */
enum EditKind {
  InsertItem = 'insert-item',
  Remove = 'remove',
  RemoveItem = 'remove-item',
  Set = 'set',
}

/**
 * One change to a root file, by its leaves: a value set at a path whose parent holds it, a key or a keyed item's field
 * removed, or a list item inserted or removed at its index, with the leaf it is reported by.
 */
type Edit =
  | {
      readonly index: number;
      readonly kind: EditKind.InsertItem;
      readonly leaf: LeafPath;
      readonly list: LeafPath;
      readonly value: YamlValue;
    }
  | {
      readonly index: number;
      readonly kind: EditKind.RemoveItem;
      readonly leaf: LeafPath;
      readonly list: LeafPath;
    }
  | {
      readonly kind: EditKind.Remove;
      readonly path: LeafPath;
    }
  | {
      readonly kind: EditKind.Set;
      readonly path: LeafPath;
      readonly value: YamlValue;
    };

/** A node an update keeps, with its new value, or drops. */
type Updated =
  | {
      readonly isKept: false;
    }
  | {
      readonly isKept: true;
      readonly value: YamlValue;
    };

const dropped: Updated = {
  isKept: false,
};

const keep = (kept: YamlValue): Updated => ({
  isKept: true,
  value: kept,
});

interface Update {
  readonly change: (node: YamlValue) => Updated;
  readonly path: LeafPath;
}

const updateChild = (
  node: YamlValue,
  segment: Segment,
  update: (child: YamlValue) => Updated,
): YamlValue => {
  if ('k' in segment) {
    if (!(node instanceof Map)) {
      return node;
    }

    const updated = update(node.get(segment.k));
    const entries = [
      ...node,
    ].filter(([key]) => key !== segment.k || updated.isKept);

    return new Map(
      updated.isKept && !node.has(segment.k)
        ? [
            ...entries,
            [
              segment.k,
              updated.value,
            ],
          ]
        : entries.map(([key, child]) => [
            key,
            key === segment.k && updated.isKept ? updated.value : child,
          ]),
    );
  }

  if (!(Array.isArray(node) && 'f' in segment)) {
    return node;
  }

  const index = node.findIndex((listed) => LeafPath.checkIsKeyedMatch(listed, segment));
  const updated = update(node[index]);

  return index < 0 || !updated.isKept ? node : node.with(index, updated.value);
};

const updateAt = (node: YamlValue, { change, path }: Update): Updated => {
  const [segment, ...rest] = path;

  return segment === undefined
    ? change(node)
    : keep(
        updateChild(node, segment, (child) =>
          updateAt(child, {
            change,
            path: rest,
          }),
        ),
      );
};

const changeList =
  (change: (list: readonly YamlValue[]) => readonly YamlValue[]) =>
  (node: YamlValue): Updated =>
    keep(Array.isArray(node) ? change(node) : node);

const changeOf = (edit: Edit): Update => {
  switch (edit.kind) {
    case EditKind.Set:
      return {
        change: () => keep(edit.value),
        path: edit.path,
      };
    case EditKind.Remove:
      return {
        change: () => dropped,
        path: edit.path,
      };
    case EditKind.InsertItem:
      return {
        change: changeList((list) => list.toSpliced(edit.index, 0, edit.value)),
        path: edit.list,
      };
    case EditKind.RemoveItem:
      return {
        change: changeList((list) => list.toSpliced(edit.index, 1)),
        path: edit.list,
      };
  }
};

// Why: a removed whole text leaves an empty file, never no file.
const apply = (tree: YamlValue, edit: Edit): YamlValue => {
  const updated = updateAt(tree, changeOf(edit));

  return updated.isKept ? updated.value : '';
};

const Edit = {
  apply,
  applyAll: (tree: YamlValue, edits: readonly Edit[]): YamlValue => edits.reduce(apply, tree),
  // Why: an edit that cannot be spliced is reported by the leaf it changes.
  leafOf: (edit: Edit): LeafPath =>
    edit.kind === EditKind.InsertItem || edit.kind === EditKind.RemoveItem ? edit.leaf : edit.path,
};

export { Edit, EditKind };
