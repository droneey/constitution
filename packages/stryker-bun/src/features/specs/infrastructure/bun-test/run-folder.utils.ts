import { chmodSync, lstatSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

const RUN_FOLDER_PREFIX = 'stryker-bun-run-';
const runFolderPattern = new RegExp(`^${RUN_FOLDER_PREFIX}(\\d+)-`);

const OWNER_ONLY_MODE = 0o700;

const noProcessErrorSchema = z.object({
  code: z.literal('ESRCH'),
});

const checkIsAlive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);

    return true;
  } catch (error) {
    // Why: the system refuses the signal to another user's process, which is alive all the same.
    return !noProcessErrorSchema.safeParse(error).success;
  }
};

// Why: a spec may shut a folder to its owner to make a read fail, and a shut folder is not removed;
// a link leads out of the run's folder, so what it leads to is left alone.
const openFolders = (path: string): void => {
  if (!lstatSync(path).isDirectory()) {
    return;
  }

  chmodSync(path, OWNER_ONLY_MODE);

  for (const name of readdirSync(path)) {
    openFolders(join(path, name));
  }
};

const removeRunFolder = (folderPath: string): void => {
  try {
    openFolders(folderPath);
    rmSync(folderPath, {
      recursive: true,
    });
    // Why: a program a spec left running, or another worker, may change the folder meanwhile;
    // the verdict of the run stands all the same, and a later worker removes what is left.
    // ast-grep-ignore: failure-never-dropped-unread@typescript
  } catch {}
};

const holdRunFolder = (
  tempFolderPath: string,
): Disposable & {
  readonly path: string;
} => {
  const path = mkdtempSync(join(tempFolderPath, `${RUN_FOLDER_PREFIX}${process.pid}-`));

  return {
    path,
    [Symbol.dispose]: (): void => {
      removeRunFolder(path);
    },
  };
};

const removeAbandonedRunFolders = (tempFolderPath: string): void => {
  for (const entry of readdirSync(tempFolderPath, {
    withFileTypes: true,
  })) {
    const match = runFolderPattern.exec(entry.name);

    if (entry.isDirectory() && match !== null && !checkIsAlive(Number(match[1]))) {
      removeRunFolder(join(tempFolderPath, entry.name));
    }
  }
};

export { holdRunFolder, removeAbandonedRunFolders };
