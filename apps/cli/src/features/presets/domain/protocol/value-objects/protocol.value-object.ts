import type { ProjectPath } from '../../shared/value-objects';
import type { Step } from './step.value-object';
import { StepKind } from './step.value-object';

interface FileChange {
  readonly next: string | undefined;
  readonly now: string | undefined;
  readonly path: ProjectPath;
  readonly temporaryFolder: ProjectPath;
}

interface Removal {
  readonly now: string | undefined;
  readonly path: ProjectPath;
  readonly temporaryFolder: ProjectPath;
}

interface ProtocolQuestion {
  readonly removals: readonly Removal[];
  readonly writes: readonly FileChange[];
}

const writeStep = (change: FileChange): readonly Step[] =>
  change.next === change.now
    ? []
    : [
        change.next === undefined
          ? {
              expected: change.now,
              kind: StepKind.RemoveFile,
              path: change.path,
              temporaryFolder: change.temporaryFolder,
            }
          : {
              expected: change.now,
              kind: StepKind.WriteFile,
              path: change.path,
              temporaryFolder: change.temporaryFolder,
              text: change.next,
            },
      ];

const removeStep = (removal: Removal): Step => ({
  expected: removal.now,
  kind: StepKind.RemoveFile,
  path: removal.path,
  temporaryFolder: removal.temporaryFolder,
});

const listSteps = ({ removals, writes }: ProtocolQuestion): readonly Step[] => [
  ...writes.flatMap(writeStep),
  ...removals.map(removeStep),
];

const summarize = (
  done: readonly Step[],
): {
  readonly removed: readonly ProjectPath[];
  readonly written: readonly ProjectPath[];
} => ({
  removed: done.filter(({ kind }) => kind === StepKind.RemoveFile).map(({ path }) => path),
  written: done.filter(({ kind }) => kind === StepKind.WriteFile).map(({ path }) => path),
});

const Protocol = {
  listSteps,
  summarize,
};

export type { FileChange, Removal };
export { Protocol };
