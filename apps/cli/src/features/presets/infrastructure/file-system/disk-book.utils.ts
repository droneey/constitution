import type { BookFiles } from '@droneey/constitution-model';
import { BookFileTooLargeError, readBookFolder } from '@droneey/constitution-model/book-folder';

import { FileTooLargeError } from '../../domain/generation/errors';

interface DiskBook {
  readonly folder: string;
  readonly name: string;
  readonly writePath: (path: string) => string;
}

/** @throws {FileTooLargeError} when a file of the book holds more than the model's bound */
const readDiskBook = ({ folder, name, writePath }: DiskBook): BookFiles | undefined => {
  try {
    return readBookFolder(folder, name);
  } catch (error) {
    throw error instanceof BookFileTooLargeError
      ? new FileTooLargeError(writePath(error.path))
      : error;
  }
};

export { readDiskBook };
