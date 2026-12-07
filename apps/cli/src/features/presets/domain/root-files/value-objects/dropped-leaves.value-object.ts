import type { YamlMap, YamlValue } from '@droneey/constitution-model';

import { DifferenceKind } from '../../drift/value-objects';
import type { KeyedSegment } from '../../shared/value-objects';
import { Edit, EditKind, FindStatus, LeafPath, Tree } from '../../shared/value-objects';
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

interface DroppedItem {
  readonly itemPath: LeafPath;
  readonly leaves: readonly UnownedLeaf[];
  readonly segment: KeyedSegment;
}

const listAnsweredPrefixes = (answer: YamlValue): ReadonlySet<string> =>
  new Set(
    AnswerLeaf.listLeaves(answer, []).flatMap(({ path }) =>
      path.map((_segment, at) => LeafPath.writeKey(path.slice(0, at))),
    ),
  );

// Why: a keyed item no book answers any more was written whole by the books that declined it, so it goes whole.
const findDroppedItem = (
  leaf: LeafPath,
  answeredPrefixes: ReadonlySet<string>,
): Omit<DroppedItem, 'leaves'> | undefined =>
  leaf.flatMap((segment, at) =>
    'f' in segment && !answeredPrefixes.has(LeafPath.writeKey(leaf.slice(0, at + 1)))
      ? [
          {
            itemPath: leaf.slice(0, at + 1),
            segment,
          },
        ]
      : [],
  )[0];

const checkHoldsWritten = (
  listed: YamlMap,
  { itemPath, leaves, segment }: DroppedItem,
): boolean => {
  const fields = new Map(
    [
      ...listed,
    ].filter(([key]) => key !== segment.f),
  );
  const held = AnswerLeaf.listLeaves(fields, itemPath);
  const written = new Map(
    leaves.map(({ leaf, values }) => [
      LeafPath.writeKey(leaf),
      values,
    ]),
  );

  return (
    held.length === written.size &&
    held.every(
      ({ path, value: heldValue }) =>
        written
          .get(LeafPath.writeKey(path))
          ?.some(({ value: declined }) => Tree.checkIsEqual(declined, heldValue)) === true,
    ) &&
    [
      ...fields.keys(),
    ].every((key) =>
      leaves.some(({ leaf }) =>
        LeafPath.checkStartsWith({
          path: leaf,
          start: [
            ...itemPath,
            {
              k: key,
            },
          ],
        }),
      ),
    )
  );
};

const dropItem = (walk: Walk, current: YamlValue, dropped: DroppedItem): readonly LeafPath[] => {
  const edited = Edit.applyAll(current, walk.edits);
  const path = dropped.itemPath.slice(0, -1);
  const found = LeafPath.find(edited, path);
  // Stryker disable next-line ConditionalExpression: a missing node holds no value, so it is no list either
  const list = found.status === FindStatus.Found ? found.value : undefined;

  if (!Array.isArray(list)) {
    return [];
  }

  const index = list.findIndex((listed) => LeafPath.checkIsKeyedMatch(listed, dropped.segment));
  const listed = list[index];

  if (!(listed instanceof Map)) {
    return [];
  }

  if (!checkHoldsWritten(listed, dropped)) {
    return [
      dropped.itemPath,
    ];
  }

  // Why: a list the books wrote for this item alone goes with it, as an array of tables holds no empty list.
  if (list.length === 1 && path.length > 0) {
    walk.edits.push({
      kind: EditKind.Remove,
      path,
    });
  } else {
    TargetWalk.removeItems(
      walk,
      {
        current: list,
        path,
      },
      new Set([
        index,
      ]),
    );
  }

  TargetWalk.report(walk, DifferenceKind.Declined, dropped.itemPath);

  return [];
};

interface LeafDrop {
  readonly dropped: UnownedLeaf;
  readonly items: UnownedLeaf[];
  readonly left: LeafPath[];
}

const dropLeaf = (walk: Walk, current: YamlValue, { dropped, items, left }: LeafDrop): void => {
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
};

interface TreePair {
  readonly answer: YamlValue;
  readonly current: YamlValue;
}

const dropUnowned = (walk: Walk, { answer, current }: TreePair): readonly LeafPath[] => {
  const answered = new Set(
    AnswerLeaf.listLeaves(answer, []).map(({ path }) => LeafPath.writeKey(path)),
  );
  const answeredPrefixes = listAnsweredPrefixes(answer);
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
  const droppedItems = new Map<string, DroppedItem>();

  for (const dropped of unowned) {
    const place = findDroppedItem(dropped.leaf, answeredPrefixes);

    if (place === undefined) {
      dropLeaf(walk, current, {
        dropped,
        items,
        left,
      });
    } else {
      const key = LeafPath.writeKey(place.itemPath);

      droppedItems.set(key, {
        ...place,
        leaves: [
          ...(droppedItems.get(key)?.leaves ?? []),
          dropped,
        ],
      });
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

  for (const dropped of droppedItems.values()) {
    left.push(...dropItem(walk, current, dropped));
  }

  return left;
};

const DroppedLeaves = {
  dropUnowned,
};

export { DroppedLeaves };
