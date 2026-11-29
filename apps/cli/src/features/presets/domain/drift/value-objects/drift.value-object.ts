import type { GeneratedFile } from '../../generation/value-objects';
import type { FileChange, Removal } from '../../protocol/value-objects';
import { Tree } from '../../shared/value-objects';
import type { FormatText } from '../../splice/value-objects';
import type { Difference } from './difference.value-object';
import { DifferenceKind, Difference as Differences } from './difference.value-object';

/** A generated file a write would make: what it holds, and its text now and next. */
interface GeneratedChange extends FileChange {
  readonly file: GeneratedFile;
}

// Why: a changed generated file names the leaves where its tree differs; equal trees in other bytes name none.
const ofGenerated = (change: GeneratedChange, format: FormatText): readonly Difference[] => {
  if (change.now === change.next) {
    return [];
  }

  const parsed = change.now === undefined ? undefined : format.parse(change.now);

  return [
    {
      kind: change.now === undefined ? DifferenceKind.Missing : DifferenceKind.Changed,
      leaves:
        parsed?.isParsed === true
          ? Differences.listLeaves(Tree.materialize(change.file.content), parsed.tree)
          : [],
      path: change.path,
    },
  ];
};

const ofExtra = ({ path }: Removal): Difference => ({
  kind: DifferenceKind.Extra,
  leaves: [],
  path,
});

const Drift = {
  ofExtra,
  ofGenerated,
};

export type { GeneratedChange };
export { Drift };
