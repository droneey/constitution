import type { YamlValue } from '@droneey/constitution-model';

import { DifferenceKind } from '../../drift/value-objects';
import { EditKind, LeafPath, Tree } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';
import type { DeclinedLeaf } from './declined-leaves.value-object';
import type { Walk } from './target-walk.value-object';
import { TargetWalk } from './target-walk.value-object';

interface DroppedItems {
  readonly list: LeafPath;
  readonly values: DeclinedLeaf[];
}

const removeDroppedItems = (walk: Walk, current: YamlValue, dropped: DroppedItems): void => {
  const found = LeafPath.find(current, dropped.list);
  const list = found.isFound && Array.isArray(found.value) ? found.value : [];
  const removed = new Set(
    list.flatMap((listed, index) =>
      dropped.values.some(({ value: declined }) => Tree.checkIsEqual(declined, listed))
        ? [
            index,
          ]
        : [],
    ),
  );

  for (const index of removed) {
    TargetWalk.report(walk, DifferenceKind.Declined, [
      ...dropped.list,
      {
        i: list[index],
      },
    ]);
  }

  TargetWalk.removeItems(
    walk,
    {
      answer: [],
      current: list,
      path: dropped.list,
    },
    removed,
  );
};

const checkIsItem = (leaf: LeafPath): boolean => {
  const last = leaf.at(-1);

  return last !== undefined && 'i' in last;
};

// Why: a list item is known by its value, so the items a list drops are removed together, by their indices.
const collectItems = (
  items: Map<string, DroppedItems>,
  dropped: {
    readonly leaf: LeafPath;
    readonly values: readonly DeclinedLeaf[];
  },
): void => {
  const list = dropped.leaf.slice(0, -1);
  const listKey = LeafPath.writeKey(list);
  const held = items.get(listKey) ?? {
    list,
    values: [],
  };

  held.values.push(...dropped.values);

  items.set(listKey, held);
};

// Why: a declined leaf goes only while it still holds its declined value; otherwise it stays, the project's, and is
// reported `left` (CLI-PRESETS-DESIGN §2, invariant 12).
const dropUnowned = (walk: Walk, answer: YamlValue, current: YamlValue): readonly LeafPath[] => {
  const answered = new Set(
    AnswerLeaf.listLeaves(answer, []).map(({ path }) => LeafPath.writeKey(path)),
  );
  const replaced = walk.edits.flatMap((edit) =>
    edit.kind === EditKind.Set
      ? [
          edit.path,
        ]
      : [],
  );
  const unowned = [
    ...walk.declined,
  ].flatMap(([key, values]) => {
    const leaf = LeafPath.readKey(key);

    return answered.has(key) || replaced.some((path) => LeafPath.checkStartsWith(leaf, path))
      ? []
      : [
          {
            leaf,
            values,
          },
        ];
  });
  const items = new Map<string, DroppedItems>();
  const left: LeafPath[] = [];

  for (const dropped of unowned) {
    const found = LeafPath.find(current, dropped.leaf);
    const held = found.isFound
      ? dropped.values.find(({ value: declined }) => Tree.checkIsEqual(declined, found.value))
      : undefined;

    if (checkIsItem(dropped.leaf)) {
      collectItems(items, dropped);
    } else if (held !== undefined) {
      walk.edits.push({
        kind: EditKind.Remove,
        path: dropped.leaf,
      });
      TargetWalk.report(walk, DifferenceKind.Declined, dropped.leaf);
    } else if (found.isFound) {
      left.push(dropped.leaf);
    }
  }

  for (const [listKey, dropped] of items) {
    if (!walk.lists.has(listKey)) {
      removeDroppedItems(walk, current, dropped);
    }
  }

  return left;
};

const DroppedLeaves = {
  dropUnowned,
};

export { DroppedLeaves };
