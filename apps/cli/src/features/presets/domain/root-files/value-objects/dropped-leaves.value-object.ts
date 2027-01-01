import type { YamlMap, YamlValue } from '@droneey/constitution-model';

import { DifferenceKind } from '../../drift/value-objects';
import type { KeyedSegment } from '../../shared/value-objects';
import { Edit, EditKind, FindStatus, LeafPath, Tree } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';
import type { DeclinedLeaf } from './declined-leaves.value-object';
import type { Walk } from './target-walk.value-object';
import { TargetWalk } from './target-walk.value-object';

interface ListDrop {
  readonly list: LeafPath;
  readonly values: DeclinedLeaf[];
}

const removeDroppedItems = (walk: Walk, current: YamlValue, dropped: ListDrop): void => {
  const list = LeafPath.findValue(current, dropped.list);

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
        item: list[index],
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

// Why: a keyed item no book answers any more was written whole by the books that declined it,
// so it goes whole.
const findDroppedItem = (
  leaf: LeafPath,
  answeredPrefixes: ReadonlySet<string>,
): Omit<DroppedItem, 'leaves'> | undefined =>
  leaf.flatMap((segment, at) =>
    'field' in segment && !answeredPrefixes.has(LeafPath.writeKey(leaf.slice(0, at + 1)))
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
  const fields = new Map(listed.entries().filter(([key]) => key !== segment.field));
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
    fields.keys().every((key) =>
      leaves.some(({ leaf }) =>
        LeafPath.checkStartsWith({
          path: leaf,
          start: [
            ...itemPath,
            {
              key,
            },
          ],
        }),
      ),
    )
  );
};

const dropItem = (walk: Walk, current: YamlValue, dropped: DroppedItem): void => {
  const path = dropped.itemPath.slice(0, -1);
  const list = LeafPath.findValue(Edit.applyAll(current, walk.edits), path);

  if (!Array.isArray(list)) {
    return;
  }

  const index = list.findIndex((listed) => LeafPath.checkIsKeyedMatch(listed, dropped.segment));
  const listed = list[index];

  if (!(listed instanceof Map)) {
    return;
  }

  if (!checkHoldsWritten(listed, dropped)) {
    walk.left.push(dropped.itemPath);

    return;
  }

  // Why: a list the books wrote for this item alone goes with it,
  // as an array of tables holds no empty list.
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
};

interface LeafDrop {
  readonly dropped: UnownedLeaf;
  readonly items: UnownedLeaf[];
}

const dropLeaf = (walk: Walk, current: YamlValue, { dropped, items }: LeafDrop): void => {
  const found = LeafPath.find(current, dropped.leaf);
  const held =
    found.status === FindStatus.Found
      ? dropped.values.find(({ value: declined }) => Tree.checkIsEqual(declined, found.value))
      : undefined;

  if (LeafPath.checkIsItem(dropped.leaf)) {
    items.push(dropped);
  } else if (held !== undefined) {
    walk.edits.push({
      kind: EditKind.Remove,
      path: dropped.leaf,
    });
    TargetWalk.report(walk, DifferenceKind.Declined, dropped.leaf);
  } else if (found.status === FindStatus.Found) {
    walk.left.push(dropped.leaf);
  }
};

interface TreePair {
  readonly answer: YamlValue;
  readonly current: YamlValue;
}

const dropUnowned = (walk: Walk, { answer, current }: TreePair): void => {
  const answered = new Set(
    AnswerLeaf.listLeaves(answer, []).map(({ path }) => LeafPath.writeKey(path)),
  );
  const answeredPrefixes = listAnsweredPrefixes(answer);
  const replaced = walk.edits.filter((edit) => edit.kind === EditKind.Set).map(({ path }) => path);
  const unowned = walk.declined
    .values()
    .flatMap((values) =>
      values.slice(0, 1).map(({ leaf }) => ({
        leaf,
        values,
      })),
    )
    .filter(
      ({ leaf }) =>
        !(
          answered.has(LeafPath.writeKey(leaf)) ||
          replaced.some((path) =>
            LeafPath.checkStartsWith({
              path: leaf,
              start: path,
            }),
          )
        ),
    );
  const items: UnownedLeaf[] = [];
  const droppedItems = new Map<string, DroppedItem>();

  for (const dropped of unowned) {
    const place = findDroppedItem(dropped.leaf, answeredPrefixes);

    if (place === undefined) {
      dropLeaf(walk, current, {
        dropped,
        items,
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

  // Why: a list item is known by its value, so the items a list drops are removed together,
  // by their indices.
  const lists = new Map<string, ListDrop>();

  for (const { leaf, values } of items) {
    const list = leaf.slice(0, -1);

    lists
      .getOrInsertComputed(LeafPath.writeKey(list), () => ({
        list,
        // Stryker disable next-line ArrayDeclaration: a stray item holds no value, so nothing on a list equals it
        values: [],
      }))
      .values.push(...values);
  }

  for (const [key, dropped] of lists) {
    if (!walk.lists.has(key)) {
      removeDroppedItems(walk, current, dropped);
    }
  }

  for (const dropped of droppedItems.values()) {
    dropItem(walk, current, dropped);
  }
};

const DroppedLeaves = {
  dropUnowned,
};

export { DroppedLeaves };
