import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { layTempFolder } from '#/__tests__/temp-folder.fixtures';
import { ExitCode, StopSignal } from '#/features/releases';
import { createReleaseVersion } from '#/features/releases/__tests__/releases.fixtures';
import type { Progress } from '#/features/releases/application/types';
import { ProgressKind } from '#/features/releases/application/types';
import { createArchive } from '#/features/releases/infrastructure/archive/__tests__/archive.fixtures';
import { createFetchFake } from '#/features/releases/infrastructure/github/__tests__/fetch.fake';
import type { GitHubAnswers } from '#/features/releases/infrastructure/github/__tests__/github.fixtures';
import {
  createArchiveAnswers,
  createGitHubAnswers,
  createGitHubEnvironment,
  GITHUB_ADDRESSES,
} from '#/features/releases/infrastructure/github/__tests__/github.fixtures';
import { formatProgress } from '#/features/releases/presentation/bindings/lay-out-releases.messages';

import { runProgram } from '../program';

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

const createWorkspace = () => {
  const root = layTempFolder();
  const build = join(root, 'build');
  const manifest = join(root, 'package.json');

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

// Why: an interrupt comes once a request to `stopAt` is answered, so its body is read after it.
const start = async (
  given: readonly string[],
  {
    answers = {},
    keptReleases = '1',
    stopAt,
    tokenFile = '/no/such/token',
  }: {
    answers?: Partial<GitHubAnswers>;
    keptReleases?: string;
    stopAt?: string;
    tokenFile?: string;
  } = {},
) => {
  const fake = createFetchFake(
    createGitHubAnswers({
      ...createArchiveAnswers(archive),
      ...answers,
    }),
  );
  const interrupts: (() => void)[] = [];
  const written: string[] = [];
  const exitCode = await runProgram({
    argv: given,
    env: {
      ...createGitHubEnvironment({
        tokenFile,
      }),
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
          address: GITHUB_ADDRESSES.releases,
          authorization: 'Bearer secret-token',
          method: 'GET',
        },
        {
          address: GITHUB_ADDRESSES.latest,
          authorization: 'Bearer secret-token',
          method: 'GET',
        },
        {
          address: GITHUB_ADDRESSES.archive,
          authorization: undefined,
          method: 'GET',
        },
        {
          address: GITHUB_ADDRESSES.checksum,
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

  it('should ask GitHub nothing and publish the current build alone when it keeps no release', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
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

  it('should end with 2 and ask GitHub nothing when KEPT_RELEASES is malformed', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      keptReleases: 'many',
    });

    // Assert
    expect({
      exitCode: run.exitCode,
      requests: run.requests,
    }).toStrictEqual({
      exitCode: 2,
      requests: [],
    });
  });

  it('should end with 1 and leave nothing when a download fails', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      answers: {
        archive: {
          status: 500,
        },
      },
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

  it('should end with 130 and leave nothing when an interrupt comes during a download', async () => {
    // Arrange
    const workspace = createWorkspace();

    // Act
    const run = await start(workspace.arguments, {
      stopAt: GITHUB_ADDRESSES.archive,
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
});
