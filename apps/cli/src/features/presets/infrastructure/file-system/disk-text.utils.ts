import { closeSync, fstatSync, openSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FileTooLargeError, MAX_TEXT_BYTES } from '../../domain/generation/errors';
import type { ProjectFolder, ProjectPath } from '../../domain/shared/value-objects';

const checkIsAbsent = (error: unknown): boolean =>
  // Stryker disable next-line ConditionalExpression,LogicalOperator: node:fs throws only Errors that carry a code, so the check only narrows the type
  error instanceof Error &&
  'code' in error &&
  (error.code === 'ENOENT' || error.code === 'ENOTDIR');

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
 * @throws {FileTooLargeError} when the file holds more than `MAX_TEXT_BYTES`,
 * sized before any byte is read
 */
const readDiskText = (project: ProjectFolder, path: ProjectPath): string | undefined => {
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
