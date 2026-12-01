import type { YamlValue } from '@droneey/constitution-model';

import type { LeafPath, ProjectPath } from '../../shared/value-objects';
import { Tree } from '../../shared/value-objects';

enum DifferenceKind {
  Changed = 'changed',
  Declined = 'declined',
  Extra = 'extra',
  Missing = 'missing',
  Order = 'order',
  Overwrite = 'overwrite',
  Shadowed = 'shadowed',
}

type RepairedKind = Exclude<DifferenceKind, DifferenceKind.Shadowed>;

type Difference =
  | {
      readonly imported: ProjectPath;
      readonly kind: DifferenceKind.Shadowed;
      readonly leaves: readonly LeafPath[];
      readonly path: ProjectPath;
    }
  | {
      readonly kind: RepairedKind;
      readonly leaves: readonly LeafPath[];
      readonly path: ProjectPath;
    };

const listKeys = (
  left: ReadonlyMap<string, YamlValue>,
  right: ReadonlyMap<string, YamlValue>,
): readonly string[] => [
  ...new Set([
    ...left.keys(),
    ...right.keys(),
  ]),
];

interface TreePair {
  readonly actual: YamlValue;
  readonly expected: YamlValue;
}

const listLeaves = ({ actual, expected }: TreePair, path: LeafPath = []): readonly LeafPath[] => {
  if (expected instanceof Map && actual instanceof Map) {
    return listKeys(expected, actual).flatMap((key) => {
      const leaf = [
        ...path,
        {
          k: key,
        },
      ];

      return expected.has(key) && actual.has(key)
        ? listLeaves(
            {
              actual: actual.get(key),
              expected: expected.get(key),
            },
            leaf,
          )
        : [
            leaf,
          ];
    });
  }

  return Tree.checkIsEqual(expected, actual)
    ? []
    : [
        path,
      ];
};

const Difference = {
  checkIsRepaired: (difference: Difference): boolean => difference.kind !== DifferenceKind.Shadowed,
  listLeaves,
};

export type { RepairedKind };
export { Difference, DifferenceKind };
