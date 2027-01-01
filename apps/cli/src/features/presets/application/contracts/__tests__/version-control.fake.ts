import { ProjectPath } from '../../../domain/shared/value-objects';
import type { VersionControl } from '../version-control.port';
import type { MemoryProject } from './memory-project.fixtures';

const listPaths = (paths: Iterable<string>): readonly ProjectPath[] =>
  [
    ...paths,
  ].flatMap((path) => {
    const read = ProjectPath.read(path);

    return read === undefined
      ? []
      : [
          read,
        ];
  });

const checkIsIgnored = (memory: MemoryProject, path: string): boolean =>
  memory.ignored.has(path) && !memory.tracked.has(path);

const createVersionControlFake = (memory: MemoryProject): VersionControl => ({
  listFiles: (_project) =>
    memory.isRepository
      ? listPaths(
          new Set([
            ...[
              ...memory.files.keys(),
              ...memory.links,
            ].filter((path) => !checkIsIgnored(memory, path)),
            ...memory.tracked,
          ]),
        )
      : undefined,
  listIgnored: (_project, paths) => paths.filter((path) => checkIsIgnored(memory, path)),
  listUnrestorable: (_project, paths) =>
    paths.filter(
      (path) =>
        checkIsIgnored(memory, path) || memory.files.get(path) !== memory.committed.get(path),
    ),
});

export { createVersionControlFake };
