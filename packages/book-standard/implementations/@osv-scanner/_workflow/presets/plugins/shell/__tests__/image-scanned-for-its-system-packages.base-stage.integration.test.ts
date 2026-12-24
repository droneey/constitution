import path from 'node:path';

import { describe, expect, it } from 'bun:test';

import type { RepoState } from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';
import {
  callsOf,
  layFakes,
  layRepo,
  runScript,
} from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(
  import.meta.dir,
  '..',
  'image-scanned-for-its-system-packages.base-stage.sh',
);

const remove = [
  'rmi',
  'audit-image:base',
];
const scan = [
  'scan',
  'image',
  'audit-image:base',
];

function buildOf(dockerfile: string, context = '.'): string[] {
  return [
    'build',
    '--quiet',
    '--target',
    'base',
    '--tag',
    'audit-image:base',
    '--file',
    dockerfile,
    context,
  ];
}

function scanImages(
  commandLine: string,
  {
    docker = 'exit 0',
    files = {
      Dockerfile: '',
    },
    scanner = 'exit 0',
    ...repo
  }: Partial<RepoState> & {
    readonly docker?: string;
    readonly scanner?: string;
  } = {},
): {
  readonly dockerCalls: readonly (readonly string[])[];
  readonly scans: readonly (readonly string[])[];
  readonly status: number | null;
  readonly stderr: string;
} {
  const fakes = layFakes({
    docker,
    'osv-scanner': scanner,
  });
  const { status, stderr } = runScript(script, commandLine, {
    cwd: layRepo({
      ...repo,
      files,
    }),
    fakes,
  });

  return {
    dockerCalls: callsOf(fakes, 'docker'),
    scans: callsOf(fakes, 'osv-scanner'),
    status,
    stderr,
  };
}

describe('image-scanned-for-its-system-packages.base-stage.sh', () => {
  it.each(
    Object.entries({
      'a context but no pattern': '--context app',
      'flags but no pattern': '-- --format json',
      'no argument': '',
    }),
  )('should refuse with a usage error when it is given %s', (_condition, commandLine) => {
    // Act
    const { dockerCalls, status, stderr } = scanImages(commandLine);

    // Assert
    expect(status).toBe(2);
    expect(stderr).toContain('usage');
    expect(dockerCalls).toEqual([]);
  });

  it('should build the base stage of a Dockerfile, scan its image and remove it', () => {
    // Act
    const { dockerCalls, scans, status } = scanImages('Dockerfile');

    // Assert
    expect(status).toBe(0);
    expect(dockerCalls).toEqual([
      buildOf('Dockerfile'),
      remove,
    ]);
    expect(scans).toEqual([
      scan,
    ]);
  });

  it('should build with the folder the context names', () => {
    // Act
    const { dockerCalls, status } = scanImages('--context app Dockerfile');

    // Assert
    expect(status).toBe(0);
    expect(dockerCalls).toEqual([
      buildOf('Dockerfile', 'app'),
      remove,
    ]);
  });

  it('should hand the scan the flags after the separator', () => {
    // Act
    const { scans, status } = scanImages('Dockerfile -- --format json');

    // Assert
    expect(status).toBe(0);
    expect(scans).toEqual([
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
    // Act
    const { scans, status } = scanImages('Dockerfile -- --format json', {
      files: {
        Dockerfile: '',
        'osv-scanner.toml': '',
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(scans).toEqual([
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

  it.each(
    Object.entries({
      'ends with a newline': 'Dockerfile\n*/Dockerfile\n',
      'ends with no newline': 'Dockerfile\n*/Dockerfile',
      'holds blank lines': '\nDockerfile\n\n*/Dockerfile\n\n',
    }),
  )('should read the patterns of a list file when the list %s', (_condition, list) => {
    // Act
    const { dockerCalls, status } = scanImages('@patterns.list', {
      files: {
        Dockerfile: '',
        'app/Dockerfile': '',
        'app/README.md': '',
        'patterns.list': list,
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(dockerCalls).toEqual([
      buildOf('Dockerfile'),
      remove,
      buildOf('app/Dockerfile'),
      remove,
    ]);
  });

  it('should build and scan each Dockerfile in turn', () => {
    // Act
    const { dockerCalls, scans, status } = scanImages('*Dockerfile', {
      files: {
        'a/Dockerfile': '',
        'b/Dockerfile': '',
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(dockerCalls).toEqual([
      buildOf('a/Dockerfile'),
      remove,
      buildOf('b/Dockerfile'),
      remove,
    ]);
    expect(scans).toEqual([
      scan,
      scan,
    ]);
  });

  it('should build a Dockerfile that is untracked and not ignored', () => {
    // Act
    const { dockerCalls, status } = scanImages('Dockerfile', {
      tracked: [],
    });

    // Assert
    expect(status).toBe(0);
    expect(dockerCalls).toEqual([
      buildOf('Dockerfile'),
      remove,
    ]);
  });

  it.each<
    Partial<RepoState> & {
      readonly condition: string;
    }
  >([
    {
      condition: 'git ignores the Dockerfile',
      files: {
        '.gitignore': 'build/\n',
        'build/Dockerfile': '',
      },
      tracked: [
        '.gitignore',
      ],
    },
    {
      condition: 'the Dockerfile is deleted but not yet committed',
      deleted: [
        'Dockerfile',
      ],
    },
    {
      condition: 'no Dockerfile matches',
      files: {
        'README.md': '',
      },
    },
  ])('should build and scan nothing when $condition', (repo) => {
    // Act
    const { dockerCalls, scans, status } = scanImages('*Dockerfile', repo);

    // Assert
    expect(status).toBe(0);
    expect(dockerCalls).toEqual([]);
    expect(scans).toEqual([]);
  });

  it('should keep the status of a failed scan and still remove the image', () => {
    // Act
    const { dockerCalls, status } = scanImages('Dockerfile', {
      scanner: 'exit 1',
    });

    // Assert
    expect(status).toBe(1);
    expect(dockerCalls).toEqual([
      buildOf('Dockerfile'),
      remove,
    ]);
  });

  it('should scan every Dockerfile and fail when only the first scan fails', () => {
    // Act
    const { scans, status } = scanImages('*Dockerfile', {
      files: {
        'a/Dockerfile': '',
        'b/Dockerfile': '',
      },
      scanner: `if [ ! -e "$LOG/failed" ]; then
  touch "$LOG/failed"
  exit 1
fi`,
    });

    // Assert
    expect(status).toBe(1);
    expect(scans).toHaveLength(2);
  });

  it('should succeed when removing the image fails', () => {
    // Act
    const { dockerCalls, status } = scanImages('Dockerfile', {
      docker: `case "$1" in
  rmi) echo 'no such image' >&2; exit 1 ;;
esac`,
    });

    // Assert
    expect(status).toBe(0);
    expect(dockerCalls).toEqual([
      buildOf('Dockerfile'),
      remove,
    ]);
  });

  it('should fail without a scan when the build fails', () => {
    // Act
    const { scans, status } = scanImages('Dockerfile', {
      docker: `case "$1" in
  build) exit 9 ;;
esac`,
    });

    // Assert
    expect(status).toBe(9);
    expect(scans).toEqual([]);
  });
});
