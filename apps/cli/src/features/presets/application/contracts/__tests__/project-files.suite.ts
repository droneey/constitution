import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '@droneey/constitution-model';

import { FileTooLargeError, MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import type { Inspection } from '../../../domain/generation/value-objects';
import { PathKind } from '../../../domain/generation/value-objects';
import type { ProjectFolder } from '../../../domain/shared/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import type { ProjectFiles } from '../project-files.port';

interface LaidProject {
  readonly files: ProjectFiles;
  readonly project: ProjectFolder;
}

interface FilesStart {
  readonly files: Readonly<Record<string, string>>;
  readonly links?: Readonly<Record<string, string>>;
}

interface ProjectFilesSuiteInput {
  readonly lay: (start: FilesStart) => LaidProject;
  readonly name: string;
}

const BOOK = 'node_modules/b';

const start: FilesStart = {
  files: {
    [`${BOOK}/book.yaml`]: 'id: b\n',
    [`${BOOK}/copied/x.png`]: 'PNG\0',
    'a/b/c.txt': 'c',
    'a/a.txt': 'a',
    'real.txt': 'r',
  },
  links: {
    'link.txt': 'real.txt',
    nowhere: 'gone',
  },
};

const oversized: FilesStart = {
  files: {
    [`${BOOK}/core/big.txt`]: 'b'.repeat(MAX_TEXT_BYTES + 1),
    'big.txt': 'b'.repeat(MAX_TEXT_BYTES + 1),
    'edge.txt': 'e'.repeat(MAX_TEXT_BYTES),
  },
};

const readEdge = ({ files, project }: LaidProject): number | undefined =>
  files.readText(project, buildPath('edge.txt'))?.length;

const readBig =
  ({ files, project }: LaidProject) =>
  (): unknown =>
    files.readText(project, buildPath('big.txt'));

const findBig =
  ({ files, project }: LaidProject) =>
  (): unknown =>
    files.findBook(project, buildPath(BOOK), './node_modules/b');

const readAll = ({ files, project }: LaidProject): readonly unknown[] => [
  files.readText(project, buildPath('a/a.txt')),
  files.readText(project, buildPath('a/none.txt')),
  files.readText(project, buildPath('a/b')),
  files.listFolder(project, buildPath('a')),
  files.listFolder(project, buildPath('none')),
  files.listFolder(project, buildPath('real.txt')),
];

const inspectAll = ({ files, project }: LaidProject): readonly Inspection[] =>
  [
    'real.txt',
    'none/x.txt',
    'a/b',
    'real.txt/x.txt',
  ].map((path) => files.inspect(project, buildPath(path)));

const findBooks = ({ files, project }: LaidProject): readonly (BookFiles | undefined)[] => [
  files.findBook(project, buildPath(BOOK), './node_modules/b'),
  files.findBook(project, buildPath('node_modules/none'), 'none'),
];

const checkIsLinkSeen = ({ files, project }: LaidProject): boolean => {
  const inspection = files.inspect(project, buildPath('link.txt'));

  return (
    inspection.kind === PathKind.Link &&
    inspection.realPath !== buildPath('link.txt') &&
    files.readText(project, buildPath('link.txt')) === undefined
  );
};

const runProjectFilesSuite = ({ lay, name }: ProjectFilesSuiteInput): void => {
  describe(name, () => {
    it('should read a file, none for an absent one or a folder, and list a folder at any depth, nothing for a file, when the project holds them', () => {
      // Act
      const read = readAll(lay(start));

      // Assert
      expect(read).toStrictEqual([
        'a',
        undefined,
        undefined,
        [
          'a/a.txt',
          'a/b/c.txt',
        ],
        [],
        [],
      ]);
    });

    it('should see a file, an absent one, a folder and a path below a file where they lie when none is a link', () => {
      // Act
      const inspections = inspectAll(lay(start));

      // Assert
      expect(inspections).toStrictEqual([
        {
          kind: PathKind.File,
          realPath: buildPath('real.txt'),
        },
        {
          kind: PathKind.Absent,
          realPath: buildPath('none/x.txt'),
        },
        {
          kind: PathKind.Folder,
          realPath: buildPath('a/b'),
        },
        {
          kind: PathKind.Blocked,
          realPath: buildPath('real.txt/x.txt'),
        },
      ]);
    });

    it('should inspect a path below a link to nothing as absent, with no real path', () => {
      // Arrange
      const { files, project } = lay(start);

      // Act
      const inspection = files.inspect(project, buildPath('nowhere/x.txt'));

      // Assert
      expect(inspection).toStrictEqual({
        kind: PathKind.Absent,
        realPath: undefined,
      });
    });

    it('should see a link as a link that lies elsewhere and reads as none when a path is one', () => {
      // Act
      const isSeen = checkIsLinkSeen(lay(start));

      // Assert
      expect(isSeen).toBe(true);
    });

    it('should find a book in its folder with its texts alone, named as it was asked for, and none in an absent folder', () => {
      // Act
      const books = findBooks(lay(start));

      // Assert
      expect(books).toStrictEqual([
        {
          files: [
            {
              path: 'book.yaml',
              text: 'id: b\n',
            },
          ],
          grammars: [],
          name: './node_modules/b',
        },
        undefined,
      ]);
    });

    it('should read a file of the bound whole when it holds that many bytes', () => {
      // Act
      const length = readEdge(lay(oversized));

      // Assert
      expect(length).toBe(MAX_TEXT_BYTES);
    });

    it('should throw FileTooLargeError naming the path when a file holds more than the bound', () => {
      // Arrange
      const laid = lay(oversized);

      // Act
      const reads = [
        readBig(laid),
        findBig(laid),
      ];

      // Assert
      expect(reads[0]).toThrow(new FileTooLargeError('big.txt'));
      expect(reads[1]).toThrow(new FileTooLargeError(`${BOOK}/core/big.txt`));
    });
  });
};

export { runProjectFilesSuite };
