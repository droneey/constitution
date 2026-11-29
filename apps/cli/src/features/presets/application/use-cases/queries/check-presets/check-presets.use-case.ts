import type { Finding } from '@droneey/constitution-model';

import type { Difference } from '../../../../domain/drift/value-objects';
import { Drift } from '../../../../domain/drift/value-objects';
import { RootFileWrite } from '../../../../domain/root-files/value-objects';
import type { CallContext, GenerateDependencies, Outcome } from '../../shared/generate';
import { createFormatTexts, createGenerate, Outcome as Outcomes } from '../../shared/generate';

/** What `constitution presets check` finds: each difference from what a write would make, and the notes. */
interface PresetsCheck {
  readonly differences: readonly Difference[];
  readonly notes: readonly Finding[];
}

/**
 * Checks a project against what `constitution presets write` would make of it, computed in memory: every byte of a
 * synced folder, and every owned leaf of a root file by value (CLI-PRESETS-DESIGN §4, query `checkPresets`).
 */
const createCheckPresets =
  (dependencies: GenerateDependencies) =>
  (context: CallContext): Outcome<PresetsCheck> => {
    const generated = createGenerate(dependencies)(context);
    const formats = createFormatTexts(dependencies);

    if (!generated.isDone) {
      return generated;
    }

    const generation = generated.value;

    return Outcomes.done({
      differences: [
        ...generation.generated.flatMap((change) =>
          Drift.ofGenerated(change, formats(change.file.format)),
        ),
        ...generation.extras.map(Drift.ofExtra),
        ...generation.roots.flatMap(RootFileWrite.listDifferences),
      ],
      notes: generation.notes,
    });
  };

export type { PresetsCheck };
export { createCheckPresets };
