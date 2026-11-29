import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '@droneey/constitution-model';

import { FileTooLargeError, MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import type { Inspection } from '../../../domain/generation/value-objects';
import { PathKind } from '../../../domain/generation/value-objects';
import { pathOf } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import type { ProjectFiles } from '../project-files.port';

/** A project laid for a case: its folder and the port over it. */
interface LaidFiles {
  readonly files: ProjectFiles;
  readonly project: string;
}

/** What a case lays: files by path, and links by path to their target. */
interface FilesStart {
  readonly files: Readonly<Record<string, string>>;
  readonly links?: Readonly<Record<string, string>>;
}

/** The suite's input: its name and how it lays a project. */
interface ProjectFilesSuiteInput {
  readonly lay: (start: FilesStart) => LaidFiles;
  readonly name: string;
}

const BOOK = '.droneey/constitution/vendor/books/b';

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
  },
};

const oversized: FilesStart = {
  files: {
    [`${BOOK}/big.txt`]: 'b'.repeat(MAX_TEXT_BYTES + 1),
    'big.txt': 'b'.repeat(MAX_TEXT_BYTES + 1),
    'edge.txt': 'e'.repeat(MAX_TEXT_BYTES),
  },
};

const readEdge = ({ files, project }: LaidFiles): number | undefined =>
  files.readText(project, pathOf('edge.txt'))?.length;

const readBig =
  ({ files, project }: LaidFiles) =>
  (): unknown =>
    files.readText(project, pathOf('big.txt'));

const findBig =
  ({ files, project }: LaidFiles) =>
  (): unknown =>
    files.findBook(project, 'b');

const readAll = ({ files, project }: LaidFiles): readonly unknown[] => [
  files.readText(project, pathOf('a/a.txt')),
  files.readText(project, pathOf('a/none.txt')),
  files.listFolder(project, pathOf('a')),
  files.listFolder(project, pathOf('none')),
];

const inspectAll = ({ files, project }: LaidFiles): readonly Inspection[] =>
  [
    'real.txt',
    'none/x.txt',
    'a/b',
  ].map((path) => files.inspect(project, pathOf(path)));

const findBooks = ({ files, project }: LaidFiles): readonly (BookFiles | undefined)[] => [
  files.findBook(project, 'b'),
  files.findBook(project, 'none'),
];

const checkIsLinkSeen = ({ files, project }: LaidFiles): boolean => {
  const inspection = files.inspect(project, pathOf('link.txt'));

  return (
    inspection.kind === PathKind.Link &&
    inspection.realPath !== pathOf('link.txt') &&
    files.readText(project, pathOf('link.txt')) === undefined
  );
};

/** Runs the contract every ProjectFiles keeps, over a project the input lays. */
const runProjectFilesSuite = ({ lay, name }: ProjectFilesSuiteInput): void => {
  describe(name, () => {
    it('should read a file, none for an absent one, and list a folder at any depth when the project holds them', () => {
      // Act
      const read = readAll(lay(start));

      // Assert
      expect(read).toStrictEqual([
        'a',
        undefined,
        [
          'a/a.txt',
          'a/b/c.txt',
        ],
        [],
      ]);
    });

    it('should see a file, an absent one and a folder where they lie when none is a link', () => {
      // Act
      const inspections = inspectAll(lay(start));

      // Assert
      expect(inspections).toStrictEqual([
        {
          kind: PathKind.File,
          realPath: pathOf('real.txt'),
        },
        {
          kind: PathKind.Absent,
          realPath: pathOf('none/x.txt'),
        },
        {
          kind: PathKind.Other,
          realPath: pathOf('a/b'),
        },
      ]);
    });

    it('should see a link as a link that lies elsewhere and reads as none when a path is one', () => {
      // Act
      const isSeen = checkIsLinkSeen(lay(start));

      // Assert
      expect(isSeen).toBe(true);
    });

    it('should find a vendored book with its texts alone, and none for an absent one, when books are asked for', () => {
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
          name: 'b',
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
      expect(reads[1]).toThrow(new FileTooLargeError(`${BOOK}/big.txt`));
    });
  });
};

export { runProjectFilesSuite };
