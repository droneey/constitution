import type { YamlValue } from '@droneey/constitution-model';

import type { LeafPath } from '../../shared/value-objects';
import { LeafPath as Leaves } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';

interface DeclinedLeaf {
  readonly leaf: LeafPath;
  readonly value: YamlValue;
}

type DeclinedLeaves = ReadonlyMap<string, readonly DeclinedLeaf[]>;

interface DeclinedQuestion {
  readonly answer: YamlValue | undefined;
  readonly declined: YamlValue | undefined;
}

const create = ({ answer, declined }: DeclinedQuestion): DeclinedLeaves => {
  const owned = new Set(
    (answer === undefined ? [] : AnswerLeaf.listLeaves(answer, [])).map(({ path }) =>
      Leaves.writeKey(path),
    ),
  );

  return Map.groupBy(
    (declined === undefined ? [] : AnswerLeaf.listLeaves(declined, []))
      .filter((leaf) => !owned.has(Leaves.writeKey(leaf.path)))
      .map(({ path, value: declinedValue }) => ({
        leaf: path,
        value: declinedValue,
      })),
    ({ leaf }) => Leaves.writeKey(leaf),
  );
};

const list = (leaves: DeclinedLeaves): readonly DeclinedLeaf[] =>
  [
    ...leaves.values(),
  ].flat();

const DeclinedLeaves = {
  list,
  create,
};

export type { DeclinedLeaf };
export { DeclinedLeaves };
