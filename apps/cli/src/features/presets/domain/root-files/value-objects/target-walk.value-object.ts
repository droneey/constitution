import type { YamlValue } from '@droneey/constitution-model';

import { DifferenceKind } from '../../drift/value-objects';
import type { Edit, LeafPath } from '../../shared/value-objects';
import { EditKind } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';
import type { DeclinedLeaves } from './declined-leaves.value-object';

/** A leaf a write would change in a root file, and how it differs now. */
interface LeafReport {
  readonly kind: DifferenceKind;
  readonly leaf: LeafPath;
}

/** A target's walk over a root file: the leaves it may remove, and the edits, reports and lists it has made so far. */
interface Walk {
  readonly declined: DeclinedLeaves;
  readonly edits: Edit[];
  readonly lists: Set<string>;
  readonly reports: LeafReport[];
}

/** A list the walk reaches: the books' items, the file's items, and its path. */
interface ListPlace {
  readonly answer: readonly YamlValue[];
  readonly current: readonly YamlValue[];
  readonly path: LeafPath;
}

const report = (walk: Walk, kind: DifferenceKind, leaf: LeafPath): void => {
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
    kind: DifferenceKind;
  },
): void => {
  for (const leaf of AnswerLeaf.listLeaves(answer, place.path)) {
    report(walk, leaf.isDefault ? DifferenceKind.Default : place.kind, leaf.path);
  }
};

const removeItems = (walk: Walk, place: ListPlace, removed: ReadonlySet<number>): void => {
  for (const index of [
    ...removed,
  ].toSorted((left, right) => right - left)) {
    walk.edits.push({
      index,
      kind: EditKind.RemoveItem,
      leaf: [
        ...place.path,
        {
          i: place.current[index],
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
