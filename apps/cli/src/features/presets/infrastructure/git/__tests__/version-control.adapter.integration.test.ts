import { chmodSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { gitEnvironment, layFolder } from '#/__tests__/temp-folder.fixtures';

import { runVersionControlSuite } from '../../../application/contracts/__tests__/version-control.suite';
import { ProjectFolder } from '../../../domain/shared/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createVersionControl } from '../version-control.adapter';

const versionControl = createVersionControl({
  env: gitEnvironment,
});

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
    versionControl,
  }),
  name: 'the version control adapter over git',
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

describe('the version control adapter over git', () => {
  it('should ignore nothing without asking git when no path is given', () => {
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

  it.each([
    {
      ask: versionControl.listIgnored,
      condition: 'when git cannot tell what it ignores',
    },
    {
      ask: versionControl.listUnrestorable,
      condition: 'when git cannot tell what it can restore',
    },
  ])('should fail $condition', ({ ask }) => {
    // Arrange
    const project = layFolder({
      files: {},
    });

    // Act
    const list = (): unknown =>
      ask(project, [
        buildPath('a.txt'),
      ]);

    // Assert
    expect(list).toThrow();
  });

  it('should answer no repository when the folder is absent', () => {
    // Act
    const files = versionControl.listFiles(ProjectFolder.require('/nowhere/at/all'));

    // Assert
    expect(files).toBeUndefined();
  });

  it('should fail when git cannot start', () => {
    // Arrange
    const withoutGit = createVersionControl({
      env: Object.fromEntries([
        [
          'PATH',
          '/nowhere',
        ],
      ]),
    });

    // Act
    const code = readCauseCode(() => withoutGit.listFiles(ProjectFolder.require('/')));

    // Assert
    expect(code).toBe('ENOENT');
  });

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
    const failing = layGit(script);

    // Act
    const list = (): unknown => failing.listFiles(ProjectFolder.require('/'));

    // Assert
    expect(list).toThrow();
  });

  it('should list the files when git succeeds and warns of no repository', () => {
    // Arrange
    const warning = layGit(String.raw`echo 'not a git repository' >&2; printf 'a.txt\0'`);

    // Act
    const files = warning.listFiles(ProjectFolder.require('/'));

    // Assert
    expect(files).toStrictEqual([
      buildPath('a.txt'),
    ]);
  });
});
