import { describe, expect, it } from 'bun:test';

import { pathOf } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import type { VersionControl } from '../version-control.port';

/** A project laid for a case: its folder and the port over it. */
interface LaidRepository {
  readonly project: string;
  readonly versionControl: VersionControl;
}

/** What a case lays: files by path, the paths git ignores, and whether the folder is a repository. */
interface RepositoryStart {
  readonly files: Readonly<Record<string, string>>;
  readonly ignored: readonly string[];
  readonly isRepository: boolean;
}

/** The suite's input: its name and how it lays a project. */
interface VersionControlSuiteInput {
  readonly lay: (start: RepositoryStart) => LaidRepository;
  readonly name: string;
}

const start: RepositoryStart = {
  files: {
    'a.txt': 'a',
    'b.log': 'b',
    'd/c.txt': 'c',
  },
  ignored: [
    'b.log',
  ],
  isRepository: true,
};

const listAll = ({ project, versionControl }: LaidRepository): readonly unknown[] => [
  versionControl.listFiles(project)?.filter((path) => !path.startsWith('.git')),
  versionControl.listIgnored(project, [
    pathOf('a.txt'),
    pathOf('b.log'),
  ]),
  versionControl.listIgnored(project, []),
];

/** Runs the contract every VersionControl keeps, over a project the input lays. */
const runVersionControlSuite = ({ lay, name }: VersionControlSuiteInput): void => {
  describe(name, () => {
    it('should list the files it does not ignore and tell the ignored ones when the folder is a repository', () => {
      // Act
      const listed = listAll(lay(start));

      // Assert
      expect(listed).toStrictEqual([
        [
          pathOf('a.txt'),
          pathOf('d/c.txt'),
        ],
        [
          pathOf('b.log'),
        ],
        [],
      ]);
    });

    it('should list no files when the folder is in no repository', () => {
      // Arrange
      const { project, versionControl } = lay({
        ...start,
        isRepository: false,
      });

      // Act
      const files = versionControl.listFiles(project);

      // Assert
      expect(files).toBeUndefined();
    });
  });
};

export { runVersionControlSuite };
