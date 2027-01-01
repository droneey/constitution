#!/usr/bin/env -S bun --no-env-file
import { homedir } from 'node:os';

import { runProgram } from './root';

process.exitCode = await runProgram({
  argv: process.argv.slice(2),
  cwd: process.cwd(),
  env: process.env,
  exit: (code) => {
    process.exit(code);
  },
  home: homedir(),
  place: {
    entryFolder: import.meta.dir,
    execPath: process.execPath,
    isCompiled: Bun.isStandaloneExecutable,
  },
  platform: process.platform,
  stderr: process.stderr,
  stdin: process.stdin,
  stdout: process.stdout,
});
