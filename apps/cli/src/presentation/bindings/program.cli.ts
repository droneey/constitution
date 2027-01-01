import type { Theme } from '@droneey/design-cli';
import { formatFailure, Tone } from '@droneey/design-cli';
import { Command, CommanderError } from 'commander';

import { ExitCode } from '#/features/presets';

import { DEFECT_MESSAGE, programDescription } from './program.messages';

interface ProgramWriters {
  readonly errorTheme: Theme;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

interface DefectLog {
  readonly path: string;
  readonly write: (defect: unknown) => void;
}

interface DefectWriters {
  readonly defectLog: DefectLog | undefined;
  readonly errorTheme: Theme;
  readonly writeError: (text: string) => void;
}

interface LastResortRun extends DefectWriters {
  readonly argv: readonly string[];
  readonly build: (exit: (code: ExitCode) => void) => Command;
}

const createProgramCommand = ({ errorTheme, write, writeError }: ProgramWriters): Command =>
  new Command('constitution')
    .description(programDescription)
    .exitOverride()
    .configureOutput({
      outputError: (text, writeText) => {
        writeText(`${errorTheme.paint(Tone.Error, text.trimEnd())}\n`);
      },
      writeErr: writeError,
      writeOut: write,
    });

const tellDefect = (
  defect: unknown,
  { defectLog, errorTheme, writeError }: DefectWriters,
): void => {
  const tell = (title: string): void => {
    writeError(
      `${formatFailure(errorTheme, {
        details: [],
        title,
      })}\n`,
    );
  };

  if (defectLog === undefined) {
    tell(DEFECT_MESSAGE);

    return;
  }

  try {
    defectLog.write(defect);
  } catch {
    tell(`${DEFECT_MESSAGE}; its log could not be written to ${defectLog.path}`);

    return;
  }

  tell(`${DEFECT_MESSAGE} and its log at ${defectLog.path}`);
};

// Why: no handler of an interrupt (exit-code-map-keeps-the-conventional-codes):
// a write's steps are synchronous and take seconds,
// and an interrupt ends them between two renames that each leave a file old or new.
const runLastResort = async ({ argv, build, ...writers }: LastResortRun): Promise<ExitCode> => {
  let code = ExitCode.Success;
  const program = build((exitCode) => {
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

    tellDefect(error, writers);

    return ExitCode.Defect;
  }
};

const tellOutputFailure = (error: unknown, writers: DefectWriters): ExitCode => {
  if (error instanceof Error && Reflect.get(error, 'code') === 'EPIPE') {
    return ExitCode.ClosedPipe;
  }

  tellDefect(error, writers);

  return ExitCode.Defect;
};

export type { DefectLog };
export { createProgramCommand, runLastResort, tellOutputFailure };
