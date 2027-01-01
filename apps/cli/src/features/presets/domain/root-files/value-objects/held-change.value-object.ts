import type { Removal } from '../../protocol/value-objects';
import { LeafPath, ProjectPath, Tree } from '../../shared/value-objects';
import type { OverwrittenLeaf } from './root-file-write.value-object';

enum HeldKind {
  Overwrite = 'overwrite',
  Remove = 'remove',
}

type HeldChange =
  | {
      readonly kind: HeldKind.Overwrite;
      readonly leaves: readonly OverwrittenLeaf[];
      readonly path: ProjectPath;
    }
  | {
      readonly kind: HeldKind.Remove;
      readonly now: string | undefined;
      readonly path: ProjectPath;
    };

interface Changes {
  readonly overwritten: readonly OverwrittenLeaf[];
  readonly removals: readonly Removal[];
}

interface HoldQuestion extends Changes {
  readonly confirmed: readonly HeldChange[];
  readonly unrestorable: ReadonlySet<string>;
}

// Why: a leftover in its unit's `.tmp/` is the write's own,
// so only another file of a generated folder can be the person's.
const listForeign = (removals: readonly Removal[]): readonly Removal[] =>
  removals.filter(
    ({ path, temporaryFolder }) =>
      !ProjectPath.checkIsInside({
        folder: temporaryFolder,
        path,
      }),
  );

const listCandidates = ({ overwritten, removals }: Changes): readonly ProjectPath[] => [
  ...new Set([
    ...overwritten.map(({ path }) => path),
    ...listForeign(removals).map(({ path }) => path),
  ]),
];

// Why: a change is confirmed only as it was shown,
// so a file edited while its person was asked is held again.
const writeKey = (change: HeldChange): string =>
  JSON.stringify(
    change.kind === HeldKind.Remove
      ? [
          change.kind,
          change.path,
          change.now,
        ]
      : [
          change.kind,
          change.path,
          change.leaves.map(({ after, before, leaf }) => [
            LeafPath.write(leaf),
            Tree.convertToPlain(after),
            Tree.convertToPlain(before),
          ]),
        ],
  );

const list = ({
  confirmed,
  overwritten,
  removals,
  unrestorable,
}: HoldQuestion): readonly HeldChange[] => {
  const shown = new Set(confirmed.map(writeKey));
  const held: readonly HeldChange[] = [
    ...[
      ...new Set(overwritten.map(({ path }) => path)),
    ].map(
      (path): HeldChange => ({
        kind: HeldKind.Overwrite,
        leaves: overwritten.filter((leaf) => leaf.path === path),
        path,
      }),
    ),
    ...listForeign(removals).map(
      ({ now, path }): HeldChange => ({
        kind: HeldKind.Remove,
        now,
        path,
      }),
    ),
  ];

  return held
    .filter(({ path }) => unrestorable.has(path))
    .filter((change) => !shown.has(writeKey(change)));
};

const HeldChange = {
  list,
  listCandidates,
};

export { HeldChange, HeldKind };
