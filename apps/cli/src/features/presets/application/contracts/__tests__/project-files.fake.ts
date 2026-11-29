import type { BookFiles } from '@droneey/constitution-model';

import { FileTooLargeError, MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import { PathKind } from '../../../domain/generation/value-objects';
import { ProjectPath } from '../../../domain/shared/value-objects';
import type { ProjectFiles } from '../project-files.port';
import type { MemoryProject } from './memory-project.fixtures';

const BOOK_FOLDERS = [
  '.droneey/constitution/books',
  '.droneey/constitution/vendor/books',
] as const;

// Why: a file is read as the disk reads it, none past the bound.
const readBounded = (path: string, text: string): string => {
  if (Buffer.byteLength(text) > MAX_TEXT_BYTES) {
    throw new FileTooLargeError(path);
  }

  return text;
};

// Why: a book is found as the disk holds it, its own folder first, and a text holding a NUL byte is no file of it.
const findBook = (memory: MemoryProject, name: string): BookFiles | undefined => {
  const folder = BOOK_FOLDERS.map((books) => `${books}/${name}/`).find((each) =>
    [
      ...memory.files.keys(),
    ].some((path) => path.startsWith(each)),
  );

  return folder === undefined
    ? undefined
    : {
        files: [
          ...memory.files,
        ].flatMap(([path, text]) =>
          path.startsWith(folder) && !text.includes('\0')
            ? [
                {
                  path: path.slice(folder.length),
                  text: readBounded(path, text),
                },
              ]
            : [],
        ),
        name,
      };
};

// Why: a path some file lies below is a folder.
const readFolderKind = (memory: MemoryProject, path: string): PathKind =>
  [
    ...memory.files.keys(),
  ].some((each) => each.startsWith(`${path}/`))
    ? PathKind.Other
    : PathKind.Absent;

/** The disk of a memory project: a link lies nowhere inside it, and every other path where it is. */
const createProjectFilesFake = (memory: MemoryProject): ProjectFiles => ({
  findBook: (_project, name) => findBook(memory, name),
  inspect: (_project, path) => {
    if (memory.links.has(path)) {
      return {
        kind: PathKind.Link,
        realPath: undefined,
      };
    }

    return {
      kind: memory.files.has(path) ? PathKind.File : readFolderKind(memory, path),
      realPath: path,
    };
  },
  listFolder: (_project, folder) =>
    [
      ...memory.files.keys(),
    ]
      .filter((path) => path.startsWith(`${folder}/`))
      .flatMap((path) => {
        const read = ProjectPath.read(path);

        return read === undefined
          ? []
          : [
              read,
            ];
      })
      .toSorted(ProjectPath.compare),
  readText: (_project, path) => {
    const text = memory.links.has(path) ? undefined : memory.files.get(path);

    return text === undefined ? undefined : readBounded(path, text);
  },
});

export { createProjectFilesFake };
