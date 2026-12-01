import type { YamlValue } from '@droneey/constitution-model';

import type { RepairedKind } from '../../drift/value-objects';
import { DifferenceKind } from '../../drift/value-objects';
import { Edit, EditKind, LeafPath, Tree } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';
import type { DeclinedLeaf, DeclinedLeaves } from './declined-leaves.value-object';
import { DeclinedLeaves as Declined } from './declined-leaves.value-object';
import { DroppedLeaves } from './dropped-leaves.value-object';
import type { LeafReport, ListPlace, Walk } from './target-walk.value-object';
import { TargetWalk } from './target-walk.value-object';

interface RootFileTarget {
  readonly edits: readonly Edit[];
  readonly isCreated: boolean;
  readonly left: readonly LeafPath[];
  readonly reports: readonly LeafReport[];
  readonly tree: YamlValue;
}

enum TreeStatus {
  Absent = 'absent',
  Present = 'present',
}

type CurrentTree =
  | {
      readonly status: TreeStatus.Absent;
    }
  | {
      readonly status: TreeStatus.Present;
      readonly tree: YamlValue;
    };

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
    kind: RepairedKind;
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

interface ListedItem {
  readonly listed: YamlValue;
  readonly owned: YamlValue;
}

const checkMatches = ({ listed, owned }: ListedItem): boolean => {
  const keyed = Tree.readKeyedItem(owned);

  return keyed === undefined
    ? Tree.checkIsEqual(Tree.materialize(owned), listed)
    : LeafPath.checkIsKeyedMatch(listed, AnswerLeaf.createKeyedSegment(keyed));
};

const findOwnedLeaf = (owned: YamlValue, path: LeafPath): LeafPath => {
  const keyed = Tree.readKeyedItem(owned);

  return [
    ...path,
    keyed === undefined
      ? {
          i: Tree.materialize(owned),
        }
      : AnswerLeaf.createKeyedSegment(keyed),
  ];
};

const findPlace = (ranks: readonly number[], rank: number): number => {
  // Stryker disable next-line EqualityOperator: a rank is placed once, so no held rank equals it
  const before = ranks.findLastIndex((held) => held >= 0 && held < rank);

  if (before >= 0) {
    return before + 1;
  }

  // Stryker disable next-line EqualityOperator: a rank is placed once, so no held rank equals it
  const after = ranks.findIndex((held) => held > rank);

  return Math.max(after, 0);
};

const listDroppedItems = (walk: Walk, path: LeafPath): readonly DeclinedLeaf[] =>
  Declined.list(walk.declined).filter(({ leaf }) => {
    const last = leaf.at(-1);

    return (
      last !== undefined &&
      'i' in last &&
      leaf.length === path.length + 1 &&
      LeafPath.checkStartsWith({
        path: leaf,
        start: path,
      })
    );
  });

interface Scan {
  readonly kept: ReadonlyMap<number, number>;
  readonly misplaced: ReadonlySet<number>;
  readonly removed: ReadonlySet<number>;
}

const scanList = (walk: Walk, place: ListPlace, owned: readonly YamlValue[]): Scan => {
  const dropped = listDroppedItems(walk, place.path);
  const kept = new Map<number, number>();
  const misplaced = new Set<number>();
  const removed = new Set<number>();
  let last = -1;

  for (const [index, listed] of place.current.entries()) {
    const ranks = owned.flatMap((each, held) =>
      checkMatches({
        listed,
        owned: each,
      })
        ? [
            held,
          ]
        : [],
    );
    const floor = last;
    const next = ranks.find((held) => held > floor);
    const [rank = -1] = ranks;
    const declined = dropped.find(({ value: held }) => Tree.checkIsEqual(held, listed));

    if (next !== undefined) {
      kept.set(next, index);
      last = next;
    } else if (rank >= 0) {
      removed.add(index);
      misplaced.add(rank);
      TargetWalk.report(walk, DifferenceKind.Order, findOwnedLeaf(owned[rank], place.path));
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
    leaf: findOwnedLeaf(listed, place.path),
    list: place.path,
    value: Tree.materialize(listed),
  });
};

const visitList = (walk: Walk, place: ListPlace): void => {
  walk.lists.add(LeafPath.writeKey(place.path));

  const { kept, misplaced, removed } = scanList(walk, place, place.answer);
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

  for (const [rank, listed] of place.answer.entries()) {
    if (!kept.has(rank)) {
      const index = findPlace(ranks, rank);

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
    const keyed = Tree.readKeyedItem(place.answer[rank]);

    if (keyed !== undefined) {
      visitNode(walk, AnswerLeaf.listFields(keyed), {
        current: place.current[index],
        path: [
          ...place.path,
          AnswerLeaf.createKeyedSegment(keyed),
        ],
      });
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

const visitNode = (walk: Walk, answer: YamlValue, place: Placed): void => {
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

const createTarget = (answer: YamlValue | undefined): RootFileTarget => {
  const leaves = answer === undefined ? [] : AnswerLeaf.listLeaves(answer, []);

  return {
    edits: [],
    isCreated: leaves.length > 0,
    left: [],
    reports: leaves.map((leaf) => ({
      kind: DifferenceKind.Missing,
      leaf: leaf.path,
    })),
    tree: Tree.materialize(answer),
  };
};

const decideTarget = ({ answer, current, declined }: TargetQuestion): RootFileTarget => {
  if (current.status === TreeStatus.Absent) {
    return createTarget(answer);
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

  const left = DroppedLeaves.dropUnowned(walk, {
    answer: answer ?? new Map(),
    current: current.tree,
  });

  return {
    edits: walk.edits,
    isCreated: false,
    left,
    reports: listDistinct(walk.reports),
    tree: Edit.applyAll(current.tree, walk.edits),
  };
};

const RootFileTarget = {
  decideTarget,
};

export type { CurrentTree };
export { RootFileTarget, TreeStatus };
