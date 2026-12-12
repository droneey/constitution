import type { BookFiles } from '@droneey/constitution-model';

import type { Inspection } from '../../domain/generation/value-objects';
import type { ProjectFolder, ProjectPath } from '../../domain/shared/value-objects';

interface ProjectFiles {
  /**
   * Reads the book that lies in a folder of the project, named by the name it was looked for by,
   * or none where the folder is absent.
   *
   * @throws {FileTooLargeError} when a file of the book holds more than `MAX_TEXT_BYTES`
   */
  readonly findBook: (
    project: ProjectFolder,
    folder: ProjectPath,
    name: string,
  ) => BookFiles | undefined;
  readonly inspect: (project: ProjectFolder, path: ProjectPath) => Inspection;
  readonly listFolder: (project: ProjectFolder, folder: ProjectPath) => readonly ProjectPath[];
  /** @throws {FileTooLargeError} when the file holds more than `MAX_TEXT_BYTES` */
  readonly readText: (project: ProjectFolder, path: ProjectPath) => string | undefined;
}

export type { ProjectFiles };
