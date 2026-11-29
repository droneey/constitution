import type { YamlValue } from '@droneey/constitution-model';

import type { LeafPath, ProjectPath } from '../../shared/value-objects';
import { Tree } from '../../shared/value-objects';

/**
 * How a file differs from what a write would make it, each member's value its name (CLI-PRESETS-DESIGN §2, `check`):
 * a generated file's bytes changed, missing or extra; in a root file, a books' leaf or owned item absent, another value
 * or shape at a books' leaf, owned items out of order or doubled, a declined leaf still at its declined value, or
 * an absent `!default`.
 */
enum DifferenceKind {
  Changed = 'changed',
  Declined = 'declined',
  Default = 'default',
  Extra = 'extra',
  Missing = 'missing',
  Order = 'order',
  Overwrite = 'overwrite',
}

/** A file that differs from what a write would make it: its path, how, and the leaves that differ. */
interface Difference {
  readonly kind: DifferenceKind;
  readonly leaves: readonly LeafPath[];
  readonly path: ProjectPath;
}

const listKeys = (
  left: ReadonlyMap<string, YamlValue>,
  right: ReadonlyMap<string, YamlValue>,
): readonly string[] => [
  ...new Set([
    ...left.keys(),
    ...right.keys(),
  ]),
];

// Why: the leaves of a changed generated file are the shallowest paths where the two trees differ; a key on one side
// only is one leaf, and a list that differs is one leaf at its own path.
const listLeaves = (
  expected: YamlValue,
  actual: YamlValue,
  path: LeafPath = [],
): readonly LeafPath[] => {
  if (expected instanceof Map && actual instanceof Map) {
    return listKeys(expected, actual).flatMap((key) => {
      const leaf = [
        ...path,
        {
          k: key,
        },
      ];

      return expected.has(key) && actual.has(key)
        ? listLeaves(expected.get(key), actual.get(key), leaf)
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
  listLeaves,
};

export { Difference, DifferenceKind };
