import { chmodSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { gitEnvironment, layFolder, removeLaidFolders } from '#/__tests__/temp-folder.fixtures';

import { runVersionControlSuite } from '../../../application/contracts/__tests__/version-control.suite';
import { ProjectFolder } from '../../../domain/shared/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createVersionControl } from '../version-control.adapter';

afterAll(removeLaidFolders);

const readCauseCode = (act: () => unknown): unknown => {
  try {
    act();

    return undefined;
  } catch (error) {
    return error instanceof Error && error.cause instanceof Error && 'code' in error.cause
      ? error.cause.code
      : undefined;
  }
};

runVersionControlSuite({
  lay: ({ committed, files, ignored, isRepository }) => ({
    project: layFolder({
      committed,
      files: {
        ...files,
        '.gitignore': ignored.map((path) => `/${path}\n`).join(''),
      },
      isRepository,
    }),
    versionControl: createVersionControl({
      env: gitEnvironment,
    }),
  }),
  name: 'the version control adapter over git',
});

describe('the version control adapter over git', () => {
  it('should fail when git cannot start', () => {
    // Arrange
    const versionControl = createVersionControl({
      env: Object.fromEntries([
        [
          'PATH',
          '/nowhere',
        ],
      ]),
    });

    // Act
    const code = readCauseCode(() => versionControl.listFiles(ProjectFolder.require('/')));

    // Assert
    expect(code).toBe('ENOENT');
  });

  it('should ignore nothing without asking git when no path is given', () => {
    // Arrange
    const versionControl = createVersionControl({
      env: gitEnvironment,
    });

    // Act
    const ignored = versionControl.listIgnored(
      layFolder({
        files: {},
      }),
      [],
    );

    // Assert
    expect(ignored).toStrictEqual([]);
  });

  it('should fail when git cannot tell what it ignores', () => {
    // Arrange
    const versionControl = createVersionControl({
      env: gitEnvironment,
    });

    // Act
    const list = (): unknown =>
      versionControl.listIgnored(
        layFolder({
          files: {},
        }),
        [
          buildPath('a.txt'),
        ],
      );

    // Assert
    expect(list).toThrow();
  });

  it('should fail when git cannot tell what it can restore', () => {
    // Arrange
    const versionControl = createVersionControl({
      env: gitEnvironment,
    });

    // Act
    const list = (): unknown =>
      versionControl.listUnrestorable(
        layFolder({
          files: {},
        }),
        [
          buildPath('a.txt'),
        ],
      );

    // Assert
    expect(list).toThrow();
  });
});

const layGit = (script: string): ReturnType<typeof createVersionControl> => {
  const folder = layFolder({
    files: {
      git: `#!/bin/sh\n${script}\n`,
    },
  });

  chmodSync(join(folder, 'git'), 0o755);

  return createVersionControl({
    env: Object.fromEntries([
      [
        'PATH',
        `${folder}:${process.env.PATH ?? ''}`,
      ],
    ]),
  });
};

describe('the version control adapter over a git that fails', () => {
  it.each<{
    readonly condition: string;
    readonly script: string;
  }>([
    {
      condition: 'when git is killed (protocol #8, code #6)',
      script: 'kill -9 $$',
    },
    {
      condition: 'when git is killed after it answers no repository',
      script: 'echo "fatal: not a git repository" >&2; kill -9 $$',
    },
    {
      condition: 'when git fails for another reason than a folder in no repository',
      script: 'echo boom >&2; exit 3',
    },
  ])('should fail rather than answer no repository $condition', ({ script }) => {
    // Arrange
    const versionControl = layGit(script);

    // Act
    const list = (): unknown => versionControl.listFiles(ProjectFolder.require('/'));

    // Assert
    expect(list).toThrow();
  });

  it('should list the files when git succeeds and warns of no repository', () => {
    // Arrange
    const versionControl = layGit(String.raw`echo 'not a git repository' >&2; printf 'a.txt\0'`);

    // Act
    const files = versionControl.listFiles(ProjectFolder.require('/'));

    // Assert
    expect(files).toStrictEqual([
      buildPath('a.txt'),
    ]);
  });

  it('should answer no repository when the folder is absent', () => {
    // Act
    const files = createVersionControl({
      env: gitEnvironment,
    }).listFiles(ProjectFolder.require('/nowhere/at/all'));

    // Assert
    expect(files).toBeUndefined();
  });
});
