import type { ProjectPath } from '../../shared/value-objects';
import type { Step } from './step.value-object';
import { StepKind } from './step.value-object';

/** A file a write gives a text, or removes when its next text is none: its text now, and its unit's `.tmp/` folder. */
interface FileChange {
  readonly next: string | undefined;
  readonly now: string | undefined;
  readonly path: ProjectPath;
  readonly tempFolder: ProjectPath;
}

/** A file of a synced folder nothing generates, which a write removes whatever it reads as, a link among them. */
interface Removal {
  readonly now: string | undefined;
  readonly path: ProjectPath;
  readonly tempFolder: ProjectPath;
}

/** What one write changes: the generated files, then the root files, it writes, and the files it removes. */
interface ProtocolQuestion {
  readonly removals: readonly Removal[];
  readonly writes: readonly FileChange[];
}

// Why: a file that already holds its text, or is absent and stays so, takes no step.
const writeStep = (change: FileChange): readonly Step[] =>
  change.next === change.now
    ? []
    : [
        {
          expected: change.now,
          kind: change.next === undefined ? StepKind.RemoveFile : StepKind.WriteFile,
          path: change.path,
          tempFolder: change.tempFolder,
          text: change.next,
        },
      ];

const removeStep = (removal: Removal): Step => ({
  expected: removal.now,
  kind: StepKind.RemoveFile,
  path: removal.path,
  tempFolder: removal.tempFolder,
  text: undefined,
});

// Why: ownership is computed from the inputs and the files as they stand, so no step records it; a crash leaves each
// file old or new, and the next write plans from there alike (CLI-PRESETS-DESIGN §4, invariant 24).
const steps = ({ removals, writes }: ProtocolQuestion): readonly Step[] => [
  ...writes.flatMap(writeStep),
  ...removals.map(removeStep),
];

/** What a run of steps did: the files whose bytes it created or changed, and the files it removed, each once. */
const summarize = (
  run: readonly Step[],
): {
  readonly removed: readonly ProjectPath[];
  readonly written: readonly ProjectPath[];
} => ({
  removed: run.filter(({ kind }) => kind === StepKind.RemoveFile).map(({ path }) => path),
  written: run.filter(({ kind }) => kind === StepKind.WriteFile).map(({ path }) => path),
});

const Protocol = {
  steps,
  summarize,
};

export type { FileChange, Removal };
export { Protocol };
