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

const createVersionControlFake = (memory: MemoryProject): VersionControl => ({
  listFiles: (_project) =>
    memory.isRepository
      ? listPaths([
          ...memory.files.keys(),
          ...memory.tracked,
        ]).filter((path) => !memory.ignored.has(path))
      : undefined,
  listIgnored: (_project, paths) => paths.filter((path) => memory.ignored.has(path)),
  listUnrestorable: (_project, paths) =>
    paths.filter(
      (path) => memory.ignored.has(path) || memory.files.get(path) !== memory.committed.get(path),
    ),
});

export { createVersionControlFake };
