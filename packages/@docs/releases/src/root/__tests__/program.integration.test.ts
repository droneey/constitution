import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import { ExitCode, StopSignal } from '#/features/releases';
import { createReleaseVersion } from '#/features/releases/__tests__/releases.fixtures';
import type { Progress } from '#/features/releases/application/types';
import { ProgressKind } from '#/features/releases/application/types';
import { createArchive } from '#/features/releases/infrastructure/archive/__tests__/archive.fixtures';
import type { HeldAnswer } from '#/features/releases/infrastructure/github/__tests__/fetch.fake';
import { createFetchFake } from '#/features/releases/infrastructure/github/__tests__/fetch.fake';
import { formatProgress } from '#/features/releases/presentation/bindings/lay-out-releases.messages';

import { runProgram } from '../program';

const API = 'https://api.github.com/repos/droneey/constitution/releases';
const DOWNLOADS = 'https://github.com/droneey/constitution/releases/download/v0.97.0';
const SHELL = '<html><script>shell()</script></html>';
const archive = createArchive([
  {
    content: SHELL,
    name: '_shell.html',
  },
  {
    content: '<html>0.97.0</html>',
    name: 'docs/index.html',
  },
]);

const folders: string[] = [];

afterEach(() => {
  for (const folder of folders.splice(0)) {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
});

const createWorkspace = () => {
  const root = mkdtempSync(join(tmpdir(), 'releases-boot-'));
  const build = join(root, 'build');
  const manifest = join(root, 'package.json');

  folders.push(root);
  mkdirSync(build);
  writeFileSync(join(build, '_shell.html'), SHELL);
  writeFileSync(manifest, '{"version":"0.98.0"}');
  writeFileSync(join(root, 'github_token'), 'secret-token\n');

  return {
    arguments: [
      build,
      manifest,
      join(root, 'releases'),
    ],
    output: join(root, 'releases'),
    root,
    tokenFile: join(root, 'github_token'),
  };
};

// Why: the wording is the renderer's, pinned in its own spec; the run is read by what it reports.
const formatReported = (progresses: readonly Progress[]): string =>
  progresses.map((progress) => `${formatProgress(progress)}\n`).join('');

const reported = (kind: ProgressKind, version: string): Progress => ({
  kind,
  version: createReleaseVersion(version),
});

const createDownloadAnswers = (served: Uint8Array): Record<string, HeldAnswer> => ({
  [`${DOWNLOADS}/constitution-docs.tar.gz`]: {
    body: served,
  },
  [`${DOWNLOADS}/constitution-docs.tar.gz.sha256`]: {
    body: `${new Bun.CryptoHasher('sha256').update(served).digest('hex')}  constitution-docs.tar.gz\n`,
  },
});

// Why: GitHub's documented answers, cut to the fields read: one release that carries the site.
const createAnswers = (
  overrides: Readonly<Record<string, HeldAnswer>> = {},
): Record<string, HeldAnswer> => ({
  [`${API}?per_page=100`]: {
    body: JSON.stringify([
      {
        assets: [
          {
            name: 'constitution-docs.tar.gz',
          },
          {
            name: 'constitution-docs.tar.gz.sha256',
          },
        ],
        draft: false,
        prerelease: false,
        // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
        tag_name: 'v0.97.0',
      },
    ]),
  },
  [`${API}/latest`]: {
    body: JSON.stringify({
      // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
      tag_name: 'v0.97.0',
    }),
  },
  ...createDownloadAnswers(archive),
  ...overrides,
});

// Why: an interrupt comes once a request to `stopAt` is answered, so its body is read after it.
const start = async (
  given: readonly string[],
  {
    answers = createAnswers(),
    keptReleases = '1',
    stopAt,
    tokenFile = '/no/such/token',
  }: {
    answers?: Record<string, HeldAnswer>;
    keptReleases?: string;
    stopAt?: string;
    tokenFile?: string;
  } = {},
) => {
  const fake = createFetchFake(answers);
  const interrupts: (() => void)[] = [];
  const written: string[] = [];
  const exitCode = await runProgram({
    argv: given,
    env: {
      // biome-ignore lint/style/useNamingConvention: the variable's own name
      GITHUB_TOKEN_FILE: tokenFile,
      // biome-ignore lint/style/useNamingConvention: the variable's own name
      KEPT_RELEASES: keptReleases,
    },
    fetch: (url, init) => {
      const answer = fake.fetch(url, init);

      if (url.href === stopAt) {
        for (const interrupt of interrupts) {
          interrupt();
        }
      }

      return answer;
    },
    listenForStop: (signal, onStop) => {
      if (signal === StopSignal.Interrupt) {
        interrupts.push(onStop);
      }
    },
    writeError: (text) => {
      written.push(text);
    },
  });

  return {
    exitCode,
    requests: fake.sent.map(({ address, authorization, method }) => ({
      address,
      authorization,
      method,
    })),
    written: written.join(''),
  };
};

describe('the releases program', () => {
  it('should lay out the kept release beside the current build and publish the site with its config', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      tokenFile: workspace.tokenFile,
    });

    // Assert
    expect({
      exitCode: run.exitCode,
      output: readdirSync(workspace.output).toSorted(),
      requests: run.requests,
      site: readdirSync(join(workspace.output, 'site')).toSorted(),
      versions: readFileSync(join(workspace.output, 'site/versions.json'), 'utf8'),
      written: run.written,
    }).toStrictEqual({
      exitCode: 0,
      output: [
        'server.toml',
        'site',
      ],
      requests: [
        {
          address: `${API}?per_page=100`,
          authorization: 'Bearer secret-token',
          method: 'GET',
        },
        {
          address: `${API}/latest`,
          authorization: 'Bearer secret-token',
          method: 'GET',
        },
        {
          address: `${DOWNLOADS}/constitution-docs.tar.gz`,
          authorization: undefined,
          method: 'GET',
        },
        {
          address: `${DOWNLOADS}/constitution-docs.tar.gz.sha256`,
          authorization: undefined,
          method: 'GET',
        },
      ],
      site: [
        '404.html',
        'v0.97.0',
        'v0.98.0',
        'versions.json',
      ],
      versions: '{"latest":"0.97.0","versions":["0.98.0","0.97.0"]}',
      written: formatReported([
        reported(ProgressKind.Unpacking, '0.97.0'),
        reported(ProgressKind.ServingCurrent, '0.98.0'),
        reported(ProgressKind.Latest, '0.97.0'),
      ]),
    });
  });

  it.each([
    {
      condition: 'GitHub has no latest release',
      latest: {
        body: '{"message":"Not Found"}',
        status: 404,
      },
      progresses: [
        reported(ProgressKind.NoLatest, '0.98.0'),
        reported(ProgressKind.Unpacking, '0.97.0'),
        reported(ProgressKind.ServingCurrent, '0.98.0'),
        reported(ProgressKind.Latest, '0.98.0'),
      ],
    },
    {
      condition: 'the latest release is one the host does not keep',
      latest: {
        body: JSON.stringify({
          // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
          tag_name: 'v0.99.0',
        }),
      },
      progresses: [
        reported(ProgressKind.Unpacking, '0.97.0'),
        reported(ProgressKind.ServingCurrent, '0.98.0'),
        reported(ProgressKind.Latest, '0.98.0'),
      ],
    },
  ])('should lead to the current build when $condition', async ({ latest, progresses }) => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      answers: createAnswers({
        [`${API}/latest`]: latest,
      }),
    });

    // Assert
    expect({
      exitCode: run.exitCode,
      versions: readFileSync(join(workspace.output, 'site/versions.json'), 'utf8'),
      written: run.written,
    }).toStrictEqual({
      exitCode: 0,
      versions: '{"latest":"0.98.0","versions":["0.98.0","0.97.0"]}',
      written: formatReported(progresses),
    });
  });

  it('should ask GitHub nothing and publish the current build alone when it keeps no release', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      answers: {},
      keptReleases: '0',
    });

    // Assert
    expect({
      exitCode: run.exitCode,
      requests: run.requests,
      versions: readFileSync(join(workspace.output, 'site/versions.json'), 'utf8'),
    }).toStrictEqual({
      exitCode: 0,
      requests: [],
      versions: '{"latest":"0.98.0","versions":["0.98.0"]}',
    });
  });

  it('should end with 130 and leave nothing when an interrupt comes during a download', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      stopAt: `${DOWNLOADS}/constitution-docs.tar.gz`,
    });

    // Assert
    expect({
      exitCode: run.exitCode,
      left: readdirSync(workspace.root).toSorted(),
    }).toStrictEqual({
      exitCode: ExitCode.Interrupted,
      left: [
        'build',
        'github_token',
        'package.json',
      ],
    });
  });

  it('should end with 1 and leave nothing when a file of the release cannot be written', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      answers: createAnswers(
        createDownloadAnswers(
          createArchive([
            {
              content: 'a',
              name: 'a',
            },
            {
              content: 'b',
              name: 'a/b',
            },
          ]),
        ),
      ),
    });

    // Assert
    expect({
      exitCode: run.exitCode,
      left: readdirSync(workspace.root).toSorted(),
    }).toStrictEqual({
      exitCode: 1,
      left: [
        'build',
        'github_token',
        'package.json',
      ],
    });
  });

  it('should end with 1 and publish nothing when a download fails', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      answers: createAnswers({
        [`${DOWNLOADS}/constitution-docs.tar.gz`]: {
          status: 500,
        },
      }),
    });

    // Assert
    expect({
      exitCode: run.exitCode,
      left: readdirSync(workspace.root).toSorted(),
      published: existsSync(workspace.output),
    }).toStrictEqual({
      exitCode: 1,
      left: [
        'build',
        'github_token',
        'package.json',
      ],
      published: false,
    });
  });

  it.each([
    {
      condition: 'an argument is missing',
      given: [
        'build',
      ],
      keptReleases: '1',
    },
    {
      condition: 'KEPT_RELEASES is malformed',
      given: [
        'build',
        'package.json',
        'releases',
      ],
      keptReleases: 'many',
    },
  ])(
    'should end with 2 and ask GitHub nothing when $condition',
    async ({ given, keptReleases }) => {
      // Act
      const run = await start(given, {
        answers: {},
        keptReleases,
      });

      // Assert
      expect({
        exitCode: run.exitCode,
        requests: run.requests,
      }).toStrictEqual({
        exitCode: 2,
        requests: [],
      });
    },
  );
});
