import type { ChosenSpecsRun, SpecsRequest } from '#/features/specs';
import { runSpecs, unitSpecs } from '#/features/specs';
import { bunTestSpecRunner } from '#/features/specs/infrastructure/bun-test';
import { transpilerImportGraph } from '#/features/specs/infrastructure/transpiler';
import type { AbsolutePath } from '#/kernel/value-objects';
import { variablesNamed } from '#/libs/environment';

const PASSED_ON_VARIABLE_NAMES = [
  'HOME',
  'PATH',
  'TMPDIR',
] as const;

// Why: only a runaway run of the specs writes this much error output, and a mutant's verdict needs
// none of what is cut.
const OUTPUT_LIMIT_BYTES = 268_435_456;

interface SpecsInput {
  readonly environment: Readonly<Record<string, string | undefined>>;
  readonly unitFolderPath: AbsolutePath;
}

/**
 * @throws {SpecSettingsError} when the unit's configuration of the specs is not of the shape
 * `bun test` reads
 */
const runSpecsIn = (input: SpecsInput): ((request: SpecsRequest) => Promise<ChosenSpecsRun>) => {
  const specRunner = bunTestSpecRunner({
    env: variablesNamed({
      environment: input.environment,
      names: PASSED_ON_VARIABLE_NAMES,
    }),
    outputLimitBytes: OUTPUT_LIMIT_BYTES,
    unitFolderPath: input.unitFolderPath,
  });
  const specsOfUnit = unitSpecs({
    importGraph: transpilerImportGraph(input.unitFolderPath),
    specRunner,
  });

  return (request) =>
    runSpecs({
      ...request,
      specRunner,
      unitSpecs: specsOfUnit,
    });
};

export { runSpecsIn };
