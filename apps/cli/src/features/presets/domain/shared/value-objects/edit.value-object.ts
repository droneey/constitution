import type { YamlValue } from '@droneey/constitution-model';

import type { Segment } from './leaf-path.value-object';
import { LeafPath } from './leaf-path.value-object';

enum EditKind {
  InsertItem = 'insert-item',
  Remove = 'remove',
  RemoveItem = 'remove-item',
  Set = 'set',
}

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

enum UpdateStatus {
  Dropped = 'dropped',
  Kept = 'kept',
}

type Updated =
  | {
      readonly status: UpdateStatus.Dropped;
    }
  | {
      readonly status: UpdateStatus.Kept;
      readonly value: YamlValue;
    };

const dropped = {
  status: UpdateStatus.Dropped,
} satisfies Updated;

const keep = (kept: YamlValue): Updated => ({
  status: UpdateStatus.Kept,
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
  if ('key' in segment) {
    if (!(node instanceof Map)) {
      return node;
    }

    const updated = update(node.get(segment.key));

    if (updated.status === UpdateStatus.Dropped) {
      return new Map(node.entries().filter(([key]) => key !== segment.key));
    }

    return new Map(node).set(segment.key, updated.value);
  }

  if (!(Array.isArray(node) && 'field' in segment)) {
    return node;
  }

  const index = node.findIndex((listed) => LeafPath.checkIsKeyedMatch(listed, segment));
  const updated = update(node[index]);

  return index < 0 || updated.status !== UpdateStatus.Kept ? node : node.with(index, updated.value);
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

const readChange = (edit: Edit): Update => {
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

// Why: a file whose whole tree goes is an empty text, never no file.
const apply = (tree: YamlValue, edit: Edit): YamlValue => {
  const updated = updateAt(tree, readChange(edit));

  return updated.status === UpdateStatus.Kept ? updated.value : '';
};

const Edit = {
  apply,
  applyAll: (tree: YamlValue, edits: readonly Edit[]): YamlValue => edits.reduce(apply, tree),
  readLeaf: (edit: Edit): LeafPath =>
    edit.kind === EditKind.InsertItem || edit.kind === EditKind.RemoveItem ? edit.leaf : edit.path,
};

export { Edit, EditKind, UpdateStatus };
