import type { Command } from 'commander';

import type {
  CheckCommandContext,
  ExitCode,
  ReportThemes,
  WriteCommandContext,
} from '#/features/presets';
import {
  createCheckPresetsCommand,
  createPresetsCommand,
  createWritePresetsCommand,
} from '#/features/presets';
import type { DefectLog } from '#/presentation/bindings';
import { createProgramCommand, runLastResort } from '#/presentation/bindings';

interface ProgramDependencies {
  readonly ask?: NonNullable<WriteCommandContext['ask']>;
  readonly checkPresets: CheckCommandContext['checkPresets'];
  readonly cwd: string;
  readonly defectLog: DefectLog | undefined;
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
  const presets = createPresetsCommand();
  const context = {
    cwd: dependencies.cwd,
    exit,
    themes: dependencies.themes,
    write: dependencies.write,
    writeError: dependencies.writeError,
  };

  // Why: the subcommands copy the settings presets holds once it has copied the program's.
  program.addCommand(presets.copyInheritedSettings(program));
  presets.addCommand(
    createWritePresetsCommand({
      ...context,
      ask: dependencies.ask,
      writePresets: dependencies.writePresets,
    }).copyInheritedSettings(presets),
  );
  presets.addCommand(
    createCheckPresetsCommand({
      ...context,
      checkPresets: dependencies.checkPresets,
    }).copyInheritedSettings(presets),
  );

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
