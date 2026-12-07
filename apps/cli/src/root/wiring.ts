import brand from '@droneey/constitution-brand' with { type: 'json' };
import {
  createCheckDeclaration,
  createCheckIsExcluded,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
  createReadBookId,
  createReadUnitHooks,
  createYamlReader,
} from '@droneey/constitution-model';
import { AccentScale, chooseOutput, createTheme } from '@droneey/design-cli';

import type { ExitCode, ReportThemes } from '#/features/presets';
import { createCheckPresets, createWritePresets } from '#/features/presets';
import {
  createHookRunner,
  createProjectFiles,
  createStepRunner,
} from '#/features/presets/infrastructure/file-system';
import { createVersionControl } from '#/features/presets/infrastructure/git';
import { createJsoncText } from '#/features/presets/infrastructure/jsonc-text';
import { createTomlText } from '#/features/presets/infrastructure/toml-text';
import { createYamlText } from '#/features/presets/infrastructure/yaml-text';
import { createDefectLog } from '#/libs/defect-log';
import { NO_DEFECT_LOG_VARIABLE } from '#/presentation/constants';

import type { ProgramDependencies } from './program';
import { createProgram } from './program';

type Environment = Readonly<Record<string, string | undefined>>;

interface ProcessContext {
  readonly ask?: NonNullable<ProgramDependencies['ask']>;
  readonly cwd: string;
  readonly defectLog: ProgramDependencies['defectLog'];
  readonly env: Environment;
  readonly themes: ReportThemes;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

interface ProcessRun extends ProcessContext {
  readonly argv: readonly string[];
}

interface ProcessHost {
  readonly env: Environment;
  readonly home: string;
  readonly platform: NodeJS.Platform;
}

interface ProcessStreams {
  readonly env: Environment;
  readonly isErrorTerminal: boolean;
  readonly isOutputTerminal: boolean;
}

const DEFECT_LOG_FOLDER = 'droneey-constitution';

const accent = AccentScale.create(brand);

const createProcessDefectLog = ({
  env,
  home,
  platform,
}: ProcessHost): ProcessContext['defectLog'] =>
  createDefectLog({
    env,
    folderName: DEFECT_LOG_FOLDER,
    home,
    offVariable: NO_DEFECT_LOG_VARIABLE,
    platform,
  });

const createStreamTheme = (env: Environment, isTerminal: boolean): ReportThemes['output'] =>
  createTheme({
    accent,
    output: chooseOutput({
      env,
      flags: {},
      isTerminal,
    }),
  });

const createProcessThemes = ({
  env,
  isErrorTerminal,
  isOutputTerminal,
}: ProcessStreams): ReportThemes => ({
  error: createStreamTheme(env, isErrorTerminal),
  output: createStreamTheme(env, isOutputTerminal),
});

const createPresetsDependencies = (env: Environment) => {
  const yamlReader = createYamlReader();
  const modelPorts = {
    yamlReader,
  };

  return {
    jsonText: createJsoncText(),
    modelQueries: {
      checkDeclaration: createCheckDeclaration(modelPorts),
      checkIsExcluded: createCheckIsExcluded(modelPorts),
      listMissingBooks: createListMissingBooks(modelPorts),
      listUnitFiles: createListUnitFiles(modelPorts),
      parseProjectAndLibrary: createParseProjectAndLibrary(modelPorts),
      readBookId: createReadBookId(modelPorts),
      readUnitHooks: createReadUnitHooks(modelPorts),
    },
    hookRunner: createHookRunner(),
    projectFiles: createProjectFiles(),
    stepRunner: createStepRunner(),
    tomlText: createTomlText(),
    versionControl: createVersionControl({
      env,
    }),
    yamlText: createYamlText({
      yamlReader,
    }),
  };
};

const createWiring = ({ env, ...places }: ProcessContext): ProgramDependencies => {
  const dependencies = createPresetsDependencies(env);

  return {
    ...places,
    checkPresets: createCheckPresets(dependencies),
    writePresets: createWritePresets(dependencies),
  };
};

const runProgram = ({ argv, ...places }: ProcessRun): Promise<ExitCode> =>
  createProgram(createWiring(places)).run(argv);

export { createPresetsDependencies, createProcessDefectLog, createProcessThemes, runProgram };
