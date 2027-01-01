import type { Finding } from '@droneey/constitution-model';

import { Protocol } from '../../../../domain/protocol/value-objects';
import type { OverwrittenLeaf, ReportedLeaf } from '../../../../domain/root-files/value-objects';
import { HeldChange, RootFileWrite } from '../../../../domain/root-files/value-objects';
import type { ProjectPath } from '../../../../domain/shared/value-objects';
import type { HookRunner, StepRunner } from '../../../contracts';
import { HookStatus, RunStatus } from '../../../contracts';
import type { GenerateDependencies, UnitHook } from '../../shared/generate';
import { createGenerate } from '../../shared/generate';
import { Outcome, OutcomeStatus } from '../../shared/outcome';
import type { PresetsInput } from '../../shared/presets-input';

interface FailedHook {
  readonly code: number | undefined;
  readonly command: string;
  readonly output: string;
  readonly unit: ProjectPath;
}

interface PresetsWrite {
  readonly failedHooks: readonly FailedHook[];
  readonly held: readonly HeldChange[];
  readonly left: readonly ReportedLeaf[];
  readonly notes: readonly Finding[];
  readonly overwritten: readonly OverwrittenLeaf[];
  readonly removed: readonly ProjectPath[];
  readonly written: readonly ProjectPath[];
}

interface WriteDependencies extends GenerateDependencies {
  readonly hookRunner: HookRunner;
  readonly stepRunner: StepRunner;
}

// Why: a hook that fails is reported and fails the write, while the files stay written.
const runHooks = (
  dependencies: WriteDependencies,
  project: PresetsInput['project'],
  hooks: readonly UnitHook[],
): readonly FailedHook[] =>
  hooks.flatMap(({ command, unit }) => {
    const run = dependencies.hookRunner.run(project, unit, command);

    return run.status === HookStatus.Passed
      ? []
      : [
          {
            code: run.code,
            command,
            output: run.output,
            unit,
          },
        ];
  });

interface WriteInput extends PresetsInput {
  readonly confirmed: readonly HeldChange[];
  readonly isForced: boolean;
}

// Why: what the write did is its answer, not reports through a progress reporter
// (command-returns-nothing, command-reports-through-a-reporter-port):
// its run is synchronous and takes seconds, so the answer is printed once, whole.
const createWritePresets =
  (dependencies: WriteDependencies) =>
  (input: WriteInput): Outcome<PresetsWrite> => {
    const generated = createGenerate(dependencies)(input);

    if (generated.status !== OutcomeStatus.Done) {
      return generated;
    }

    const generation = generated.value;
    const reported = RootFileWrite.listReported(generation.roots);
    const changes = {
      overwritten: reported.overwritten,
      removals: generation.extras,
    };
    const held = input.isForced
      ? []
      : HeldChange.list({
          ...changes,
          confirmed: input.confirmed,
          unrestorable: new Set(
            dependencies.versionControl.listUnrestorable(
              input.project,
              HeldChange.listCandidates(changes),
            ),
          ),
        });

    // Why: a write refused or held back writes nothing, so it runs no hook either.
    if (held.length > 0) {
      return Outcome.createDone({
        failedHooks: [],
        held,
        left: [],
        notes: generation.notes,
        overwritten: [],
        removed: [],
        written: [],
      });
    }

    const run = dependencies.stepRunner.run(
      input.project,
      Protocol.listSteps({
        removals: generation.extras,
        writes: [
          ...generation.generated,
          ...generation.roots,
        ],
      }),
    );

    return run.status === RunStatus.Run
      ? Outcome.createDone({
          ...reported,
          ...Protocol.summarize(run.done),
          failedHooks: runHooks(dependencies, input.project, generation.hooks),
          held: [],
          notes: generation.notes,
        })
      : Outcome.createRefused(run.refusal);
  };

export type { FailedHook, PresetsWrite, WriteInput };
export { createWritePresets };
