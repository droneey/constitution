import { Command, CommanderError } from 'commander';

import { ExitCode } from '#/features/presets';

import { programDescription } from './program.messages';

interface ProgramWriters {
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

interface LastResortRun {
  readonly argv: readonly string[];
  readonly build: (exit: (code: ExitCode) => void) => Command;
  readonly writeError: (text: string) => void;
}

// Stryker disable next-line StringLiteral: the message only a person reads
const DEFECT_MESSAGE =
  'constitution: a defect stopped the run; report it with the command line that ran it';

const createProgramCommand = ({ write, writeError }: ProgramWriters): Command =>
  new Command('constitution')
    .description(programDescription)
    .exitOverride()
    .configureOutput({
      outputError: (text, writeText) => {
        writeText(text);
      },
      writeErr: writeError,
      writeOut: write,
    });

// Why: no handler of an interrupt (exit-code-map-keeps-the-conventional-codes): a run is synchronous and takes
// seconds, and an interrupt ends it between two renames that each leave a file old or new.
const runLastResort = async ({ argv, build, writeError }: LastResortRun): Promise<ExitCode> => {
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

    writeError(`${DEFECT_MESSAGE}\n`);

    return ExitCode.Defect;
  }
};

const endOnOutputFailure = (error: unknown, writeError: (text: string) => void): ExitCode => {
  if (error instanceof Error && Reflect.get(error, 'code') === 'EPIPE') {
    return ExitCode.ClosedPipe;
  }

  writeError(`${DEFECT_MESSAGE}\n`);

  return ExitCode.Defect;
};

export { createProgramCommand, endOnOutputFailure, runLastResort };
