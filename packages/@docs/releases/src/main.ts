#!/usr/bin/env -S bun --no-env-file
import { runProgram } from './root';

process.exitCode = await runProgram({
  argv: process.argv.slice(2),
  env: process.env,
  fetch,
  listenForStop: (signal, onStop) => {
    process.once(signal, onStop);
  },
  writeError: (text) => {
    process.stderr.write(text);
  },
});
