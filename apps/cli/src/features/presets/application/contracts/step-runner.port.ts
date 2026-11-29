import type { Refusal } from '../../domain/generation/value-objects';
import type { Step } from '../../domain/protocol/value-objects';

/** What a run of steps did: every step, or the steps run before the one that stopped it, and why it stopped. */
type StepsRun =
  | {
      readonly isRun: false;
      readonly refusal: Refusal;
      readonly run: readonly Step[];
    }
  | {
      readonly isRun: true;
      readonly run: readonly Step[];
    };

/**
 * Runs a write's steps in order. Each write puts its text in the step's `.tmp/` folder, reads the target again, and
 * renames over it only while it still holds the text the step expects; a target changed since it was read stops the
 * run with `changed-during-write`, and a temp folder on another device with `path-outside` (V#8).
 */
interface StepRunner {
  readonly run: (project: string, steps: readonly Step[]) => StepsRun;
}

export type { StepRunner, StepsRun };
