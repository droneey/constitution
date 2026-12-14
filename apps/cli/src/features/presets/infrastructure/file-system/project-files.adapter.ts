import type { Stats } from 'node:fs';
import { existsSync, lstatSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

import type { BookFiles } from '@droneey/constitution-model';
import { BookFileTooLargeError, readBookFolder } from '@droneey/constitution-model/book-folder';

import type { ProjectFiles } from '../../application/contracts';
import { FileTooLargeError } from '../../domain/generation/errors';
import type { Inspection } from '../../domain/generation/value-objects';
import { PathKind } from '../../domain/generation/value-objects';
import type { ProjectFolder } from '../../domain/shared/value-objects';
import { ProjectPath } from '../../domain/shared/value-objects';
import { checkIsAbsent, readDiskText } from './disk-text.utils';

// Why: Bun's recursive `readdirSync` descends into a linked folder,
// so the walk is by hand and stops at each link.
const listFiles = (folder: string): readonly string[] =>
  (existsSync(folder)
    ? readdirSync(folder, {
        withFileTypes: true,
      })
    : []
  ).flatMap((entry) => {
    const path = join(folder, entry.name);

    return entry.isDirectory()
      ? listFiles(path)
      : [
          path,
        ];
  });

interface PathUnder {
  readonly folder: string;
  readonly path: string;
}

const readProjectPath = ({ folder, path }: PathUnder): ProjectPath | undefined =>
  ProjectPath.read(relative(folder, path).split(sep).join('/'));

// Why: an absent file lies where its nearest present folder really lies,
// so a link on the way is followed too.
const findRealPath = (path: string): string => {
  if (existsSync(path)) {
    return realpathSync(path);
  }

  const parent = dirname(path);

  // Stryker disable next-line ConditionalExpression: the root always exists, so the walk returns at it before it would climb past it
  return parent === path ? path : join(findRealPath(parent), relative(parent, path));
};

const readStats = (path: string): Stats | undefined => {
  try {
    return lstatSync(path);
  } catch (error) {
    if (checkIsAbsent(error)) {
      return;
    }

    throw error;
  }
};

const readKind = (stats: Stats | undefined): PathKind => {
  if (stats === undefined) {
    return PathKind.Absent;
  }

  if (stats.isSymbolicLink()) {
    return PathKind.Link;
  }

  return stats.isFile() ? PathKind.File : PathKind.Other;
};

// Why: a link is no text of the project's, so it reads as none:
// one lies in a synced folder only to be removed.
const readText = (project: ProjectFolder, path: ProjectPath): string | undefined =>
  readStats(join(project, path))?.isSymbolicLink() === true
    ? undefined
    : readDiskText(project, path);

const toProjectPath = (project: ProjectFolder, path: string): string =>
  relative(project, path).split(sep).join('/');

/** @throws {FileTooLargeError} when a file of the book holds more than the model's bound */
const findBook = (
  project: ProjectFolder,
  folder: ProjectPath,
  name: string,
): BookFiles | undefined => {
  try {
    return readBookFolder(join(project, folder), name);
  } catch (error) {
    throw error instanceof BookFileTooLargeError
      ? new FileTooLargeError(toProjectPath(project, error.path))
      : error;
  }
};

const createProjectFiles = (): ProjectFiles => {
  // Why: each unit finds a book through its own link to one installed copy,
  // so a copy is read from the disk once a run, by the folder its links lead to.
  const booksByFolder = new Map<string, BookFiles | undefined>();

  return {
    findBook: (project, folder, name): BookFiles | undefined => {
      const book = booksByFolder.getOrInsertComputed(findRealPath(join(project, folder)), () =>
        findBook(project, folder, name),
      );

      return book === undefined
        ? undefined
        : {
            ...book,
            name,
          };
    },
    inspect: (project, path): Inspection => {
      const full = join(project, path);

      return {
        kind: readKind(readStats(full)),
        realPath: readProjectPath({
          folder: findRealPath(project),
          path: findRealPath(full),
        }),
      };
    },
    listFolder: (project, folder): readonly ProjectPath[] =>
      listFiles(join(project, folder))
        .map((path) => ProjectPath.require(toProjectPath(project, path)))
        .toSorted(ProjectPath.compare),
    readText: (project, path): string | undefined => readText(project, path),
  };
};

export { createProjectFiles };
