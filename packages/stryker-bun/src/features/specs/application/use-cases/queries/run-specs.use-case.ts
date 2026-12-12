import type { SpecRun } from '../../../domain/spec-run/value-objects';
import type { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import { UnitSpecs } from '../../../domain/unit-specs/value-objects';
import type { SpecRunnerPort } from '../../contracts';
import type { CallContext } from '../../types';

interface Mutant {
  // Why: the specs whose cases reached the mutant in the dry run;
  // left out, the mutant is reached as its file loads, or the coverage is unknown,
  // so the specs whose imports reach its file run.
  readonly coveringSpecPaths?: readonly UnitRelativePath[];
  readonly filePath: UnitRelativePath;
  readonly hitLimit?: number;
  readonly id: string;
}

interface RunSpecsInput {
  readonly isCoverageRecorded: boolean;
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
    const specPaths = UnitSpecs.selectSpecPaths(
      input.unitSpecs,
      input.mutant?.filePath,
      input.mutant?.coveringSpecPaths,
    );
    const specRun = await ports.specRunner.runSpecs(
      {
        ...(input.mutant === undefined
          ? {}
          : {
              activeMutantId: input.mutant.id,
            }),
        ...(input.mutant?.hitLimit === undefined
          ? {}
          : {
              hitLimit: input.mutant.hitLimit,
            }),
        isCoverageRecorded: input.isCoverageRecorded,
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
