import type { BookFiles } from '@droneey/constitution-model';

import { FileTooLargeError, MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import { PathKind } from '../../../domain/generation/value-objects';
import { ProjectPath } from '../../../domain/shared/value-objects';
import type { ProjectFiles } from '../project-files.port';
import type { MemoryProject } from './memory-project.fixtures';

const readBounded = (path: string, text: string): string => {
  if (Buffer.byteLength(text) > MAX_TEXT_BYTES) {
    throw new FileTooLargeError(path);
  }

  return text;
};

const findBook = (memory: MemoryProject, at: string, name: string): BookFiles | undefined => {
  const folder = at === '' ? '' : `${at}/`;

  return memory.files.keys().some((path) => path.startsWith(folder))
    ? {
        files: [
          ...memory.files,
        ].flatMap(([path, text]) =>
          path.startsWith(folder) && !text.includes('\0') && !memory.links.has(path)
            ? [
                {
                  path: path.slice(folder.length),
                  text: readBounded(path, text),
                },
              ]
            : [],
        ),
        grammars: [],
        name,
      }
    : undefined;
};

const readFolderKind = (memory: MemoryProject, path: string): PathKind => {
  if (
    memory.files
      .keys()
      .toArray()
      .concat(...memory.links)
      .some((each) => each.startsWith(`${path}/`))
  ) {
    return PathKind.Folder;
  }

  return memory.files.keys().some((each) => path.startsWith(`${each}/`))
    ? PathKind.Blocked
    : PathKind.Absent;
};

const createProjectFilesFake = (memory: MemoryProject): ProjectFiles => ({
  findBook: (_project, folder, name) => findBook(memory, folder, name),
  inspect: (_project, path) => {
    if (memory.links.has(path)) {
      return {
        kind: PathKind.Link,
        realPath: undefined,
      };
    }

    return {
      kind: memory.files.has(path) ? PathKind.File : readFolderKind(memory, path),
      realPath: memory.links.keys().some((link) => path.startsWith(`${link}/`)) ? undefined : path,
    };
  },
  listFolder: (_project, folder) =>
    [
      ...new Set([
        ...memory.files.keys(),
        ...memory.links,
      ]),
    ]
      .filter((path) => path.startsWith(`${folder}/`) && !memory.links.has(folder))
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
