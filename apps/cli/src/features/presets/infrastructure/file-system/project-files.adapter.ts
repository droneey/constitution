import type { Stats } from 'node:fs';
import { existsSync, lstatSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

import type { BookFiles } from '@droneey/constitution-model';

import type { ProjectFiles } from '../../application/contracts';
import type { Inspection } from '../../domain/generation/value-objects';
import { PathKind } from '../../domain/generation/value-objects';
import { ProjectPath } from '../../domain/shared/value-objects';
import { checkIsAbsent, readDiskText } from './disk-text.utils';

// Why: a project's own book comes before a vendored one of its name (§1 #8).
const BOOK_FOLDERS = [
  '.droneey/constitution/books',
  '.droneey/constitution/vendor/books',
] as const;

// Why: a text holding a NUL byte is a binary file, which no book copies (§1 #7).
const NUL = '\0';

const listFiles = (folder: string): readonly string[] => {
  if (!existsSync(folder)) {
    return [];
  }

  return readdirSync(folder, {
    recursive: true,
    withFileTypes: true,
  }).flatMap((entry) =>
    entry.isDirectory()
      ? []
      : [
          join(entry.parentPath, entry.name),
        ],
  );
};

const readProjectPath = (project: string, path: string): ProjectPath | undefined =>
  ProjectPath.read(relative(project, path).split(sep).join('/'));

// Why: an absent file lies where its nearest present folder really lies, so a link on the way is followed too.
const findRealPath = (path: string): string => {
  if (existsSync(path)) {
    return realpathSync(path);
  }

  const parent = dirname(path);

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

// Why: a link is no text of the project's, so it reads as none: one lies in a synced folder only to be removed.
const readText = (project: string, path: string): string | undefined =>
  readStats(join(project, path))?.isSymbolicLink() === true
    ? undefined
    : readDiskText(project, path);

const readBook = (project: string, folder: string, name: string): BookFiles => ({
  files: listFiles(folder).flatMap((path) => {
    const text = readText(project, relative(project, path).split(sep).join('/'));

    return text === undefined || text.includes(NUL)
      ? []
      : [
          {
            path: relative(folder, path).split(sep).join('/'),
            text,
          },
        ];
  }),
  name,
});

/** Creates the project files port over the disk, every path read from the project's root. */
const createProjectFiles = (): ProjectFiles => ({
  findBook: (project, name): BookFiles | undefined => {
    const folder = BOOK_FOLDERS.map((books) => join(project, books, name)).find((each) =>
      existsSync(each),
    );

    return folder === undefined ? undefined : readBook(project, folder, name);
  },
  inspect: (project, path): Inspection => {
    const full = join(project, path);

    return {
      kind: readKind(readStats(full)),
      realPath: readProjectPath(findRealPath(project), findRealPath(full)),
    };
  },
  listFolder: (project, folder): readonly ProjectPath[] =>
    listFiles(join(project, folder))
      .map((path) => readProjectPath(project, path))
      .filter((path) => path !== undefined)
      .toSorted(ProjectPath.compare),
  readText: (project, path): string | undefined => readText(project, path),
});

export { createProjectFiles };
