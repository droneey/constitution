import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import { createReleaseCandidate, createReleaseVersion } from '../../../__tests__/releases.fixtures';
import { describeReleaseSource } from '../../../application/contracts/__tests__/release-source.suite';
import {
  InvalidReleasesInputError,
  ReleaseSourceError,
  ReleaseSourceFailure,
} from '../../../application/errors';
import { createGitHubReleaseSource } from '../github-release-source.adapter';
import type { HeldAnswer } from './fetch.fake';
import { createFetchFake } from './fetch.fake';

const API = 'https://api.github.com/repos/droneey/constitution/releases';
const DOWNLOADS = 'https://github.com/droneey/constitution/releases/download/v0.97.0';
const ASSETS = 'https://release-assets.githubusercontent.com/0.97.0';
const site = new TextEncoder().encode('site');
const ENTERPRISE = 'https://github.example';
// Why: the SHA-256 of the bytes of "site", as `sha256sum` writes it.
const SITE_CHECKSUM =
  'fbae041b02c41ed0fd8a4efb039bc780dd6af4a1f0c420f42561ae705dda43fe  constitution-docs.tar.gz\n';

const folders: string[] = [];

afterEach(() => {
  for (const folder of folders.splice(0)) {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
});

// Why: GitHub's documented answer to listing a repository's releases, cut to the fields read.
const createReleasesAnswer = (): HeldAnswer => ({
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
      id: 1,
      prerelease: false,
      // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
      tag_name: 'v0.97.0',
    },
  ]),
});

const createAnswers = (
  overrides: Readonly<Record<string, HeldAnswer>> = {},
): Record<string, HeldAnswer> => ({
  [`${API}?per_page=100`]: createReleasesAnswer(),
  [`${API}/latest`]: {
    body: JSON.stringify({
      // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
      tag_name: 'v0.97.0',
    }),
  },
  [`${DOWNLOADS}/constitution-docs.tar.gz`]: {
    headers: {
      location: `${ASSETS}/archive`,
    },
    status: 302,
  },
  [`${ASSETS}/archive`]: {
    body: site,
  },
  [`${DOWNLOADS}/constitution-docs.tar.gz.sha256`]: {
    body: SITE_CHECKSUM,
  },
  ...overrides,
});

const createArchiveAnswers = (archive: Uint8Array): Record<string, HeldAnswer> =>
  createAnswers({
    [`${ASSETS}/archive`]: {
      body: archive,
    },
    [`${DOWNLOADS}/constitution-docs.tar.gz.sha256`]: {
      body: `${new Bun.CryptoHasher('sha256').update(archive).digest('hex')}  constitution-docs.tar.gz\n`,
    },
  });

const createTokenFile = (token: string): string => {
  const folder = mkdtempSync(join(tmpdir(), 'github-token-'));
  const file = join(folder, 'github_token');

  folders.push(folder);
  writeFileSync(file, token);

  return file;
};

const createSource = (answers = createAnswers(), tokenFile = '/no/such/token') => {
  const fake = createFetchFake(answers);

  return {
    sent: fake.sent,
    source: createGitHubReleaseSource({
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_TOKEN_FILE: tokenFile,
      },
      fetch: fake.fetch,
    }),
  };
};

describeReleaseSource('the GitHub release source', async () => ({
  candidates: [
    createReleaseCandidate({
      tag: 'v0.97.0',
    }),
  ],
  latest: createReleaseVersion('0.97.0'),
  site: site,
  source: createSource().source,
}));

describe('createGitHubReleaseSource', () => {
  it('should send the token to the API alone, never to a host that serves an asset', async () => {
    // Arrange
    const { sent, source } = createSource(createAnswers(), createTokenFile('secret-token\n'));

    // Act
    await source.listReleases(new AbortController().signal);
    await source.downloadSite(createReleaseVersion('0.97.0'), new AbortController().signal);

    // Assert
    expect(sent.map((request) => request.authorization)).toStrictEqual([
      'Bearer secret-token',
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('should send no token with an asset when the API and the assets share one host', async () => {
    // Arrange
    const releases = `${ENTERPRISE}/api/v3/repos/droneey/constitution/releases`;
    const downloads = `${ENTERPRISE}/droneey/constitution/releases/download/v0.97.0`;
    const fake = createFetchFake({
      [`${releases}?per_page=100`]: createReleasesAnswer(),
      [`${downloads}/constitution-docs.tar.gz`]: {
        body: site,
      },
      [`${downloads}/constitution-docs.tar.gz.sha256`]: {
        body: SITE_CHECKSUM,
      },
    });
    const source = createGitHubReleaseSource({
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_API_URL: `${ENTERPRISE}/api/v3`,
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_SERVER_URL: ENTERPRISE,
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_TOKEN_FILE: createTokenFile('secret-token'),
      },
      fetch: fake.fetch,
    });

    // Act
    await source.listReleases(new AbortController().signal);
    await source.downloadSite(createReleaseVersion('0.97.0'), new AbortController().signal);

    // Assert
    expect(fake.sent.map(({ authorization }) => authorization)).toStrictEqual([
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
    const { sent, source } = createSource(createAnswers(), createTokenFile(text));

    // Act
    await source.listReleases(new AbortController().signal);

    // Assert
    expect(sent.map(({ authorization }) => authorization)).toStrictEqual([
      undefined,
    ]);
  });

  it('should fail with Redirected when an asset is redirected to the API', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${DOWNLOADS}/constitution-docs.tar.gz`]: {
          headers: {
            location: 'https://api.github.com/archive',
          },
          status: 302,
        },
      }),
    );

    // Act
    const failure = await source
      .downloadSite(createReleaseVersion('0.97.0'), new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Redirected));
  });

  it('should fail with Redirected when the API is redirected to a host that serves an asset', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}?per_page=100`]: {
          headers: {
            location: 'https://release-assets.githubusercontent.com/releases',
          },
          status: 302,
        },
      }),
    );

    // Act
    const failure = await source
      .listReleases(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Redirected));
  });

  it('should read releases as large as their bound', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}?per_page=100`]: {
          body: '[]'.padEnd(1_048_576, ' '),
        },
      }),
    );

    // Act
    const candidates = await source.listReleases(new AbortController().signal);

    // Assert
    expect(candidates).toStrictEqual([]);
  });

  it('should fail with TooLarge when the releases pass their bound', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}?per_page=100`]: {
          body: '[]'.padEnd(1_048_577, ' '),
        },
      }),
    );

    // Act
    const failure = await source
      .listReleases(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.TooLarge));
  });

  it('should read a checksum as large as its bound', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${DOWNLOADS}/constitution-docs.tar.gz.sha256`]: {
          body: SITE_CHECKSUM.padEnd(1024, ' '),
        },
      }),
    );

    // Act
    const archive = await source.downloadSite(
      createReleaseVersion('0.97.0'),
      new AbortController().signal,
    );

    // Assert
    expect(archive).toStrictEqual(site);
  });

  it('should fail with TooLarge when a checksum passes its bound', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${DOWNLOADS}/constitution-docs.tar.gz.sha256`]: {
          body: SITE_CHECKSUM.padEnd(1025, ' '),
        },
      }),
    );

    // Act
    const failure = await source
      .downloadSite(createReleaseVersion('0.97.0'), new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.TooLarge));
  });

  it('should download an archive as large as its bound', async () => {
    // Arrange
    const archive = new Uint8Array(67_108_864);
    const { source } = createSource(createArchiveAnswers(archive));

    // Act
    const downloaded = await source.downloadSite(
      createReleaseVersion('0.97.0'),
      new AbortController().signal,
    );

    // Assert
    expect(downloaded.byteLength).toBe(67_108_864);
  });

  it('should fail with TooLarge when an archive passes its bound', async () => {
    // Arrange
    const { source } = createSource(createArchiveAnswers(new Uint8Array(67_108_865)));

    // Act
    const failure = await source
      .downloadSite(createReleaseVersion('0.97.0'), new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.TooLarge));
  });

  it('should follow a redirect within the API', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}?per_page=100`]: {
          headers: {
            location: `${API}/moved`,
          },
          status: 301,
        },
        [`${API}/moved`]: {
          body: '[]',
        },
      }),
    );

    // Act
    const candidates = await source.listReleases(new AbortController().signal);

    // Assert
    expect(candidates).toStrictEqual([]);
  });

  it('should read the releases of a repository whose name holds a dot', async () => {
    // Arrange
    const fake = createFetchFake({
      'https://api.github.com/repos/droneey/site.docs/releases?per_page=100': {
        body: '[]',
      },
    });
    const source = createGitHubReleaseSource({
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_REPOSITORY: 'droneey/site.docs',
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_TOKEN_FILE: '/no/such/token',
      },
      fetch: fake.fetch,
    });

    // Act
    const candidates = await source.listReleases(new AbortController().signal);

    // Assert
    expect(candidates).toStrictEqual([]);
  });

  it('should read no latest release when GitHub has none', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}/latest`]: {
          body: '{"message":"Not Found"}',
          status: 404,
        },
      }),
    );

    // Act
    const latest = await source.findLatestRelease(new AbortController().signal);

    // Assert
    expect(latest).toBeUndefined();
  });

  it.each([
    {
      body: 'not json',
      condition: 'are no JSON',
    },
    {
      body: '{"releases":[]}',
      condition: 'are no list',
    },
  ])('should fail with Malformed when the releases $condition', async ({ body }) => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}?per_page=100`]: {
          body,
        },
      }),
    );

    // Act
    const failure = await source
      .listReleases(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('code', ReleaseSourceFailure.Malformed);
  });

  it('should fail with Malformed when the latest release names no tag', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}/latest`]: {
          body: '[]',
        },
      }),
    );

    // Act
    const failure = await source
      .findLatestRelease(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('code', ReleaseSourceFailure.Malformed);
  });

  it('should fail with Refused when GitHub refuses the list', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}?per_page=100`]: {
          status: 500,
        },
      }),
    );

    // Act
    const failure = await source
      .listReleases(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Refused));
  });

  it('should fail with DigestMismatch when the archive does not match its checksum', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${ASSETS}/archive`]: {
          body: 'other',
        },
      }),
    );

    // Act
    const failure = await source
      .downloadSite(createReleaseVersion('0.97.0'), new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.DigestMismatch));
  });

  it('should fail with TooLarge when the token file is larger than a token', async () => {
    // Arrange
    const { source } = createSource(createAnswers(), createTokenFile('t'.repeat(4097)));

    // Act
    const failure = await source
      .listReleases(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.TooLarge));
  });

  it.each([
    {
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_API_URL: 'http://api.github.com',
      },
      problems: [
        'GITHUB_API_URL',
      ],
    },
    {
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_REPOSITORY: 'constitution',
      },
      problems: [
        'GITHUB_REPOSITORY',
      ],
    },
    {
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_SERVER_URL: 'not a url',
      },
      problems: [
        'GITHUB_SERVER_URL',
      ],
    },
    {
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_TOKEN_FILE: '',
      },
      problems: [
        'GITHUB_TOKEN_FILE',
      ],
    },
  ])('should fail with InvalidReleasesInputError naming $problems', ({ env, problems }) => {
    // Act
    const create = () =>
      createGitHubReleaseSource({
        env,
        fetch: createFetchFake({}).fetch,
      });

    // Assert
    expect(create).toThrow(new InvalidReleasesInputError(problems));
  });
});

describe("createGitHubReleaseSource against GitHub's answers", () => {
  it('should ask the API for its own format of JSON and send no token where it has none', async () => {
    // Arrange
    const { sent, source } = createSource();

    // Act
    await source.listReleases(new AbortController().signal);

    // Assert
    expect(sent).toStrictEqual([
      {
        accept: 'application/vnd.github+json',
        address: `${API}?per_page=100`,
        authorization: undefined,
        method: 'GET',
      },
    ]);
  });

  it('should send a token as large as its bound', async () => {
    // Arrange
    const token = 't'.repeat(4096);
    const { sent, source } = createSource(createAnswers(), createTokenFile(token));

    // Act
    await source.listReleases(new AbortController().signal);

    // Assert
    expect(sent[0]?.authorization).toBe(`Bearer ${token}`);
  });

  it.each([
    {
      assets: [
        'constitution-docs.tar.gz',
      ],
      condition: 'no checksum',
    },
    {
      assets: [
        'constitution-docs.tar.gz.sha256',
      ],
      condition: 'no archive',
    },
  ])('should read a release with $condition as one that carries no site', async ({ assets }) => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}?per_page=100`]: {
          body: JSON.stringify([
            {
              assets: assets.map((name) => ({
                name,
              })),
              draft: false,
              prerelease: false,
              // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
              tag_name: 'v0.97.0',
            },
          ]),
        },
      }),
    );

    // Act
    const candidates = await source.listReleases(new AbortController().signal);

    // Assert
    expect(candidates).toStrictEqual([
      createReleaseCandidate({
        carriesSite: false,
        tag: 'v0.97.0',
      }),
    ]);
  });

  it('should fail with Refused when GitHub refuses the latest release', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}/latest`]: {
          status: 500,
        },
      }),
    );

    // Act
    const failure = await source
      .findLatestRelease(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Refused));
  });

  it('should fail with Refused when GitHub refuses an asset', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${DOWNLOADS}/constitution-docs.tar.gz.sha256`]: {
          status: 500,
        },
      }),
    );

    // Act
    const failure = await source
      .downloadSite(createReleaseVersion('0.97.0'), new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Refused));
  });

  it('should download an asset GitHub serves from its other asset host', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${DOWNLOADS}/constitution-docs.tar.gz`]: {
          headers: {
            location: 'https://objects.githubusercontent.com/archive',
          },
          status: 302,
        },
        'https://objects.githubusercontent.com/archive': {
          body: site,
        },
      }),
    );

    // Act
    const archive = await source.downloadSite(
      createReleaseVersion('0.97.0'),
      new AbortController().signal,
    );

    // Assert
    expect(archive).toStrictEqual(site);
  });

  it.each([
    {
      apiUrl: 'https://github.example/api/v3',
    },
    {
      apiUrl: 'https://github.example/api/v3/',
    },
  ])('should read the releases under $apiUrl', async ({ apiUrl }) => {
    // Arrange
    const fake = createFetchFake({
      'https://github.example/api/v3/repos/droneey/constitution/releases?per_page=100': {
        body: '[]',
      },
    });
    const source = createGitHubReleaseSource({
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_API_URL: apiUrl,
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        GITHUB_TOKEN_FILE: '/no/such/token',
      },
      fetch: fake.fetch,
    });

    // Act
    const candidates = await source.listReleases(new AbortController().signal);

    // Assert
    expect(candidates).toStrictEqual([]);
  });

  it.each([
    {
      condition: 'has text before the owner',
      repository: 'my org/constitution',
    },
    {
      condition: 'has a third part',
      repository: 'droneey/constitution/docs',
    },
  ])(
    'should fail with InvalidReleasesInputError when GITHUB_REPOSITORY $condition',
    ({ repository }) => {
      // Act
      const create = () =>
        createGitHubReleaseSource({
          env: {
            // biome-ignore lint/style/useNamingConvention: the variable's own name
            GITHUB_REPOSITORY: repository,
          },
          fetch: createFetchFake({}).fetch,
        });

      // Assert
      expect(create).toThrow(
        new InvalidReleasesInputError([
          'GITHUB_REPOSITORY',
        ]),
      );
    },
  );

  it.each([
    {
      body: 'not json',
      cause: 'SyntaxError',
    },
    {
      body: '{"releases":[]}',
      cause: 'ZodError',
    },
  ])('should keep the $cause as the cause of a malformed list', async ({ body, cause }) => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}?per_page=100`]: {
          body,
        },
      }),
    );

    // Act
    const failure = await source
      .listReleases(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('cause.name', cause);
  });

  it('should keep the cause of a malformed latest release', async () => {
    // Arrange
    const { source } = createSource(
      createAnswers({
        [`${API}/latest`]: {
          body: '[]',
        },
      }),
    );

    // Act
    const failure = await source
      .findLatestRelease(new AbortController().signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('cause');
  });
});
