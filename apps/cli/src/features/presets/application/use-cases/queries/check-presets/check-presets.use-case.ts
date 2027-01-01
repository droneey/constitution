import type { Finding } from '@droneey/constitution-model';

import type { Difference } from '../../../../domain/drift/value-objects';
import { Drift } from '../../../../domain/drift/value-objects';
import { RootFileWrite } from '../../../../domain/root-files/value-objects';
import type { GenerateDependencies } from '../../shared/generate';
import { createFormatTexts, createGenerate } from '../../shared/generate';
import { Outcome, OutcomeStatus } from '../../shared/outcome';
import type { PresetsInput } from '../../shared/presets-input';

interface PresetsCheck {
  readonly differences: readonly Difference[];
  readonly notes: readonly Finding[];
}

const createCheckPresets =
  (dependencies: GenerateDependencies) =>
  (input: PresetsInput): Outcome<PresetsCheck> => {
    const generated = createGenerate(dependencies)(input);
    const formats = createFormatTexts(dependencies);

    if (generated.status !== OutcomeStatus.Done) {
      return generated;
    }

    const generation = generated.value;

    return Outcome.createDone({
      differences: [
        ...generation.generated.flatMap((change) =>
          Drift.listGeneratedDifferences(change, formats(change.file.format)),
        ),
        ...generation.extras.map(Drift.createExtraDifference),
        ...generation.roots.flatMap(RootFileWrite.listDifferences),
      ],
      notes: generation.notes,
    });
  };

export type { PresetsCheck };
export { createCheckPresets };
