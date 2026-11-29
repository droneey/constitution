import { Refusal, RefusalCode } from '../../../domain/generation/value-objects';
import type { Step } from '../../../domain/protocol/value-objects';
import { StepKind } from '../../../domain/protocol/value-objects';
import type { StepRunner, StepsRun } from '../step-runner.port';
import type { MemoryProject } from './memory-project.fixtures';

/**
 * A step runner over a memory project: it changes a file only while the file holds the text the step expects, and
 * removes a link as it is.
 */
const createStepRunnerFake = (memory: MemoryProject): StepRunner => ({
  run: (_project, steps): StepsRun => {
    const run: Step[] = [];

    for (const step of steps) {
      const isLink = memory.links.has(step.path) && step.kind === StepKind.RemoveFile;

      if (!isLink && memory.files.get(step.path) !== step.expected) {
        return {
          isRun: false,
          refusal: Refusal.of(RefusalCode.ChangedDuringWrite, [
            step.path,
          ]),
          run,
        };
      }

      if (step.kind === StepKind.WriteFile) {
        memory.files.set(step.path, step.text ?? '');
      } else {
        memory.files.delete(step.path);
        memory.links.delete(step.path);
      }

      run.push(step);
    }

    return {
      isRun: true,
      run,
    };
  },
});

export { createStepRunnerFake };
