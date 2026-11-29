import type { Finding } from '@droneey/constitution-model';

import { Failure } from '../../../../domain/generation/value-objects';
import { Protocol } from '../../../../domain/protocol/value-objects';
import type { ReportedLeaf } from '../../../../domain/root-files/value-objects';
import { RootFileWrite } from '../../../../domain/root-files/value-objects';
import type { ProjectPath } from '../../../../domain/shared/value-objects';
import type { StepRunner } from '../../../contracts';
import type { CallContext, GenerateDependencies, Outcome } from '../../shared/generate';
import { createGenerate, Outcome as Outcomes } from '../../shared/generate';

/**
 * What `constitution presets write` did: the files whose bytes it created or changed, the files it removed, the
 * project's values it overwrote, the dropped leaves it left as the project's, and the declarations' notes.
 */
interface PresetsWrite {
  readonly left: readonly ReportedLeaf[];
  readonly notes: readonly Finding[];
  readonly overwritten: readonly ReportedLeaf[];
  readonly removed: readonly ProjectPath[];
  readonly written: readonly ProjectPath[];
}

/** The ports a write needs: generating's, and the runner of its steps. */
interface WriteDependencies extends GenerateDependencies {
  readonly stepRunner: StepRunner;
}

/**
 * Writes what the books set: generates the project in memory, plans the ordered steps of the protocol (generated files,
 * then root files, each through its unit's `.tmp/`, then removals), and runs them (CLI-PRESETS-DESIGN §4,
 * command `writePresets`).
 */
const createWritePresets =
  (dependencies: WriteDependencies) =>
  (context: CallContext): Outcome<PresetsWrite> => {
    const generated = createGenerate(dependencies)(context);

    if (!generated.isDone) {
      return generated;
    }

    const generation = generated.value;
    const run = dependencies.stepRunner.run(
      context.project,
      Protocol.steps({
        removals: generation.extras,
        writes: [
          ...generation.generated,
          ...generation.roots,
        ],
      }),
    );

    return run.isRun
      ? Outcomes.done({
          ...RootFileWrite.listReported(generation.roots),
          ...Protocol.summarize(run.run),
          notes: generation.notes,
        })
      : Outcomes.failed(Failure.refused(run.refusal));
  };

export type { PresetsWrite };
export { createWritePresets };
