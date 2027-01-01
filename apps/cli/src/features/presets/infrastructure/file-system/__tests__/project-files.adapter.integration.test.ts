import { chmodSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { layFolder } from '#/__tests__/temp-folder.fixtures';

import { runProjectFilesSuite } from '../../../application/contracts/__tests__/project-files.suite';
import { PathKind } from '../../../domain/generation/value-objects';
import type { ProjectFolder } from '../../../domain/shared/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createProjectFiles } from '../project-files.adapter';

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

describe('the project files adapter over the disk, reading', () => {
  it('should list nothing in a generated folder whose only entry is an empty `.tmp/`', () => {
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

  it('should inspect a path below a link to itself as absent, with no real path', () => {
    // Arrange
    const project = layFolder({
      files: {},
      links: {
        loop: 'loop',
      },
    });

    // Act
    const inspection = createProjectFiles().inspect(project, buildPath('loop/a.txt'));

    // Assert
    expect(inspection).toStrictEqual({
      kind: PathKind.Absent,
      realPath: undefined,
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

  it("should read a book without its links through the link its package manager installed it as, in the unit's own folder", () => {
    // Arrange
    const project = layFolder({
      files: {
        'apps/a/node_modules/.keep': '',
        'packages/b/book.yaml': 'id: b\n',
        'packages/b/core/chapter.yaml': 'requires: []\n',
      },
      links: {
        'apps/a/node_modules/b': '../../../packages/b',
        'packages/b/link.yaml': 'book.yaml',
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
      grammars: [],
      name: './node_modules/b',
    });
  });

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
      grammars: [],
      name: 'b',
    });
  });
});

type ProjectFiles = ReturnType<typeof createProjectFiles>;

describe('the project files adapter over the disk, failing', () => {
  it.each<{
    readonly condition: string;
    readonly read: (files: ProjectFiles, project: ProjectFolder) => unknown;
    readonly shut: string;
  }>([
    {
      condition: 'when a file cannot be read',
      read: (files, project) => files.readText(project, buildPath('b/book.yaml')),
      shut: 'b/book.yaml',
    },
    {
      condition: "when a book's file cannot be read",
      read: (files, project) => files.findBook(project, buildPath('b'), 'b'),
      shut: 'b/book.yaml',
    },
    {
      condition: 'when a folder on the path cannot be searched',
      read: (files, project) => files.inspect(project, buildPath('b/book.yaml')),
      shut: 'b',
    },
  ])('should fail as the disk does $condition', ({ read, shut }) => {
    // Arrange
    const project = layFolder({
      files: {
        'b/book.yaml': 'id: b\n',
      },
    });

    chmodSync(join(project, shut), 0);

    // Act
    const attempt = (): unknown => read(createProjectFiles(), project);

    // Assert
    expect(attempt).toThrow(/EACCES/);
  });
});
