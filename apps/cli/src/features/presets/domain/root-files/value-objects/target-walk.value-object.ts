import type { YamlValue } from '@droneey/constitution-model';

import type { RepairedKind } from '../../drift/value-objects';
import type { Edit, LeafPath } from '../../shared/value-objects';
import { EditKind } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';
import type { DeclinedLeaves } from './declined-leaves.value-object';

interface LeafReport {
  readonly kind: RepairedKind;
  readonly leaf: LeafPath;
}

interface Walk {
  readonly declined: DeclinedLeaves;
  readonly edits: Edit[];
  readonly left: LeafPath[];
  readonly lists: Set<string>;
  readonly reports: LeafReport[];
}

interface ListPlace {
  readonly answer: readonly YamlValue[];
  readonly current: readonly YamlValue[];
  readonly path: LeafPath;
}

const report = (walk: Walk, kind: RepairedKind, leaf: LeafPath): void => {
  walk.reports.push({
    kind,
    leaf,
  });
};

const reportLeaves = (
  walk: Walk,
  answer: YamlValue,
  place: {
    path: LeafPath;
    kind: RepairedKind;
  },
): void => {
  for (const leaf of AnswerLeaf.listLeaves(answer, place.path)) {
    report(walk, place.kind, leaf.path);
  }
};

const removeItems = (
  walk: Walk,
  place: Omit<ListPlace, 'answer'>,
  removed: ReadonlySet<number>,
): void => {
  for (const index of [
    ...removed,
  ].toSorted((left, right) => right - left)) {
    walk.edits.push({
      index,
      kind: EditKind.RemoveItem,
      leaf: [
        ...place.path,
        {
          item: place.current[index],
        },
      ],
      list: place.path,
    });
  }
};

const TargetWalk = {
  removeItems,
  report,
  reportLeaves,
};

export type { LeafReport, ListPlace, Walk };
export { TargetWalk };
