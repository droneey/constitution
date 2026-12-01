import type { GeneratedFile } from '../../generation/value-objects';
import type { FileChange, Removal } from '../../protocol/value-objects';
import { Tree } from '../../shared/value-objects';
import type { FormatText } from '../../splice/value-objects';
import { ParseStatus } from '../../splice/value-objects';
import type { Difference } from './difference.value-object';
import { DifferenceKind, Difference as Differences } from './difference.value-object';

interface GeneratedChange extends FileChange {
  readonly file: GeneratedFile;
}

const listGeneratedDifferences = (
  change: GeneratedChange,
  format: FormatText,
): readonly Difference[] => {
  if (change.now === change.next) {
    return [];
  }

  const parsed = change.now === undefined ? undefined : format.parse(change.now);

  return [
    {
      kind: change.now === undefined ? DifferenceKind.Missing : DifferenceKind.Changed,
      leaves:
        parsed?.status === ParseStatus.Parsed
          ? Differences.listLeaves({
              actual: parsed.tree,
              expected: Tree.materialize(change.file.content),
            })
          : [],
      path: change.path,
    },
  ];
};

const createExtraDifference = ({ path }: Removal): Difference => ({
  kind: DifferenceKind.Extra,
  leaves: [],
  path,
});

const Drift = {
  createExtraDifference,
  listGeneratedDifferences,
};

export type { GeneratedChange };
export { Drift };
