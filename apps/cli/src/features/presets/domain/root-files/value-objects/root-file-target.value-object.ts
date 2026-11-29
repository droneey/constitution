import type { YamlValue } from '@droneey/constitution-model';

import { DifferenceKind } from '../../drift/value-objects';
import { Edit, EditKind, LeafPath, Tree } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';
import type { DeclinedLeaf, DeclinedLeaves } from './declined-leaves.value-object';
import { DeclinedLeaves as Declined } from './declined-leaves.value-object';
import { DroppedLeaves } from './dropped-leaves.value-object';
import type { LeafReport, ListPlace, Walk } from './target-walk.value-object';
import { TargetWalk } from './target-walk.value-object';

/**
 * What a write makes of a root file: the edits that make it, the tree they give, the leaves they change and how, and
 * the declined leaves a project edited, which stay as the project's; a file that is absent is created whole.
 */
interface RootFileTarget {
  readonly edits: readonly Edit[];
  readonly isCreated: boolean;
  readonly left: readonly LeafPath[];
  readonly reports: readonly LeafReport[];
  readonly tree: YamlValue;
}

/** What a root file holds now: absent, or its tree. */
type CurrentTree =
  | {
      readonly isPresent: false;
    }
  | {
      readonly isPresent: true;
      readonly tree: YamlValue;
    };

/** A root file's answer (its `B` with its `!default` leaves tagged), its tree now, and the leaves it may remove. */
interface TargetQuestion {
  readonly answer: YamlValue | undefined;
  readonly current: CurrentTree;
  readonly declined: DeclinedLeaves;
}

interface Placed {
  readonly current: YamlValue;
  readonly path: LeafPath;
}

const setSubtree = (
  walk: Walk,
  answer: YamlValue,
  place: {
    path: LeafPath;
    kind: DifferenceKind;
  },
): void => {
  if (AnswerLeaf.listLeaves(answer, place.path).length === 0) {
    return;
  }

  walk.edits.push({
    kind: EditKind.Set,
    path: place.path,
    value: Tree.materialize(answer),
  });
  TargetWalk.reportLeaves(walk, answer, place);
};

const checkMatches = (owned: YamlValue, listed: YamlValue): boolean => {
  const keyed = Tree.readKeyedItem(owned);

  return keyed === undefined
    ? Tree.checkIsEqual(Tree.materialize(owned), listed)
    : LeafPath.checkIsKeyedMatch(listed, AnswerLeaf.keyedSegment(keyed));
};

const ownedLeaf = (owned: YamlValue, path: LeafPath): LeafPath => {
  const keyed = Tree.readKeyedItem(owned);

  return [
    ...path,
    keyed === undefined
      ? {
          i: Tree.materialize(owned),
        }
      : AnswerLeaf.keyedSegment(keyed),
  ];
};

// Why: a missing owned listed goes right after the nearest preceding owned listed in the file, else right before the
// nearest following one, else at the start, so the books come first and the project's own items after them (V#4).
const placeOf = (ranks: readonly number[], rank: number): number => {
  const before = ranks.findLastIndex((held) => held >= 0 && held < rank);

  if (before >= 0) {
    return before + 1;
  }

  const after = ranks.findIndex((held) => held > rank);

  return Math.max(after, 0);
};

const listDroppedItems = (walk: Walk, path: LeafPath): readonly DeclinedLeaf[] =>
  Declined.list(walk.declined).filter(({ leaf }) => {
    const last = leaf.at(-1);

    return (
      leaf.length === path.length + 1 &&
      LeafPath.checkStartsWith(leaf, path) &&
      last !== undefined &&
      'i' in last
    );
  });

interface Scan {
  readonly kept: ReadonlyMap<number, number>;
  readonly misplaced: ReadonlySet<number>;
  readonly removed: ReadonlySet<number>;
}

// Why: each owned item keeps its first occurrence that keeps the books' order, and every other occurrence of an owned
// item goes, as out of order; a declined item goes where present, since it is found by its value (B2, §2 Lists).
const scanList = (walk: Walk, place: ListPlace, owned: readonly YamlValue[]): Scan => {
  const dropped = listDroppedItems(walk, place.path).filter(({ value: declined }) =>
    owned.every((each) => !checkMatches(each, declined)),
  );
  const kept = new Map<number, number>();
  const misplaced = new Set<number>();
  const removed = new Set<number>();
  let last = -1;

  for (const [index, listed] of place.current.entries()) {
    const rank = owned.findIndex((each) => checkMatches(each, listed));
    const declined = dropped.find(({ value: held }) => Tree.checkIsEqual(held, listed));

    if (rank >= 0 && !kept.has(rank) && rank > last) {
      kept.set(rank, index);
      last = rank;
    } else if (rank >= 0) {
      removed.add(index);
      misplaced.add(rank);
      TargetWalk.report(walk, DifferenceKind.Order, ownedLeaf(owned[rank], place.path));
    } else if (declined !== undefined) {
      removed.add(index);
      TargetWalk.report(walk, DifferenceKind.Declined, [
        ...place.path,
        {
          i: listed,
        },
      ]);
    }
  }

  return {
    kept,
    misplaced,
    removed,
  };
};

const insertItem = (
  walk: Walk,
  place: {
    path: LeafPath;
    index: number;
  },
  listed: YamlValue,
): void => {
  walk.edits.push({
    index: place.index,
    kind: EditKind.InsertItem,
    leaf: ownedLeaf(listed, place.path),
    list: place.path,
    value: Tree.materialize(listed),
  });
};

const visitList = (walk: Walk, place: ListPlace): void => {
  walk.lists.add(LeafPath.writeKey(place.path));

  const owned = place.answer.filter((listed) => Tree.readDefault(listed) === undefined);
  const { kept, misplaced, removed } = scanList(walk, place, owned);
  const rankAt = new Map(
    [
      ...kept,
    ].map(([rank, index]) => [
      index,
      rank,
    ]),
  );
  const ranks = place.current.flatMap((_item, index) =>
    removed.has(index)
      ? []
      : [
          rankAt.get(index) ?? -1,
        ],
  );

  TargetWalk.removeItems(walk, place, removed);

  for (const [rank, listed] of owned.entries()) {
    if (!kept.has(rank)) {
      const index = placeOf(ranks, rank);

      insertItem(
        walk,
        {
          index,
          path: place.path,
        },
        listed,
      );
      ranks.splice(index, 0, rank);
      TargetWalk.reportLeaves(
        walk,
        [
          listed,
        ],
        {
          kind: misplaced.has(rank) ? DifferenceKind.Order : DifferenceKind.Missing,
          path: place.path,
        },
      );
    }
  }

  for (const [rank, index] of kept) {
    const keyed = Tree.readKeyedItem(owned[rank]);

    if (keyed !== undefined) {
      visitNode(walk, AnswerLeaf.listFields(keyed), {
        current: place.current[index],
        path: [
          ...place.path,
          AnswerLeaf.keyedSegment(keyed),
        ],
      });
    }
  }

  for (const listed of place.answer.filter((each) => Tree.readDefault(each) !== undefined)) {
    if (!place.current.some((each) => Tree.checkIsEqual(Tree.materialize(listed), each))) {
      insertItem(
        walk,
        {
          index: ranks.length,
          path: place.path,
        },
        listed,
      );
      ranks.push(-1);
      TargetWalk.reportLeaves(
        walk,
        [
          listed,
        ],
        {
          kind: DifferenceKind.Default,
          path: place.path,
        },
      );
    }
  }
};

const visitMap = (walk: Walk, answer: ReadonlyMap<string, YamlValue>, place: Placed): void => {
  const { current, path } = place;

  if (!(current instanceof Map)) {
    setSubtree(walk, answer, {
      kind: DifferenceKind.Overwrite,
      path,
    });

    return;
  }

  for (const [key, child] of answer) {
    const childPath = [
      ...path,
      {
        k: key,
      },
    ];

    if (current.has(key)) {
      visitNode(walk, child, {
        current: current.get(key),
        path: childPath,
      });
    } else {
      setSubtree(walk, child, {
        kind: DifferenceKind.Missing,
        path: childPath,
      });
    }
  }
};

// Why: a `!default` already present is the project's; a map or a list is walked by its children; a shape the books do
// not write there is replaced whole; a scalar is set unless equal (CLI-PRESETS-DESIGN §2's table).
const visitNode = (walk: Walk, answer: YamlValue, place: Placed): void => {
  if (Tree.readDefault(answer) !== undefined) {
    return;
  }

  if (answer instanceof Map) {
    visitMap(walk, answer, place);

    return;
  }

  if (Array.isArray(answer)) {
    if (Array.isArray(place.current)) {
      visitList(walk, {
        answer,
        current: place.current,
        path: place.path,
      });
    } else {
      setSubtree(walk, answer, {
        kind: DifferenceKind.Overwrite,
        path: place.path,
      });
    }

    return;
  }

  if (!Tree.checkIsEqual(answer, place.current)) {
    setSubtree(walk, answer, {
      kind: DifferenceKind.Overwrite,
      path: place.path,
    });
  }
};

const listDistinct = (reports: readonly LeafReport[]): readonly LeafReport[] => [
  ...new Map(
    reports.map((each) => [
      `${each.kind} ${LeafPath.writeKey(each.leaf)}`,
      each,
    ]),
  ).values(),
];

const created = (answer: YamlValue | undefined): RootFileTarget => {
  const leaves = answer === undefined ? [] : AnswerLeaf.listLeaves(answer, []);

  return {
    edits: [],
    isCreated: leaves.length > 0,
    left: [],
    reports: leaves.map((leaf) => ({
      kind: leaf.isDefault ? DifferenceKind.Default : DifferenceKind.Missing,
      leaf: leaf.path,
    })),
    tree: answer === undefined ? undefined : Tree.materialize(answer),
  };
};

/**
 * Gives what a write makes of a root file, by CLI-PRESETS-DESIGN §2's table: the books' leaves set, a project's value
 * overwritten and reported, an absent `!default` written, a declined leaf removed while it holds its declined value and
 * left otherwise, the books' list items each once, in their order, before the project's own, and every other leaf kept.
 */
const target = ({ answer, current, declined }: TargetQuestion): RootFileTarget => {
  if (!current.isPresent) {
    return created(answer);
  }

  const walk: Walk = {
    declined,
    edits: [],
    lists: new Set(),
    reports: [],
  };

  if (answer !== undefined) {
    visitNode(walk, answer, {
      current: current.tree,
      path: [],
    });
  }

  const left = DroppedLeaves.dropUnowned(walk, answer ?? new Map(), current.tree);

  return {
    edits: walk.edits,
    isCreated: false,
    left,
    reports: listDistinct(walk.reports),
    tree: Edit.applyAll(current.tree, walk.edits),
  };
};

const RootFileTarget = {
  target,
};

export type { CurrentTree };
export { RootFileTarget };
