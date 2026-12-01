import { describe, expect, it } from 'bun:test';

import type { ProjectFolder } from '../../../domain/shared/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import type { VersionControl } from '../version-control.port';

interface LaidRepository {
  readonly project: ProjectFolder;
  readonly versionControl: VersionControl;
}

interface RepositoryStart {
  readonly committed: Readonly<Record<string, string>>;
  readonly files: Readonly<Record<string, string>>;
  readonly ignored: readonly string[];
  readonly isRepository: boolean;
}

interface VersionControlSuiteInput {
  readonly lay: (start: RepositoryStart) => LaidRepository;
  readonly name: string;
}

const start: RepositoryStart = {
  committed: {},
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
    buildPath('a.txt'),
    buildPath('b.log'),
  ]),
  versionControl.listIgnored(project, []),
];

const runVersionControlSuite = ({ lay, name }: VersionControlSuiteInput): void => {
  describe(name, () => {
    it('should list the files it does not ignore and tell the ignored ones when the folder is a repository', () => {
      // Act
      const listed = listAll(lay(start));

      // Assert
      expect(listed).toStrictEqual([
        [
          buildPath('a.txt'),
          buildPath('d/c.txt'),
        ],
        [
          buildPath('b.log'),
        ],
        [],
      ]);
    });

    it('should tell the files git cannot restore as they stand when they are untracked, ignored or changed since their commit', () => {
      // Arrange
      const { project, versionControl } = lay({
        committed: {
          'a.txt': 'a',
          'd/c.txt': 'c',
        },
        files: {
          'b.log': 'b',
          'd/c.txt': 'changed',
          'e.txt': 'e',
        },
        ignored: [
          'b.log',
        ],
        isRepository: true,
      });

      // Act
      const unrestorable = [
        versionControl.listUnrestorable(
          project,
          [
            'a.txt',
            'b.log',
            'd/c.txt',
            'e.txt',
          ].map(buildPath),
        ),
        versionControl.listUnrestorable(project, []),
      ];

      // Assert
      expect(unrestorable).toStrictEqual([
        [
          'b.log',
          'd/c.txt',
          'e.txt',
        ].map(buildPath),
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
