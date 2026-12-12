import type { Refusal } from '../../domain/generation/value-objects';
import type { Step } from '../../domain/protocol/value-objects';
import type { ProjectFolder } from '../../domain/shared/value-objects';

enum RunStatus {
  Run = 'run',
  Stopped = 'stopped',
}

type StepsRun =
  | {
      readonly status: RunStatus.Stopped;
      readonly refusal: Refusal;
      readonly done: readonly Step[];
    }
  | {
      readonly status: RunStatus.Run;
      readonly done: readonly Step[];
    };

// Why: each write goes through its unit's `.tmp/`
// and renames over its target only while the target holds the text the step read,
// so a run never overwrites an edit made since (`changed-during-write`)
// nor copies a file across devices (`path-outside`).
interface StepRunner {
  readonly run: (project: ProjectFolder, steps: readonly Step[]) => StepsRun;
}

export type { StepRunner, StepsRun };
export { RunStatus };
