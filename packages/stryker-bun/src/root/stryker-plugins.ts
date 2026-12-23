import { tmpdir } from 'node:os';

import type { FactoryPlugin } from '@stryker-mutator/api/plugin';
import { declareFactoryPlugin, PluginKind } from '@stryker-mutator/api/plugin';
import type { TestRunner } from '@stryker-mutator/api/test-runner';

import { createBunSpecsRunner, createFindUnitSpecs, createRunSpecs } from '#/features/specs';
import {
  createBunTestSpecFinderAdapter,
  createBunTestSpecRunnerAdapter,
  listAbandonedRunFolders,
  removeAbandonedRunFolder,
} from '#/features/specs/infrastructure/bun-test';
import { createTranspilerImportGraphAdapter } from '#/features/specs/infrastructure/transpiler';

type Host = Pick<NodeJS.Process, 'cwd' | 'env'>;

const RUNNER_NAME = 'bun-specs';

const createSpecsRunner = (host: Host): TestRunner => {
  const tempFolderPath = tmpdir();
  const unitFolderPath = host.cwd();

  for (const folderPath of listAbandonedRunFolders(tempFolderPath)) {
    removeAbandonedRunFolder(folderPath);
  }

  return createBunSpecsRunner({
    findUnitSpecs: createFindUnitSpecs({
      importGraph: createTranspilerImportGraphAdapter({
        unitFolderPath,
      }),
      specFinder: createBunTestSpecFinderAdapter({
        unitFolderPath,
      }),
    }),
    runSpecs: createRunSpecs({
      specRunner: createBunTestSpecRunnerAdapter({
        environment: host.env,
        tempFolderPath,
        unitFolderPath,
      }),
    }),
    unitFolderPath,
  });
};

type StrykerPlugins = readonly [
  FactoryPlugin<PluginKind.TestRunner, []>,
];

// Why: Stryker builds a runner in each of its workers, whose working folder is that worker's
// sandbox of the unit, so the folder is read when the factory runs.
const createStrykerPlugins = (host: Host): StrykerPlugins => [
  declareFactoryPlugin(PluginKind.TestRunner, RUNNER_NAME, () => createSpecsRunner(host)),
];

export { createStrykerPlugins };
