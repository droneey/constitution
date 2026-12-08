import { rmSync } from 'node:fs';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  callsOf,
  layFakes,
  layRepo,
  removeLaidFolders,
  runScript,
} from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(
  import.meta.dir,
  '..',
  'image-scanned-for-its-system-packages.base-stage.sh',
);

const build = [
  'build',
  '--quiet',
  '--target',
  'base',
  '--tag',
  'audit-image:base',
];
const remove = [
  'rmi',
  'audit-image:base',
];
const fakeTools = {
  docker: 'exit 0',
  'osv-scanner': 'exit 0',
};

afterEach(removeLaidFolders);

describe('image-scanned-for-its-system-packages.base-stage.sh', () => {
  it.each([
    {
      args: [],
      condition: 'it is given no argument',
    },
    {
      args: [
        '--context',
        'app',
      ],
      condition: 'it is given a context but no pattern',
    },
    {
      args: [
        '--',
        '--format',
        'json',
      ],
      condition: 'it is given flags but no pattern',
    },
  ])('should refuse with a usage error when $condition', ({ args }) => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(script, args, {
      cwd: repo,
      fakes,
    });

    // Assert
    expect(run.status).toBe(2);
    expect(run.stderr).toContain('usage');
    expect(callsOf(fakes, 'docker')).toEqual([]);
  });

  it('should build the base stage of a Dockerfile, scan its image and remove it', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([
      [
        ...build,
        '--file',
        'Dockerfile',
        '.',
      ],
      remove,
    ]);
    expect(callsOf(fakes, 'osv-scanner')).toEqual([
      [
        'scan',
        'image',
        'audit-image:base',
      ],
    ]);
  });

  it('should build with the folder the context names', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        '--context',
        'app',
        'Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([
      [
        ...build,
        '--file',
        'Dockerfile',
        'app',
      ],
      remove,
    ]);
  });

  it('should hand the scan the flags after the separator', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
        '--',
        '--format',
        'json',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'osv-scanner')).toEqual([
      [
        'scan',
        'image',
        '--format',
        'json',
        'audit-image:base',
      ],
    ]);
  });

  it('should hand the scan the settings of the unit when it has them', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
        'osv-scanner.toml': '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
        '--',
        '--format',
        'json',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'osv-scanner')).toEqual([
      [
        'scan',
        'image',
        '--format',
        'json',
        '--config',
        'osv-scanner.toml',
        'audit-image:base',
      ],
    ]);
  });

  it.each([
    {
      condition: 'the list ends with a newline',
      list: 'Dockerfile\n*/Dockerfile\n',
    },
    {
      condition: 'the list ends with no newline',
      list: 'Dockerfile\n*/Dockerfile',
    },
    {
      condition: 'the list holds blank lines',
      list: '\nDockerfile\n\n*/Dockerfile\n\n',
    },
  ])('should read the patterns of a list file when $condition', ({ list }) => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
        'app/Dockerfile': '',
        'app/README.md': '',
        'patterns.list': list,
      },
      [
        'Dockerfile',
        'app/Dockerfile',
        'app/README.md',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        '@patterns.list',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([
      [
        ...build,
        '--file',
        'Dockerfile',
        '.',
      ],
      remove,
      [
        ...build,
        '--file',
        'app/Dockerfile',
        '.',
      ],
      remove,
    ]);
  });

  it('should build and scan each Dockerfile in turn', () => {
    // Arrange
    const repo = layRepo(
      {
        'a/Dockerfile': '',
        'b/Dockerfile': '',
      },
      [
        'a/Dockerfile',
        'b/Dockerfile',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        '*Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([
      [
        ...build,
        '--file',
        'a/Dockerfile',
        '.',
      ],
      remove,
      [
        ...build,
        '--file',
        'b/Dockerfile',
        '.',
      ],
      remove,
    ]);
    expect(callsOf(fakes, 'osv-scanner')).toEqual([
      [
        'scan',
        'image',
        'audit-image:base',
      ],
      [
        'scan',
        'image',
        'audit-image:base',
      ],
    ]);
  });

  it('should build a Dockerfile that is untracked and not ignored', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([
      [
        ...build,
        '--file',
        'Dockerfile',
        '.',
      ],
      remove,
    ]);
  });

  it('should leave out a Dockerfile that git ignores', () => {
    // Arrange
    const repo = layRepo(
      {
        '.gitignore': 'build/\n',
        'build/Dockerfile': '',
      },
      [
        '.gitignore',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        '*Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([]);
  });

  it('should skip a Dockerfile deleted but not yet committed', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes(fakeTools);

    rmSync(path.join(repo, 'Dockerfile'));
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([]);
    expect(callsOf(fakes, 'osv-scanner')).toEqual([]);
  });

  it('should build and scan nothing when no Dockerfile matches', () => {
    // Arrange
    const repo = layRepo(
      {
        'README.md': '',
      },
      [
        'README.md',
      ],
    );
    const fakes = layFakes(fakeTools);
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([]);
  });

  it('should keep the status of a failed scan and still remove the image', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes({
      ...fakeTools,
      'osv-scanner': 'exit 1',
    });
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(1);
    expect(callsOf(fakes, 'docker')).toEqual([
      [
        ...build,
        '--file',
        'Dockerfile',
        '.',
      ],
      remove,
    ]);
  });

  it('should scan every Dockerfile and fail when only the first scan fails', () => {
    // Arrange
    const repo = layRepo(
      {
        'a/Dockerfile': '',
        'b/Dockerfile': '',
      },
      [
        'a/Dockerfile',
        'b/Dockerfile',
      ],
    );
    const fakes = layFakes({
      ...fakeTools,
      'osv-scanner': `if [ ! -e "$LOG/failed" ]; then
  touch "$LOG/failed"
  exit 1
fi`,
    });
    // Act
    const run = runScript(
      script,
      [
        '*Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(1);
    expect(callsOf(fakes, 'osv-scanner')).toHaveLength(2);
  });

  it('should succeed when removing the image fails', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes({
      ...fakeTools,
      docker: `case "$1" in
  rmi) echo 'no such image' >&2; exit 1 ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'docker')).toEqual([
      [
        ...build,
        '--file',
        'Dockerfile',
        '.',
      ],
      remove,
    ]);
  });

  it('should fail without a scan when the build fails', () => {
    // Arrange
    const repo = layRepo(
      {
        Dockerfile: '',
      },
      [
        'Dockerfile',
      ],
    );
    const fakes = layFakes({
      ...fakeTools,
      docker: `case "$1" in
  build) exit 9 ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'Dockerfile',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(9);
    expect(callsOf(fakes, 'osv-scanner')).toEqual([]);
  });
});
