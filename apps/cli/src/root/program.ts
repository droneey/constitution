import { Command, CommanderError } from 'commander';

import type { CheckCommandContext, WriteCommandContext } from '#/features/presets';
import { createPresetsCheckCommand, createPresetsWriteCommand, ExitCode } from '#/features/presets';

/** What the program is built from: the presets use cases, the working folder and the writers. */
interface ProgramDependencies {
  readonly checkPresets: CheckCommandContext['checkPresets'];
  readonly cwd: string;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
  readonly writePresets: WriteCommandContext['writePresets'];
}

/** The program: it runs a command line and answers the code the run ends with. */
interface Program {
  readonly run: (argv: readonly string[]) => Promise<ExitCode>;
}

const DEFECT_MESSAGE = 'constitution: a defect stopped the run';

const buildCommands = (
  dependencies: ProgramDependencies,
  exit: (code: ExitCode) => void,
): Command => {
  const program = new Command('constitution')
    .description(
      'The rules a repository is built by: it writes and checks the files its books set.',
    )
    .exitOverride()
    .configureOutput({
      outputError: (text, write) => {
        write(text);
      },
      writeErr: dependencies.writeError,
      writeOut: dependencies.write,
    });
  const presets = new Command('presets').description(
    "Write and check the files the books set, in synced folders and in the project's own files.",
  );
  const context = {
    cwd: dependencies.cwd,
    exit,
    write: dependencies.write,
    writeError: dependencies.writeError,
  };

  // Why: the subcommands copy the settings presets holds once it has copied the program's.
  program.addCommand(presets.copyInheritedSettings(program));
  presets.addCommand(
    createPresetsWriteCommand({
      ...context,
      writePresets: dependencies.writePresets,
    }).copyInheritedSettings(presets),
  );
  presets.addCommand(
    createPresetsCheckCommand({
      ...context,
      checkPresets: dependencies.checkPresets,
    }).copyInheritedSettings(presets),
  );

  return program;
};

/**
 * Creates the program: every run goes through `parseAsync` inside the one handler of last resort, which ends it by
 * the exit map: commander's usage failures with 2, its help with 0, and any failure that escapes an action with 70.
 */
const createProgram = (dependencies: ProgramDependencies): Program => ({
  run: async (argv): Promise<ExitCode> => {
    let code = ExitCode.Success;
    const program = buildCommands(dependencies, (exitCode) => {
      code = exitCode;
    });

    try {
      await program.parseAsync(argv, {
        from: 'user',
      });

      return code;
    } catch (error) {
      if (error instanceof CommanderError) {
        return error.exitCode === 0 ? ExitCode.Success : ExitCode.Usage;
      }

      dependencies.writeError(
        `${DEFECT_MESSAGE}: ${error instanceof Error ? error.message : String(error)}\n`,
      );

      return ExitCode.Defect;
    }
  },
});

export type { ProgramDependencies };
export { createProgram };
