import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { layTempFolder } from '#/__tests__/temp-folder.fixtures';

import {
  catchRejection,
  createReleaseCandidate,
  createReleaseVersion,
} from '../../../__tests__/releases.fixtures';
import { describeReleaseSource } from '../../../application/contracts/__tests__/release-source.suite';
import {
  InvalidReleasesInputError,
  ReleaseSourceError,
  ReleaseSourceFailure,
} from '../../../application/errors';
import { createGitHubReleaseSource } from '../github-release-source.adapter';
import { createFetchFake } from './fetch.fake';
import type { GitHubAnswers } from './github.fixtures';
import {
  createArchiveAnswers,
  createGitHubAnswers,
  createGitHubEnvironment,
  createRedirect,
  createReleasesAnswer,
  GITHUB_ADDRESSES,
  SITE_CHECKSUM,
  site,
} from './github.fixtures';

const ASSETS = 'https://release-assets.githubusercontent.com';
const ENTERPRISE = 'https://github.example';
const release = createReleaseVersion('0.97.0');
const { signal } = new AbortController();

const createTokenFile = (token: string): string => {
  const file = join(layTempFolder(), 'github_token');

  writeFileSync(file, token);

  return file;
};

const createSource = (
  answers: Partial<GitHubAnswers> = {},
  env: Parameters<typeof createGitHubEnvironment>[0] = {},
) => {
  const fake = createFetchFake(createGitHubAnswers(answers));

  return {
    sent: fake.sent,
    source: createGitHubReleaseSource({
      env: createGitHubEnvironment(env),
      fetch: fake.fetch,
    }),
  };
};

const listReleases = (answers: Partial<GitHubAnswers>) =>
  createSource(answers).source.listReleases(signal);

const findLatest = (answers: Partial<GitHubAnswers>) =>
  createSource(answers).source.findLatestRelease(signal);

const download = (answers: Partial<GitHubAnswers>) =>
  createSource(answers).source.downloadSite(release, signal);

describeReleaseSource('the GitHub release source', async () => ({
  candidates: [
    createReleaseCandidate({
      tag: 'v0.97.0',
    }),
  ],
  latest: release,
  site,
  source: createSource().source,
}));

describe('createGitHubReleaseSource', () => {
  it('should send the token to the API alone, never to a host that serves an asset', async () => {
    // Arrange
    const { sent, source } = createSource(
      {
        archive: createRedirect(`${ASSETS}/archive`),
        elsewhere: {
          [`${ASSETS}/archive`]: {
            body: site,
          },
        },
      },
      {
        tokenFile: createTokenFile('secret-token\n'),
      },
    );

    // Act
    await source.listReleases(signal);
    await source.downloadSite(release, signal);

    // Assert
    expect(sent.map(({ authorization }) => authorization)).toStrictEqual([
      'Bearer secret-token',
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('should send no token with an asset when the API and the assets share one host', async () => {
    // Arrange
    const downloads = `${ENTERPRISE}/droneey/constitution/releases/download/v0.97.0`;
    const { sent, source } = createSource(
      {
        elsewhere: {
          [`${ENTERPRISE}/api/v3/repos/droneey/constitution/releases?per_page=100`]:
            createReleasesAnswer(),
          [`${downloads}/constitution-docs.tar.gz`]: {
            body: site,
          },
          [`${downloads}/constitution-docs.tar.gz.sha256`]: {
            body: SITE_CHECKSUM,
          },
        },
      },
      {
        apiUrl: `${ENTERPRISE}/api/v3`,
        serverUrl: ENTERPRISE,
        tokenFile: createTokenFile('secret-token'),
      },
    );

    // Act
    await source.listReleases(signal);
    await source.downloadSite(release, signal);

    // Assert
    expect(sent.map(({ authorization }) => authorization)).toStrictEqual([
      'Bearer secret-token',
      undefined,
      undefined,
    ]);
  });

  it.each([
    '',
    '\n',
    '  \n',
  ])('should send no token when the token file holds only %j', async (text) => {
    // Arrange
    const { sent, source } = createSource(
      {},
      {
        tokenFile: createTokenFile(text),
      },
    );

    // Act
    await source.listReleases(signal);

    // Assert
    expect(sent.map(({ authorization }) => authorization)).toStrictEqual([
      undefined,
    ]);
  });

  it.each([
    {
      answers: {
        archive: createRedirect('https://api.github.com/archive'),
      },
      code: ReleaseSourceFailure.Redirected,
      condition: 'an asset is redirected to the API',
      read: download,
    },
    {
      answers: {
        releases: createRedirect(`${ASSETS}/releases`),
      },
      code: ReleaseSourceFailure.Redirected,
      condition: 'the API is redirected to a host that serves an asset',
      read: listReleases,
    },
    {
      answers: {
        releases: {
          body: '[]'.padEnd(1_048_577, ' '),
        },
      },
      code: ReleaseSourceFailure.TooLarge,
      condition: 'the releases pass their bound',
      read: listReleases,
    },
    {
      answers: {
        checksum: {
          body: SITE_CHECKSUM.padEnd(1025, ' '),
        },
      },
      code: ReleaseSourceFailure.TooLarge,
      condition: 'a checksum passes its bound',
      read: download,
    },
    {
      answers: createArchiveAnswers(new Uint8Array(67_108_865)),
      code: ReleaseSourceFailure.TooLarge,
      condition: 'an archive passes its bound',
      read: download,
    },
    {
      answers: {
        releases: {
          status: 500,
        },
      },
      code: ReleaseSourceFailure.Refused,
      condition: 'GitHub refuses the list',
      read: listReleases,
    },
    {
      answers: {
        latest: {
          status: 500,
        },
      },
      code: ReleaseSourceFailure.Refused,
      condition: 'GitHub refuses the latest release',
      read: findLatest,
    },
    {
      answers: {
        checksum: {
          status: 500,
        },
      },
      code: ReleaseSourceFailure.Refused,
      condition: 'GitHub refuses an asset',
      read: download,
    },
    {
      answers: {
        archive: {
          body: 'other',
        },
      },
      code: ReleaseSourceFailure.DigestMismatch,
      condition: 'the archive does not match its checksum',
      read: download,
    },
  ])('should fail with $code when $condition', async ({ answers, code, read }) => {
    // Act
    const failure = await catchRejection(read(answers));

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(code));
  });

  it('should read releases as large as their bound', async () => {
    // Act
    const candidates = await listReleases({
      releases: {
        body: '[]'.padEnd(1_048_576, ' '),
      },
    });

    // Assert
    expect(candidates).toStrictEqual([]);
  });

  it('should read a checksum as large as its bound', async () => {
    // Act
    const archive = await download({
      checksum: {
        body: SITE_CHECKSUM.padEnd(1024, ' '),
      },
    });

    // Assert
    expect(archive).toStrictEqual(site);
  });

  it('should download an archive as large as its bound', async () => {
    // Act
    const downloaded = await download(createArchiveAnswers(new Uint8Array(67_108_864)));

    // Assert
    expect(downloaded.byteLength).toBe(67_108_864);
  });

  it('should follow a redirect within the API', async () => {
    // Act
    const candidates = await listReleases({
      elsewhere: {
        'https://api.github.com/moved': {
          body: '[]',
        },
      },
      releases: createRedirect('https://api.github.com/moved', 301),
    });

    // Assert
    expect(candidates).toStrictEqual([]);
  });

  it('should download an asset GitHub serves from its other asset host', async () => {
    // Act
    const archive = await download({
      archive: createRedirect('https://objects.githubusercontent.com/archive'),
      elsewhere: {
        'https://objects.githubusercontent.com/archive': {
          body: site,
        },
      },
    });

    // Assert
    expect(archive).toStrictEqual(site);
  });

  it.each([
    {
      address: 'https://api.github.com/repos/droneey/site.docs/releases?per_page=100',
      condition: 'of a repository whose name holds a dot',
      env: {
        repository: 'droneey/site.docs',
      },
    },
    {
      address: `${ENTERPRISE}/api/v3/repos/droneey/constitution/releases?per_page=100`,
      condition: 'under an API address',
      env: {
        apiUrl: `${ENTERPRISE}/api/v3`,
      },
    },
    {
      address: `${ENTERPRISE}/api/v3/repos/droneey/constitution/releases?per_page=100`,
      condition: 'under an API address that ends in a slash',
      env: {
        apiUrl: `${ENTERPRISE}/api/v3/`,
      },
    },
  ])('should read the releases $condition', async ({ address, env }) => {
    // Arrange
    const { source } = createSource(
      {
        elsewhere: {
          [address]: {
            body: '[]',
          },
        },
      },
      env,
    );

    // Act
    const candidates = await source.listReleases(signal);

    // Assert
    expect(candidates).toStrictEqual([]);
  });

  it('should read no latest release when GitHub has none', async () => {
    // Act
    const latest = await findLatest({
      latest: {
        body: '{"message":"Not Found"}',
        status: 404,
      },
    });

    // Assert
    expect(latest).toBeUndefined();
  });

  it.each([
    {
      answers: {
        releases: {
          body: 'not json',
        },
      },
      cause: 'SyntaxError',
      condition: 'the releases are no JSON',
      read: listReleases,
    },
    {
      answers: {
        releases: {
          body: '{"releases":[]}',
        },
      },
      cause: 'ZodError',
      condition: 'the releases are no list',
      read: listReleases,
    },
    {
      answers: {
        latest: {
          body: '[]',
        },
      },
      cause: 'ZodError',
      condition: 'the latest release names no tag',
      read: findLatest,
    },
  ])(
    'should fail with Malformed, keeping the cause, when $condition',
    async ({ answers, cause, read }) => {
      // Act
      const failure = await catchRejection(read(answers));

      // Assert
      expect(failure).toHaveProperty('code', ReleaseSourceFailure.Malformed);
      expect(failure).toHaveProperty('cause.name', cause);
    },
  );

  it('should send a token as large as its bound', async () => {
    // Arrange
    const token = 't'.repeat(4096);
    const { sent, source } = createSource(
      {},
      {
        tokenFile: createTokenFile(token),
      },
    );

    // Act
    await source.listReleases(signal);

    // Assert
    expect(sent[0]?.authorization).toBe(`Bearer ${token}`);
  });

  it('should fail with TooLarge when the token file is larger than a token', async () => {
    // Arrange
    const { source } = createSource(
      {},
      {
        tokenFile: createTokenFile('t'.repeat(4097)),
      },
    );

    // Act
    const failure = await catchRejection(source.listReleases(signal));

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.TooLarge));
  });

  it('should ask the API for its own format of JSON and send no token where it has none', async () => {
    // Arrange
    const { sent, source } = createSource();

    // Act
    await source.listReleases(signal);

    // Assert
    expect(sent).toStrictEqual([
      {
        accept: 'application/vnd.github+json',
        address: GITHUB_ADDRESSES.releases,
        authorization: undefined,
        method: 'GET',
      },
    ]);
  });

  it.each([
    {
      asset: 'constitution-docs.tar.gz',
      condition: 'no checksum',
    },
    {
      asset: 'constitution-docs.tar.gz.sha256',
      condition: 'no archive',
    },
  ])('should read a release with $condition as one that carries no site', async ({ asset }) => {
    // Act
    const candidates = await listReleases({
      releases: createReleasesAnswer([
        asset,
      ]),
    });

    // Assert
    expect(candidates).toStrictEqual([
      createReleaseCandidate({
        carriesSite: false,
        tag: 'v0.97.0',
      }),
    ]);
  });

  it('should need no variable set', () => {
    // Act
    const create = () =>
      createGitHubReleaseSource({
        env: {},
        fetch: createFetchFake({}).fetch,
      });

    // Assert
    expect(create).not.toThrow();
  });

  it.each([
    {
      condition: 'the API address is not encrypted',
      env: {
        apiUrl: 'http://api.github.com',
      },
      problem: 'GITHUB_API_URL',
    },
    {
      condition: 'the server address is no URL',
      env: {
        serverUrl: 'not a url',
      },
      problem: 'GITHUB_SERVER_URL',
    },
    {
      condition: 'the token file is empty',
      env: {
        tokenFile: '',
      },
      problem: 'GITHUB_TOKEN_FILE',
    },
    {
      condition: 'the repository names no owner',
      env: {
        repository: 'constitution',
      },
      problem: 'GITHUB_REPOSITORY',
    },
    {
      condition: 'the repository has text before the owner',
      env: {
        repository: 'my org/constitution',
      },
      problem: 'GITHUB_REPOSITORY',
    },
    {
      condition: 'the repository has a third part',
      env: {
        repository: 'droneey/constitution/docs',
      },
      problem: 'GITHUB_REPOSITORY',
    },
  ])(
    'should fail with InvalidReleasesInputError naming $problem when $condition',
    ({ env, problem }) => {
      // Act
      const create = () => createSource({}, env);

      // Assert
      expect(create).toThrow(
        new InvalidReleasesInputError([
          problem,
        ]),
      );
    },
  );
});
