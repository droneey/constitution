import { realpathSync } from 'node:fs';
import { join, relative } from 'node:path';

import type { Ignorer } from '@stryker-mutator/api/ignore';
import type { FactoryPlugin } from '@stryker-mutator/api/plugin';
import { declareFactoryPlugin, PluginKind } from '@stryker-mutator/api/plugin';
import type { TestRunner } from '@stryker-mutator/api/test-runner';

import {
  createBunSpecsRunner,
  createChangedLinesIgnorer,
  createFindMutationScope,
  createFindUnitSpecs,
  createRunSpecs,
} from '#/features/specs';
import {
  createBunTestSpecFinderAdapter,
  createBunTestSpecRunnerAdapter,
} from '#/features/specs/infrastructure/bun-test';
import { createGitChangeReaderAdapter } from '#/features/specs/infrastructure/git';
import { createTranspilerImportGraphAdapter } from '#/features/specs/infrastructure/transpiler';

type Host = Pick<NodeJS.Process, 'cwd' | 'env'>;

const RUNNER_NAME = 'bun-specs';

const IGNORER_NAME = 'changed-lines';

// Why: a unit loads the package through its link in node_modules, and git names the files where they
// are.
const packageFolderPath = realpathSync(join(import.meta.dir, '..', '..'));

const createSpecsRunner = (host: Host): TestRunner => {
  const unitFolderPath = host.cwd();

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
        unitFolderPath,
      }),
    }),
    unitFolderPath,
  });
};

const createIgnorer = (host: Host): Ignorer => {
  const unitFolderPath = host.cwd();

  return createChangedLinesIgnorer({
    findMutationScope: createFindMutationScope({
      changeReader: createGitChangeReaderAdapter({
        homeFolderPath: host.env.HOME,
        searchPath: host.env.PATH ?? '',
        unitFolderPath,
      }),
      importGraph: createTranspilerImportGraphAdapter({
        unitFolderPath,
      }),
      runnerFolderPath: relative(realpathSync(unitFolderPath), packageFolderPath),
      specFinder: createBunTestSpecFinderAdapter({
        unitFolderPath,
      }),
    }),
    unitFolderPath,
  });
};

type StrykerPlugins = readonly [
  FactoryPlugin<PluginKind.TestRunner, []>,
  FactoryPlugin<PluginKind.Ignore, []>,
];

// Why: Stryker builds a runner in each of its workers, whose working folder is that worker's
// sandbox of the unit, so the folder is read when the factory runs.
const createStrykerPlugins = (host: Host): StrykerPlugins => [
  declareFactoryPlugin(PluginKind.TestRunner, RUNNER_NAME, () => createSpecsRunner(host)),
  declareFactoryPlugin(PluginKind.Ignore, IGNORER_NAME, () => createIgnorer(host)),
];

export { createStrykerPlugins };
