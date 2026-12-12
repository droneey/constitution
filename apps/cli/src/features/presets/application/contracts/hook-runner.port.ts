import type { ProjectFolder, ProjectPath } from '../../domain/shared/value-objects';

enum HookStatus {
  Failed = 'failed',
  Passed = 'passed',
}

type HookRun =
  | {
      readonly status: HookStatus.Failed;
      readonly code: number | undefined;
      readonly output: string;
    }
  | {
      readonly status: HookStatus.Passed;
    };

// Why: a hook is the project's own command, its words split at whitespace and run with no shell,
// so no input of the program is parsed as a command (child-process-started-without-a-shell).
interface HookRunner {
  readonly run: (project: ProjectFolder, folder: ProjectPath, command: string) => HookRun;
}

export type { HookRun, HookRunner };
export { HookStatus };
