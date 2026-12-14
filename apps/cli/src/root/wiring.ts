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
import { createTerminalAsk } from '#/libs/terminal-ask';
import { endOnOutputFailure } from '#/presentation/bindings';

import type { Environment } from './process-output';
import { createProcessDefectLog, createProcessThemes } from './process-output';
import type { ProgramDependencies } from './program';
import { createProgram } from './program';

interface ProcessContext {
  readonly ask: ProgramDependencies['ask'];
  readonly cwd: string;
  readonly defectLog: ProgramDependencies['defectLog'];
  readonly env: Environment;
  readonly themes: ReportThemes;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

type OutputStream = NodeJS.WritableStream & Pick<NodeJS.WriteStream, 'isTTY'>;

interface ProgramProcess {
  readonly argv: readonly string[];
  readonly cwd: string;
  readonly env: Environment;
  readonly exit: (code: ExitCode) => void;
  readonly home: string;
  readonly platform: NodeJS.Platform;
  readonly stderr: OutputStream;
  readonly stdin: NodeJS.ReadableStream & Pick<NodeJS.ReadStream, 'isTTY'>;
  readonly stdout: OutputStream;
}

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

const runProgram = ({
  argv,
  cwd,
  env,
  exit,
  home,
  platform,
  stderr,
  stdin,
  stdout,
}: ProgramProcess): Promise<ExitCode> => {
  const writeError = (text: string): void => {
    stderr.write(text);
  };
  const defectLog = createProcessDefectLog({
    env,
    home,
    platform,
  });
  const themes = createProcessThemes({
    env,
    isErrorTerminal: stderr.isTTY,
    isOutputTerminal: stdout.isTTY,
  });

  // Why: Bun throws a closed pipe's EPIPE with its stack and exits 1,
  // so the program ends the run by its exit map.
  stdout.on('error', (error) => {
    exit(
      endOnOutputFailure(error, {
        defectLog,
        errorTheme: themes.error,
        writeError,
      }),
    );
  });

  return createProgram(
    createWiring({
      // Why: a prompt is asked on the standard error,
      // which a pipe of the result leaves to the person at the terminal.
      ask: createTerminalAsk({
        input: stdin,
        output: stderr,
      }),
      cwd,
      defectLog,
      env,
      themes,
      write: (text) => {
        stdout.write(text);
      },
      writeError,
    }),
  ).run(argv);
};

export type { ProgramProcess };
export { createPresetsDependencies, runProgram };
