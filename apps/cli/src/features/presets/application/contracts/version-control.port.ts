import type { ProjectPath } from '../../domain/shared/value-objects';

/** The project's version control: git, each call bounded by its own timeout (V#9). */
interface VersionControl {
  /** Lists the files git tracks or finds untracked and does not ignore; none when the folder is in no repository. */
  readonly listFiles: (project: string) => readonly ProjectPath[] | undefined;
  /** Lists those of the paths git ignores. */
  readonly listIgnored: (project: string, paths: readonly ProjectPath[]) => readonly ProjectPath[];
}

export type { VersionControl };
