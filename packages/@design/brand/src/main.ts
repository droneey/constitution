#!/usr/bin/env -S bun --no-env-file
import { runProgram } from './root';

process.exitCode = await runProgram({
  argv: process.argv.slice(2),
  cwd: process.cwd(),
  write: (text) => {
    process.stdout.write(text);
  },
  writeError: (text) => {
    process.stderr.write(text);
  },
});
