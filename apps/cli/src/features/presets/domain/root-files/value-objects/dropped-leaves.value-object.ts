import type { YamlValue } from '@droneey/constitution-model';

import { DifferenceKind } from '../../drift/value-objects';
import { EditKind, FindStatus, LeafPath, Tree } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';
import type { DeclinedLeaf } from './declined-leaves.value-object';
import type { Walk } from './target-walk.value-object';
import { TargetWalk } from './target-walk.value-object';

interface DroppedItems {
  readonly list: LeafPath;
  readonly values: readonly DeclinedLeaf[];
}

const removeDroppedItems = (walk: Walk, current: YamlValue, dropped: DroppedItems): void => {
  const found = LeafPath.find(current, dropped.list);
  // Stryker disable next-line ConditionalExpression: a missing node holds no value, so it is no list either
  const list = found.status === FindStatus.Found ? found.value : undefined;

  if (!Array.isArray(list)) {
    return;
  }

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

interface UnownedLeaf {
  readonly leaf: LeafPath;
  readonly values: readonly DeclinedLeaf[];
}

interface TreePair {
  readonly answer: YamlValue;
  readonly current: YamlValue;
}

const dropUnowned = (walk: Walk, { answer, current }: TreePair): readonly LeafPath[] => {
  const answered = new Set(
    AnswerLeaf.listLeaves(answer, []).map(({ path }) => LeafPath.writeKey(path)),
  );
  const replaced = walk.edits.filter((edit) => edit.kind === EditKind.Set).map(({ path }) => path);
  const unowned = [
    ...walk.declined,
  ].flatMap(([key, values]): readonly UnownedLeaf[] => {
    const leaf = LeafPath.readKey(key);

    return answered.has(key) ||
      replaced.some((path) =>
        LeafPath.checkStartsWith({
          path: leaf,
          start: path,
        }),
      )
      ? []
      : [
          {
            leaf,
            values,
          },
        ];
  });
  const items: UnownedLeaf[] = [];
  const left: LeafPath[] = [];

  for (const dropped of unowned) {
    const found = LeafPath.find(current, dropped.leaf);
    const held =
      found.status === FindStatus.Found
        ? dropped.values.find(({ value: declined }) => Tree.checkIsEqual(declined, found.value))
        : undefined;

    if (checkIsItem(dropped.leaf)) {
      items.push(dropped);
    } else if (held !== undefined) {
      walk.edits.push({
        kind: EditKind.Remove,
        path: dropped.leaf,
      });
      TargetWalk.report(walk, DifferenceKind.Declined, dropped.leaf);
    } else if (found.status === FindStatus.Found) {
      left.push(dropped.leaf);
    }
  }

  // Why: a list item is known by its value, so the items a list drops are removed together, by their indices.
  const lists = Map.groupBy(items, ({ leaf }) => LeafPath.writeKey(leaf.slice(0, -1)));

  for (const [listKey, dropped] of lists) {
    if (!walk.lists.has(listKey)) {
      removeDroppedItems(walk, current, {
        list: LeafPath.readKey(listKey),
        values: dropped.flatMap(({ values }) => values),
      });
    }
  }

  return left;
};

const DroppedLeaves = {
  dropUnowned,
};

export { DroppedLeaves };
