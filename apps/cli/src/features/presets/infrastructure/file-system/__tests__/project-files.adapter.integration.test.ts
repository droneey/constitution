import { chmodSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { layFolder, removeLaidFolders } from '#/__tests__/temp-folder.fixtures';

import { runProjectFilesSuite } from '../../../application/contracts/__tests__/project-files.suite';
import { PathKind } from '../../../domain/generation/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createProjectFiles } from '../project-files.adapter';

afterAll(removeLaidFolders);

// Why: each descriptor the process holds open is an entry of `/dev/fd`,
// so a file left open shows as one more.
const countOpenFiles = (): number => readdirSync('/dev/fd').length;

runProjectFilesSuite({
  lay: (start) => ({
    files: createProjectFiles(),
    project: layFolder(start),
  }),
  name: 'the project files adapter over the disk',
});

describe('the project files adapter over the disk, listing', () => {
  it('should list nothing in a synced folder whose only entry is an empty `.tmp/`', () => {
    // Arrange
    const project = layFolder({
      files: {},
    });

    mkdirSync(join(project, 'presets.gen/.tmp'), {
      recursive: true,
    });

    // Act
    const listed = createProjectFiles().listFolder(project, buildPath('presets.gen'));

    // Assert
    expect(listed).toStrictEqual([]);
  });
});

describe('the project files adapter over the disk, reading', () => {
  it('should read no text when a file lies on the path', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
    });

    // Act
    const read = createProjectFiles().readText(project, buildPath('a.txt/b.txt'));

    // Assert
    expect(read).toBeUndefined();
  });

  it('should list a link in a folder as one path, not the files of the folder it leads to', () => {
    // Arrange
    const project = layFolder({
      files: {
        'listed/a.txt': 'a',
        'real/b.txt': 'b',
      },
      links: {
        'listed/linked': '../real',
      },
    });

    // Act
    const listed = createProjectFiles().listFolder(project, buildPath('listed'));

    // Assert
    expect(listed).toStrictEqual([
      buildPath('listed/a.txt'),
      buildPath('listed/linked'),
    ]);
  });

  it('should see an absent file where its folder really lies when a folder on the path is a link', () => {
    // Arrange
    const project = layFolder({
      files: {
        'real/.keep': '',
      },
      links: {
        linked: 'real',
      },
    });

    // Act
    const inspection = createProjectFiles().inspect(project, buildPath('linked/none.txt'));

    // Assert
    expect(inspection).toStrictEqual({
      kind: PathKind.Absent,
      realPath: buildPath('real/none.txt'),
    });
  });

  it('should close the file when it reads its text', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
    });
    const before = countOpenFiles();

    // Act
    createProjectFiles().readText(project, buildPath('a.txt'));

    // Assert
    expect(countOpenFiles()).toBe(before);
  });

  it('should leave a link out of a book when the book holds one', () => {
    // Arrange
    const project = layFolder({
      files: {
        '.droneey/constitution/books/b/book.yaml': 'id: b\n',
      },
      links: {
        '.droneey/constitution/books/b/link.yaml': 'book.yaml',
      },
    });

    // Act
    const book = createProjectFiles().findBook(
      project,
      buildPath('.droneey/constitution/books/b'),
      'b',
    );

    // Assert
    expect(book).toStrictEqual({
      files: [
        {
          path: 'book.yaml',
          text: 'id: b\n',
        },
      ],
      name: 'b',
    });
  });

  it("should read a book through the link its package manager installed it as, in the unit's own folder", () => {
    // Arrange
    const project = layFolder({
      files: {
        'apps/a/node_modules/.keep': '',
        'packages/b/book.yaml': 'id: b\n',
        'packages/b/core/chapter.yaml': 'requires: []\n',
      },
      links: {
        'apps/a/node_modules/b': '../../../packages/b',
      },
    });

    // Act
    const book = createProjectFiles().findBook(
      project,
      buildPath('apps/a/node_modules/b'),
      './node_modules/b',
    );

    // Assert
    expect(book).toStrictEqual({
      files: [
        {
          path: 'book.yaml',
          text: 'id: b\n',
        },
        {
          path: 'core/chapter.yaml',
          text: 'requires: []\n',
        },
      ],
      name: './node_modules/b',
    });
  });
});

describe('the project files adapter over the disk, finding one book from several units', () => {
  it("should read a book's installed copy once, whatever unit's link leads to it", () => {
    // Arrange
    const project = layFolder({
      files: {
        'apps/a/node_modules/.keep': '',
        'apps/c/node_modules/.keep': '',
        'packages/b/book.yaml': 'id: b\n',
      },
      links: {
        'apps/a/node_modules/b': '../../../packages/b',
        'apps/c/node_modules/b': '../../../packages/b',
      },
    });
    const projectFiles = createProjectFiles();

    projectFiles.findBook(project, buildPath('apps/a/node_modules/b'), './node_modules/b');
    writeFileSync(join(project, 'packages/b/book.yaml'), 'id: changed\n');

    // Act
    const book = projectFiles.findBook(project, buildPath('apps/c/node_modules/b'), 'b');

    // Assert
    expect(book).toStrictEqual({
      files: [
        {
          path: 'book.yaml',
          text: 'id: b\n',
        },
      ],
      name: 'b',
    });
  });
});

describe('the project files adapter over the disk, failing', () => {
  it('should fail when a file cannot be read', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
    });

    chmodSync(join(project, 'a.txt'), 0);

    // Act
    const read = (): unknown => createProjectFiles().readText(project, buildPath('a.txt'));

    // Assert
    expect(read).toThrow();
  });

  it("should fail as the disk does when a book's file cannot be read", () => {
    // Arrange
    const project = layFolder({
      files: {
        'b/book.yaml': 'id: b\n',
      },
    });

    chmodSync(join(project, 'b/book.yaml'), 0);

    // Act
    const find = (): unknown => createProjectFiles().findBook(project, buildPath('b'), 'b');

    // Assert
    expect(find).toThrow(/EACCES/);
  });

  it('should fail when a folder on the path cannot be searched', () => {
    // Arrange
    const project = layFolder({
      files: {
        'd/a.txt': 'a',
      },
    });

    chmodSync(join(project, 'd'), 0);

    // Act
    const inspect = (): unknown => createProjectFiles().inspect(project, buildPath('d/a.txt'));

    // Assert
    expect(inspect).toThrow();
  });

  it('should fail when a link on the path leads back to itself', () => {
    // Arrange
    const project = layFolder({
      files: {},
      links: {
        loop: 'loop',
      },
    });

    // Act
    const inspect = (): unknown => createProjectFiles().inspect(project, buildPath('loop/a.txt'));

    // Assert
    expect(inspect).toThrow();
  });
});
