import type { BookFiles } from '@droneey/constitution-model';

import type { Inspection } from '../../domain/generation/value-objects';
import type { ProjectPath } from '../../domain/shared/value-objects';

/** The project's files on the disk, read from its root; a read of a file over the bound throws `FileTooLargeError`. */
interface ProjectFiles {
  /** Finds a declared book by name: in `.droneey/constitution/books/` first, then in its `vendor/books/`. */
  readonly findBook: (project: string, name: string) => BookFiles | undefined;
  /** Tells what lies at a path, a link, a file, a folder or nothing, and where it really lies. */
  readonly inspect: (project: string, path: ProjectPath) => Inspection;
  /** Lists every entry under a folder that is no folder, at any depth, a link among them; none for an absent folder. */
  readonly listFolder: (project: string, folder: ProjectPath) => readonly ProjectPath[];
  /** Reads a file's text; none for a file that is absent, or for a link that leads nowhere. */
  readonly readText: (project: string, path: ProjectPath) => string | undefined;
}

export type { ProjectFiles };
