import type { ProjectPath } from '../../shared/value-objects';
import type { Step } from './step.value-object';
import { StepKind } from './step.value-object';

interface Removal {
  readonly now: string | undefined;
  readonly path: ProjectPath;
  readonly temporaryFolder: ProjectPath;
}

interface FileChange extends Removal {
  readonly next: string | undefined;
}

interface ProtocolQuestion {
  readonly removals: readonly Removal[];
  readonly writes: readonly FileChange[];
}

const buildRemoval = ({ now, path, temporaryFolder }: Removal): Step => ({
  expected: now,
  kind: StepKind.RemoveFile,
  path,
  temporaryFolder,
});

const listChangeSteps = (change: FileChange): readonly Step[] => {
  if (change.next === change.now) {
    return [];
  }

  return [
    change.next === undefined
      ? buildRemoval(change)
      : {
          expected: change.now,
          kind: StepKind.WriteFile,
          path: change.path,
          temporaryFolder: change.temporaryFolder,
          text: change.next,
        },
  ];
};

const listSteps = ({ removals, writes }: ProtocolQuestion): readonly Step[] => [
  ...writes.flatMap(listChangeSteps),
  ...removals.map(buildRemoval),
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
