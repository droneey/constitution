import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import type { UnitFile } from '@droneey/constitution-model';

import { repositoryRoot } from '#/__tests__/repository.fixtures';

import { buildUnit } from '../../../domain/generation/value-objects/__tests__/units.fixtures';
import { LeafPath, ProjectFolder } from '../../../domain/shared/value-objects';
import type { ModelQueries, StepRunner, VersionControl } from '../../contracts';
import type { HookCall } from '../../contracts/__tests__/hook-runner.fake';
import { createHookRunnerFake } from '../../contracts/__tests__/hook-runner.fake';
import { createJsonTextFake } from '../../contracts/__tests__/json-text.fake';
import type { MemoryProject, MemoryStart } from '../../contracts/__tests__/memory-project.fixtures';
import { createMemoryProject } from '../../contracts/__tests__/memory-project.fixtures';
import { createModelQueriesFake } from '../../contracts/__tests__/model-queries.fake';
import { createProjectFilesFake } from '../../contracts/__tests__/project-files.fake';
import { createShippedBooksFake } from '../../contracts/__tests__/shipped-books.fake';
import { createStepRunnerFake } from '../../contracts/__tests__/step-runner.fake';
import { createTomlTextFake } from '../../contracts/__tests__/toml-text.fake';
import { createVersionControlFake } from '../../contracts/__tests__/version-control.fake';
import { createYamlTextFake } from '../../contracts/__tests__/yaml-text.fake';
import type { PresetsWrite, WriteInput } from '../commands/write-presets';
import { createWritePresets } from '../commands/write-presets';
import type { PresetsCheck } from '../queries/check-presets';
import { createCheckPresets } from '../queries/check-presets';
import type { Failure, Outcome } from '../shared/outcome';
import { FailureKind, OutcomeStatus } from '../shared/outcome';

const modelFixtures = join(repositoryRoot, 'packages', 'model', 'tests', 'acceptance', 'fixtures');

const acceptanceFolder = join(repositoryRoot, 'apps', 'cli', 'tests', 'acceptance');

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

const readGenAt = (folder: string): Readonly<Record<string, string>> =>
  readFolder(join(modelFixtures, 'gen'), `${folder}/`);

const genBook = readGenAt('.droneey/constitution/books/gen');

// Why: each unit of nested finds gen in its own folder, as nested/cases.yaml lays it.
const nestedBooks: Readonly<Record<string, string>> = {
  ...genBook,
  ...readGenAt('apps/a/node_modules/gen'),
  ...readGenAt('apps/a/lib/.droneey/constitution/books/gen'),
  ...readGenAt('apps/b/node_modules/gen'),
};

const readGenExtraAt = (folder: string): Readonly<Record<string, string>> =>
  readFolder(join(acceptanceFolder, 'books', 'gen-extra'), `${folder}/`);

const readProject = (name: string): Readonly<Record<string, string>> =>
  readFolder(join(acceptanceFolder, 'fixtures', name, 'project'), '');

const GEN = '.droneey/constitution/presets.gen';

const buildOneProject = (files: Readonly<Record<string, string>> = {}) => ({
  files: {
    ...readProject('one'),
    ...genBook,
    ...files,
  },
  ignored: Object.keys(genBook),
});

// Why: the model answers one unit, the root, with these files alone.
const answerFiles = (
  files: readonly UnitFile[],
  declined: readonly UnitFile[] = [],
): Partial<ModelQueries> => ({
  listUnitFiles: () => ({
    units: [
      buildUnit('', files, declined),
    ],
  }),
});

type WriteAnswer = Partial<Pick<WriteInput, 'confirmed' | 'isForced'>>;

interface PresetsHarness {
  readonly check: () => Outcome<PresetsCheck>;
  readonly hookCalls: HookCall[];
  readonly memory: MemoryProject;
  readonly write: (answer?: WriteAnswer) => Outcome<PresetsWrite>;
}

interface HarnessStart extends MemoryStart {
  readonly buildRunner?: (memory: MemoryProject) => StepRunner;
  readonly buildVersionControl?: (memory: MemoryProject) => VersionControl;
  readonly overrides?: Partial<ModelQueries>;
}

const createPresetsHarness = ({
  overrides = {},
  buildRunner = createStepRunnerFake,
  buildVersionControl = createVersionControlFake,
  ...start
}: HarnessStart): PresetsHarness => {
  const hookCalls: HookCall[] = [];
  const memory = createMemoryProject(start);
  const dependencies: Parameters<typeof createWritePresets>[0] = {
    hookRunner: createHookRunnerFake(hookCalls),
    jsonText: createJsonTextFake(),
    modelQueries: createModelQueriesFake(overrides),
    projectFiles: createProjectFilesFake(memory),
    shippedBooks: createShippedBooksFake(),
    stepRunner: buildRunner(memory),
    tomlText: createTomlTextFake(),
    versionControl: buildVersionControl(memory),
    yamlText: createYamlTextFake(),
  };
  const context = {
    project: ProjectFolder.require('/memory'),
  };

  return {
    check: () => createCheckPresets(dependencies)(context),
    hookCalls,
    memory,
    write: ({ confirmed = [], isForced = false } = {}) =>
      createWritePresets(dependencies)({
        ...context,
        confirmed,
        isForced,
      }),
  };
};

const summarizeFailure = (failure: Failure): string =>
  failure.kind === FailureKind.Refused
    ? [
        failure.refusal.code,
        ...failure.refusal.paths,
        ...failure.refusal.leaves.map(LeafPath.writeKey),
      ].join(' ')
    : failure.kind;

const summarize = (outcome: Outcome<PresetsCheck> | Outcome<PresetsWrite>): unknown => {
  if (outcome.status !== OutcomeStatus.Done) {
    return summarizeFailure(outcome.failure);
  }

  return 'differences' in outcome.value
    ? outcome.value.differences.map(({ kind, path }) => `${kind} ${path}`)
    : outcome.value.written;
};

const summarizeReports = (outcome: Outcome<PresetsWrite>): readonly (readonly string[])[] =>
  outcome.status === OutcomeStatus.Done
    ? [
        outcome.value.overwritten.map(({ path }) => String(path)),
        outcome.value.notes.map(({ subject }) => subject),
        outcome.value.removed.map(String),
      ]
    : [];

const summarizeLeft = (outcome: Outcome<PresetsWrite>): readonly string[] =>
  outcome.status === OutcomeStatus.Done ? outcome.value.left.map(({ path }) => String(path)) : [];

export type { HarnessStart };
export {
  answerFiles,
  buildOneProject,
  createPresetsHarness,
  GEN,
  genBook,
  nestedBooks,
  readGenAt,
  readGenExtraAt,
  readProject,
  summarize,
  summarizeFailure,
  summarizeLeft,
  summarizeReports,
};
