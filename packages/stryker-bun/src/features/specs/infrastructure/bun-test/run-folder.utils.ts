import { chmodSync, mkdtempSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { recognise } from '#/libs/errors';

const RUN_FOLDER_PREFIX = 'stryker-bun-run-';
const OWNER_ONLY_MODE = 0o700;

const checkHasCode = (caught: unknown, codes: readonly string[]): boolean =>
  // Stryker disable next-line ConditionalExpression,LogicalOperator: the system's calls throw only Errors that carry a code, so the check only narrows the type
  caught instanceof Error && 'code' in caught && codes.includes(String(caught.code));

const checkIsAlive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);

    return true;
  } catch (error) {
    // Why: the system refuses the signal to another user's process, which is alive all the same.
    return !checkHasCode(error, [
      'ESRCH',
    ]);
  }
};

const createRunFolder = (tempFolderPath: string): string =>
  mkdtempSync(join(tempFolderPath, `${RUN_FOLDER_PREFIX}${process.pid}-`));

// Why: a spec may shut a folder to its owner to make a read fail, and a shut folder is not removed.
const openFolders = (folderPath: string): void => {
  chmodSync(folderPath, OWNER_ONLY_MODE);

  for (const entry of readdirSync(folderPath, {
    withFileTypes: true,
  })) {
    if (entry.isDirectory()) {
      openFolders(join(folderPath, entry.name));
    }
  }
};

const removeRunFolder = (folderPath: string): void => {
  openFolders(folderPath);
  rmSync(folderPath, {
    recursive: true,
  });
};

const holdRunFolder = (
  tempFolderPath: string,
): Disposable & {
  readonly path: string;
} => {
  const path = createRunFolder(tempFolderPath);

  return {
    path,
    [Symbol.dispose]: (): void => {
      removeRunFolder(path);
    },
  };
};

const removeAbandonedRunFolder = (folderPath: string): void => {
  const claimedPath = createRunFolder(dirname(folderPath));

  try {
    // Why: Stryker's workers start at once and find the same folder, and only one of them moves it;
    // another user's folder is that user's to remove.
    renameSync(folderPath, claimedPath);
  } catch (error) {
    recognise({
      caught: error,
      isRecognised: (caught) =>
        checkHasCode(caught, [
          'ENOENT',
          // Stryker disable next-line StringLiteral: the system refuses only another user's folder so, and the specs run as one user
          'EPERM',
        ]),
    });
  }

  removeRunFolder(claimedPath);
};

const listAbandonedRunFolders = (tempFolderPath: string): readonly string[] =>
  readdirSync(tempFolderPath)
    .filter(
      (folderName) =>
        folderName.startsWith(RUN_FOLDER_PREFIX) &&
        !checkIsAlive(Number.parseInt(folderName.slice(RUN_FOLDER_PREFIX.length), 10)),
    )
    .map((folderName) => join(tempFolderPath, folderName));

export { holdRunFolder, listAbandonedRunFolders, removeAbandonedRunFolder };
