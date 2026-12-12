#!/usr/bin/env -S bun --no-env-file
import { homedir } from 'node:os';
import { createInterface } from 'node:readline/promises';

import { endOnOutputFailure } from './presentation/bindings';
import { createProcessDefectLog, createProcessThemes, runProgram } from './root';

const writeError = (text: string): void => {
  process.stderr.write(text);
};

const defectLog = createProcessDefectLog({
  env: process.env,
  home: homedir(),
  platform: process.platform,
});

const themes = createProcessThemes({
  env: process.env,
  isErrorTerminal: process.stderr.isTTY,
  isOutputTerminal: process.stdout.isTTY,
});

// Why: Bun throws a closed pipe's EPIPE with its stack and exits 1,
// so the program ends the run by its exit map.
process.stdout.on('error', (error) => {
  process.exit(
    endOnOutputFailure(error, {
      defectLog,
      errorTheme: themes.error,
      writeError,
    }),
  );
});

// Why: a prompt is asked on the standard error,
// which a pipe of the result leaves to the person at the terminal.
const ask = async (question: string): Promise<string> => {
  const lines = createInterface({
    input: process.stdin,
    output: process.stderr,
  });

  try {
    return await lines.question(question);
  } finally {
    lines.close();
  }
};

process.exitCode = await runProgram({
  ...(process.stdin.isTTY
    ? {
        ask,
      }
    : {}),
  argv: process.argv.slice(2),
  cwd: process.cwd(),
  defectLog,
  env: process.env,
  themes,
  write: (text) => {
    process.stdout.write(text);
  },
  writeError,
});
