import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import type { HookRunner } from '../../application/contracts';
import { HookStatus } from '../../application/contracts';

// Why: a hook is the project's own fix, run once per unit; past this bound a hung one has failed,
// so a write never waits for it.
const TIMEOUT_MILLISECONDS = 600_000;

// Why: a fix prints as it pleases, so its output is kept past the 1 MiB spawnSync keeps by default.
const MAX_BUFFER_BYTES = 268_435_456;

const createHookRunner = (): HookRunner => ({
  run: (project, folder, command) => {
    // Stryker disable next-line StringLiteral: a split gives at least one word, so the first is never absent
    const [file = '', ...words] = command.trim().split(/\s+/);
    // Why: the command is the project's own and its tools read variables no list here could name,
    // so it runs in the environment the person ran the write in.
    const run = spawnSync(file, words, {
      cwd: join(project, folder),
      maxBuffer: MAX_BUFFER_BYTES,
      timeout: TIMEOUT_MILLISECONDS,
    });

    if (run.status === 0) {
      return {
        status: HookStatus.Passed,
      };
    }

    return {
      code: run.status ?? undefined,
      output:
        run.error === undefined
          ? Buffer.concat([
              run.stdout,
              run.stderr,
            ]).toString()
          : run.error.message,
      status: HookStatus.Failed,
    };
  },
});

export { createHookRunner };
