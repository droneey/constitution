import { declareFactoryPlugin, PluginKind } from '@stryker-mutator/api/plugin';
import type { TestRunner } from '@stryker-mutator/api/test-runner';

import { AbsolutePath } from '#/kernel/value-objects';
import { runSpecsIn } from '#/root';

import { bunSpecsRunner } from './bun-specs-runner.ts';
import { diagnosticsOptionsKey, diagnosticsPlugin } from './diagnostics-ignorer.ts';

/**
 * @throws {SpecSettingsError} when the unit's configuration of the specs is not of the shape
 * `bun test` reads
 */
const specsRunner = (): TestRunner => {
  const unitFolderPath = AbsolutePath.create(process.cwd());

  return bunSpecsRunner({
    runSpecs: runSpecsIn({
      environment: process.env,
      unitFolderPath,
    }),
    unitFolderPath,
  });
};

specsRunner.inject = [] as const;

const bunSpecsPlugin = declareFactoryPlugin(PluginKind.TestRunner, 'bun-specs', specsRunner);

// Why: Stryker warns of a key no plugin declares; the key's value is read as unknown, so it takes
// no shape.
const STRYKER_VALIDATION_SCHEMA = {
  properties: {
    [diagnosticsOptionsKey]: {},
  },
} as const;

/**
 * the `bun-specs` runner, which runs with `bun test` only the specs that import a mutant's file,
 * and the `diagnostics` ignorer
 */
const STRYKER_PLUGINS = [
  bunSpecsPlugin,
  diagnosticsPlugin,
] as const;

export { STRYKER_PLUGINS as strykerPlugins, STRYKER_VALIDATION_SCHEMA as strykerValidationSchema };
