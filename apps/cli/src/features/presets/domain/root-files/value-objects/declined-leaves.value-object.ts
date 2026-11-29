import type { YamlValue } from '@droneey/constitution-model';

import type { LeafPath } from '../../shared/value-objects';
import { LeafPath as Leaves } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';

/** A leaf an `off` rule declines, which a write removes from a root file while it holds `value`. */
interface DeclinedLeaf {
  readonly leaf: LeafPath;
  readonly value: YamlValue;
}

/** The leaves a write may remove from a root file, by the key of each leaf's path. */
type DeclinedLeaves = ReadonlyMap<string, readonly DeclinedLeaf[]>;

/** What tells the leaves a write may remove: the books' leaves now, and with no rule `off`. */
interface DeclinedQuestion {
  readonly answer: YamlValue | undefined;
  readonly declined: YamlValue | undefined;
}

// Why: `X \ (B ∪ D)` goes while it holds `X(l)`, a `!default` of `X` never; nothing else is ever removed, since what
// the inputs do not explain is the project's (CLI-PRESETS-DESIGN §1, §2).
const of = ({ answer, declined }: DeclinedQuestion): DeclinedLeaves => {
  const owned = new Set(
    (answer === undefined ? [] : AnswerLeaf.listLeaves(answer, [])).map(({ path }) =>
      Leaves.writeKey(path),
    ),
  );

  return Map.groupBy(
    (declined === undefined ? [] : AnswerLeaf.listLeaves(declined, []))
      .filter((leaf) => !(leaf.isDefault || owned.has(Leaves.writeKey(leaf.path))))
      .map(({ path, value: declinedValue }) => ({
        leaf: path,
        value: declinedValue,
      })),
    ({ leaf }) => Leaves.writeKey(leaf),
  );
};

/** Lists every leaf a write may remove, with the value it is removed at. */
const list = (leaves: DeclinedLeaves): readonly DeclinedLeaf[] =>
  [
    ...leaves.values(),
  ].flat();

const DeclinedLeaves = {
  list,
  of,
};

export type { DeclinedLeaf };
export { DeclinedLeaves };
