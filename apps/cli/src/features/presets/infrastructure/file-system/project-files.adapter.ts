import type { Stats } from 'node:fs';
import { existsSync, lstatSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

import type { BookFiles } from '@droneey/constitution-model';

import type { ProjectFiles } from '../../application/contracts';
import type { Inspection } from '../../domain/generation/value-objects';
import { PathKind } from '../../domain/generation/value-objects';
import type { ProjectFolder } from '../../domain/shared/value-objects';
import { ProjectPath } from '../../domain/shared/value-objects';
import { readDiskBook } from './disk-book.utils';
import { checkIsAbsent, checkIsBlocked, readDiskText } from './disk-text.utils';

const writeRelative = (folder: string, path: string): string =>
  relative(folder, path).split(sep).join('/');

const tellKind = (stats: Stats): PathKind => {
  if (stats.isSymbolicLink()) {
    return PathKind.Link;
  }

  if (stats.isDirectory()) {
    return PathKind.Folder;
  }

  return stats.isFile() ? PathKind.File : PathKind.Other;
};

const readKind = (path: string): PathKind => {
  try {
    return tellKind(lstatSync(path));
  } catch (error) {
    if (!checkIsAbsent(error)) {
      throw error;
    }

    return checkIsBlocked(error) ? PathKind.Blocked : PathKind.Absent;
  }
};

// Why: an absent file lies where its nearest present folder really lies,
// so a link on the way is followed too, and one that leads nowhere gives no such place.
const findRealPath = (path: string): string | undefined => {
  if (existsSync(path)) {
    return realpathSync(path);
  }

  const parent = dirname(path);
  const folder = readKind(path) === PathKind.Link ? undefined : findRealPath(parent);

  return folder === undefined ? undefined : join(folder, relative(parent, path));
};

// Why: Bun's recursive `readdirSync` descends into a linked folder,
// so the walk is by hand and stops at each link.
const listFiles = (folder: string): readonly string[] =>
  (readKind(folder) === PathKind.Folder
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

// Why: only a file is a text of the project's, so a link or a folder reads as none:
// a link lies in a generated folder only to be removed.
const readText = (project: ProjectFolder, path: ProjectPath): string | undefined =>
  readKind(join(project, path)) === PathKind.File ? readDiskText(project, path) : undefined;

const createProjectFiles = (): ProjectFiles => {
  // Why: each unit finds a book through its own link to one installed copy,
  // so a copy is read from the disk once a run, by the folder its links lead to.
  const booksByFolder = new Map<string, BookFiles | undefined>();

  return {
    findBook: (project, folder, name): BookFiles | undefined => {
      const full = join(project, folder);
      const book = booksByFolder.getOrInsertComputed(findRealPath(full) ?? full, () =>
        readDiskBook({
          folder: full,
          name,
          writePath: (path) => writeRelative(project, path),
        }),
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
      const realPath = findRealPath(full);

      return {
        kind: readKind(full),
        realPath:
          realPath === undefined
            ? undefined
            : ProjectPath.read(writeRelative(realpathSync(project), realPath)),
      };
    },
    listFolder: (project, folder): readonly ProjectPath[] =>
      listFiles(join(project, folder))
        .map((path) => ProjectPath.require(writeRelative(project, path)))
        .toSorted(ProjectPath.compare),
    readText,
  };
};

export { createProjectFiles };
