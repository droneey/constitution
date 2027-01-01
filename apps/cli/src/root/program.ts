import type { Command } from 'commander';

import type {
  CheckCommandContext,
  ExitCode,
  InitCommandContext,
  ReportThemes,
  WriteCommandContext,
} from '#/features/presets';
import {
  createCheckProjectCommand,
  createInitProjectCommand,
  createWritePresetsCommand,
} from '#/features/presets';
import type { DefectLog } from '#/presentation/bindings';
import { createProgramCommand, runLastResort } from '#/presentation/bindings';

interface ProgramDependencies {
  readonly ask?: WriteCommandContext['ask'];
  readonly checkBooks: CheckCommandContext['checkBooks'];
  readonly checkPresets: CheckCommandContext['checkPresets'];
  readonly cwd: string;
  readonly defectLog: DefectLog | undefined;
  readonly initProject: InitCommandContext['initProject'];
  readonly themes: ReportThemes;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
  readonly writePresets: WriteCommandContext['writePresets'];
}

interface Program {
  readonly run: (argv: readonly string[]) => Promise<ExitCode>;
}

// Why: the root registers each subcommand it builds (registration-declared-by-the-root),
// so the commands are joined here rather than beside what they serve
// (delivery-unit-beside-what-it-serves).
const buildCommands = (
  dependencies: ProgramDependencies,
  exit: (code: ExitCode) => void,
): Command => {
  const program = createProgramCommand({
    errorTheme: dependencies.themes.error,
    write: dependencies.write,
    writeError: dependencies.writeError,
  });
  const context = {
    ...dependencies,
    ask: dependencies.ask,
    exit,
  };

  program.addCommand(createInitProjectCommand(context).copyInheritedSettings(program));
  program.addCommand(createCheckProjectCommand(context).copyInheritedSettings(program));
  program.addCommand(createWritePresetsCommand(context).copyInheritedSettings(program));

  return program;
};

const createProgram = (dependencies: ProgramDependencies): Program => ({
  run: (argv): Promise<ExitCode> =>
    runLastResort({
      argv,
      build: (exit) => buildCommands(dependencies, exit),
      defectLog: dependencies.defectLog,
      errorTheme: dependencies.themes.error,
      writeError: dependencies.writeError,
    }),
});

export type { ProgramDependencies };
export { createProgram };
