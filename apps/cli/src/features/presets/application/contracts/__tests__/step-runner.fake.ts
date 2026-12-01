import { Refusal, RefusalCode } from '../../../domain/generation/value-objects';
import type { Step } from '../../../domain/protocol/value-objects';
import { StepKind } from '../../../domain/protocol/value-objects';
import { RunStatus } from '..';
import type { StepRunner, StepsRun } from '../step-runner.port';
import type { MemoryProject } from './memory-project.fixtures';

const createStepRunnerFake = (memory: MemoryProject): StepRunner => ({
  run: (_project, steps): StepsRun => {
    const done: Step[] = [];

    for (const step of steps) {
      const isLink = memory.links.has(step.path) && step.kind === StepKind.RemoveFile;

      if (!isLink && memory.files.get(step.path) !== step.expected) {
        return {
          status: RunStatus.Stopped,
          refusal: Refusal.create(RefusalCode.ChangedDuringWrite, [
            step.path,
          ]),
          done,
        };
      }

      if (step.kind === StepKind.WriteFile) {
        memory.files.set(step.path, step.text);
      } else {
        memory.files.delete(step.path);
        memory.links.delete(step.path);
      }

      done.push(step);
    }

    return {
      status: RunStatus.Run,
      done,
    };
  },
});

export { createStepRunnerFake };
