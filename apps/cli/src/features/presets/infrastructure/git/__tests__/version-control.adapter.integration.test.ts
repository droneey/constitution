import { chmodSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { gitEnv, layFolder } from '#/__tests__/temp-folder.fixtures';

import { runVersionControlSuite } from '../../../application/contracts/__tests__/version-control.suite';
import { pathOf } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createVersionControl } from '../version-control.adapter';

runVersionControlSuite({
  lay: ({ files, ignored, isRepository }) => ({
    project: layFolder({
      files: {
        ...files,
        '.gitignore': ignored.map((path) => `/${path}\n`).join(''),
      },
      isRepository,
    }),
    versionControl: createVersionControl({
      env: gitEnv,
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
    const list = (): unknown => versionControl.listFiles('/');

    // Assert
    expect(list).toThrow();
  });

  it('should fail when git cannot tell what it ignores', () => {
    // Arrange
    const versionControl = createVersionControl({
      env: gitEnv,
    });

    // Act
    const list = (): unknown =>
      versionControl.listIgnored(
        layFolder({
          files: {},
        }),
        [
          pathOf('a.txt'),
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
        `${folder}:${process.env['PATH'] ?? ''}`,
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
      condition: 'when git fails for another reason than a folder in no repository',
      script: 'echo boom >&2; exit 3',
    },
  ])('should fail rather than answer no repository $condition', ({ script }) => {
    // Arrange
    const versionControl = layGit(script);

    // Act
    const list = (): unknown => versionControl.listFiles('/');

    // Assert
    expect(list).toThrow();
  });

  it('should answer no repository when the folder is absent', () => {
    // Act
    const files = createVersionControl({
      env: gitEnv,
    }).listFiles('/nowhere/at/all');

    // Assert
    expect(files).toBeUndefined();
  });
});
