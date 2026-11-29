import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { FailureKind } from '../../../domain/generation/value-objects';
import type { ModelQueries, StepRunner } from '../../contracts';
import { createJsonTextFake } from '../../contracts/__tests__/json-text.fake';
import type { MemoryProject, MemoryStart } from '../../contracts/__tests__/memory-project.fixtures';
import { createMemoryProject } from '../../contracts/__tests__/memory-project.fixtures';
import { createModelQueriesFake } from '../../contracts/__tests__/model-queries.fake';
import { createProjectFilesFake } from '../../contracts/__tests__/project-files.fake';
import { createStepRunnerFake } from '../../contracts/__tests__/step-runner.fake';
import { createTomlTextFake } from '../../contracts/__tests__/toml-text.fake';
import { createVersionControlFake } from '../../contracts/__tests__/version-control.fake';
import { createYamlTextFake } from '../../contracts/__tests__/yaml-text.fake';
import type { PresetsWrite } from '../commands/write-presets';
import { createWritePresets } from '../commands/write-presets';
import type { PresetsCheck } from '../queries/check-presets';
import { createCheckPresets } from '../queries/check-presets';
import type { Outcome } from '../shared/generate';

const modelFixtures = join(
  import.meta.dir,
  '..',
  '..',
  '..',
  '..',
  '..',
  '..',
  '..',
  '..',
  'packages',
  'model',
  'tests',
  'acceptance',
  'fixtures',
);

const acceptanceFolder = join(
  import.meta.dir,
  '..',
  '..',
  '..',
  '..',
  '..',
  '..',
  'tests',
  'acceptance',
);

const readFolder = (folder: string, prefix: string): Readonly<Record<string, string>> =>
  Object.fromEntries(
    readdirSync(folder, {
      recursive: true,
    })
      .map(String)
      .filter((path) => statSync(join(folder, path)).isFile())
      .map((path) => [
        `${prefix}${relative(folder, join(folder, path))}`,
        readFileSync(join(folder, path), 'utf8'),
      ]),
  );

/** The gen book of the model's fixtures, vendored where a project finds it. */
const genBook = readFolder(join(modelFixtures, 'gen'), '.droneey/constitution/vendor/books/gen/');

/** An acceptance fixture project's files, as it lies before its first write. */
const readProject = (name: string): Readonly<Record<string, string>> =>
  readFolder(join(acceptanceFolder, 'fixtures', name, 'project'), '');

/** The presets use cases over a memory project, each port a fake and any model query answered otherwise. */
interface PresetsHarness {
  readonly check: () => Outcome<PresetsCheck>;
  readonly memory: MemoryProject;
  readonly write: () => Outcome<PresetsWrite>;
}

/** What a harness is built with: the memory project, model queries answered otherwise, and another runner. */
interface HarnessStart extends MemoryStart {
  readonly overrides?: Partial<ModelQueries>;
  readonly runnerOf?: (memory: MemoryProject) => StepRunner;
}

const createPresetsHarness = ({
  overrides = {},
  runnerOf = createStepRunnerFake,
  ...start
}: HarnessStart): PresetsHarness => {
  const memory = createMemoryProject(start);
  const dependencies: Parameters<typeof createWritePresets>[0] = {
    jsonText: createJsonTextFake(),
    modelQueries: createModelQueriesFake(overrides),
    projectFiles: createProjectFilesFake(memory),
    stepRunner: runnerOf(memory),
    tomlText: createTomlTextFake(),
    versionControl: createVersionControlFake(memory),
    yamlText: createYamlTextFake(),
  };
  const context = {
    project: '/memory',
  };

  return {
    check: () => createCheckPresets(dependencies)(context),
    memory,
    write: () => createWritePresets(dependencies)(context),
  };
};

/** What an outcome comes to: a failure's kind, code, paths and leaves, or what a write or a check gave. */
const summarize = (outcome: Outcome<PresetsCheck> | Outcome<PresetsWrite>): unknown => {
  if (!outcome.isDone) {
    return outcome.failure.kind === FailureKind.Refused
      ? [
          outcome.failure.refusal.code,
          outcome.failure.refusal.paths,
          outcome.failure.refusal.leaves,
        ]
      : [
          outcome.failure.kind,
        ];
  }

  return 'differences' in outcome.value
    ? outcome.value.differences.map(({ kind, path }) => `${kind} ${path}`)
    : outcome.value.written;
};

/** What a write reported: the paths it overwrote a leaf of, its notes' subjects, and the paths it removed. */
const summarizeReports = (outcome: Outcome<PresetsWrite>): readonly (readonly string[])[] =>
  outcome.isDone
    ? [
        outcome.value.overwritten.map(({ path }) => String(path)),
        outcome.value.notes.map(({ subject }) => subject),
        outcome.value.removed.map(String),
      ]
    : [];

/** The paths of the root files a write left a dropped leaf in, as the project's. */
const summarizeLeft = (outcome: Outcome<PresetsWrite>): readonly string[] =>
  outcome.isDone ? outcome.value.left.map(({ path }) => String(path)) : [];

export type { HarnessStart };
export { createPresetsHarness, genBook, readProject, summarize, summarizeLeft, summarizeReports };
