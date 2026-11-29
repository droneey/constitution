import { closeSync, fstatSync, openSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FileTooLargeError, MAX_TEXT_BYTES } from '../../domain/generation/errors';

// Why: a path nothing lies at, or past a file, is absent; any other failure, a folder or a refused read among them, is
// a defect the caller sees.
const checkIsAbsent = (error: unknown): boolean =>
  error instanceof Error &&
  'code' in error &&
  (error.code === 'ENOENT' || error.code === 'ENOTDIR');

/** A file descriptor held by a scope, closed on every path out of it. */
const holdDescriptor = (
  descriptor: number,
): Disposable & {
  readonly descriptor: number;
} => ({
  descriptor,
  [Symbol.dispose]: (): void => {
    closeSync(descriptor);
  },
});

const openText = (path: string): number | undefined => {
  try {
    return openSync(path, 'r');
  } catch (error) {
    if (checkIsAbsent(error)) {
      return;
    }

    throw error;
  }
};

/**
 * Reads a project file's text from the disk, the one reader of the port and the runner; none when nothing lies there.
 * Throws `FileTooLargeError` for a file over `MAX_TEXT_BYTES`, sized before any byte of it is read.
 */
const readDiskText = (project: string, path: string): string | undefined => {
  const descriptor = openText(join(project, path));

  if (descriptor === undefined) {
    return;
  }

  using file = holdDescriptor(descriptor);

  if (fstatSync(file.descriptor).size > MAX_TEXT_BYTES) {
    throw new FileTooLargeError(path);
  }

  return readFileSync(file.descriptor, 'utf8');
};

export { checkIsAbsent, holdDescriptor, readDiskText };
