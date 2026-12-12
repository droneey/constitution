import type { ProjectFolder, ProjectPath } from '../../domain/shared/value-objects';

interface VersionControl {
  readonly listFiles: (project: ProjectFolder) => readonly ProjectPath[] | undefined;
  readonly listIgnored: (
    project: ProjectFolder,
    paths: readonly ProjectPath[],
  ) => readonly ProjectPath[];
  // Why: what git cannot give back as it stands:
  // a file untracked, ignored, or changed since its last commit.
  readonly listUnrestorable: (
    project: ProjectFolder,
    paths: readonly ProjectPath[],
  ) => readonly ProjectPath[];
}

export type { VersionControl };
