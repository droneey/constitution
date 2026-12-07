import type { SpecRun } from '../../../domain/spec-run/value-objects';
import type { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import { UnitSpecs } from '../../../domain/unit-specs/value-objects';
import type { SpecRunnerPort } from '../../contracts';
import type { CallContext } from '../../types';

interface Mutant {
  readonly filePath: UnitRelativePath;
  readonly id: string;
}

interface RunSpecsInput {
  // Why: no mutant is the dry run, of every spec.
  readonly mutant?: Mutant;
  readonly unitSpecs: UnitSpecs;
}

type SelectedSpecsRun = SpecRun & {
  readonly specPaths: readonly UnitRelativePath[];
};

type RunSpecsUseCase = (input: RunSpecsInput, context: CallContext) => Promise<SelectedSpecsRun>;

interface RunSpecsPorts {
  readonly specRunner: SpecRunnerPort;
}

const createRunSpecs =
  (ports: RunSpecsPorts): RunSpecsUseCase =>
  async (input, context): Promise<SelectedSpecsRun> => {
    const specPaths = UnitSpecs.selectSpecPaths(input.unitSpecs, input.mutant?.filePath);
    const specRun = await ports.specRunner.runSpecs(
      {
        ...(input.mutant === undefined
          ? {}
          : {
              activeMutantId: input.mutant.id,
            }),
        specPaths,
      },
      context,
    );

    return {
      ...specRun,
      specPaths,
    };
  };

export type { RunSpecsUseCase, SelectedSpecsRun };
export { createRunSpecs };
