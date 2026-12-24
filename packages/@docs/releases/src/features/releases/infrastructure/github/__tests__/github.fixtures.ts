import type { Environment } from '../github-settings';
import type { HeldAnswer } from './fetch.fake';

interface GitHubAnswers {
  readonly archive: HeldAnswer;
  readonly checksum: HeldAnswer;
  readonly elsewhere: Readonly<Record<string, HeldAnswer>>;
  readonly latest: HeldAnswer;
  readonly releases: HeldAnswer;
}

interface GitHubEnvironment {
  readonly apiUrl?: string;
  readonly repository?: string;
  readonly serverUrl?: string;
  readonly tokenFile?: string;
}

const RELEASES = 'https://api.github.com/repos/droneey/constitution/releases';
const DOWNLOADS = 'https://github.com/droneey/constitution/releases/download/v0.97.0';

export const GITHUB_ADDRESSES = {
  archive: `${DOWNLOADS}/constitution-docs.tar.gz`,
  checksum: `${DOWNLOADS}/constitution-docs.tar.gz.sha256`,
  latest: `${RELEASES}/latest`,
  releases: `${RELEASES}?per_page=100`,
} as const;

export const site = new TextEncoder().encode('site');

// Why: the SHA-256 of the bytes of "site", as `sha256sum` writes it.
export const SITE_CHECKSUM =
  'fbae041b02c41ed0fd8a4efb039bc780dd6af4a1f0c420f42561ae705dda43fe  constitution-docs.tar.gz\n';

// Why: GitHub's documented answer to listing a repository's releases, cut to the fields read.
export const createReleasesAnswer = (
  assets: readonly string[] = [
    'constitution-docs.tar.gz',
    'constitution-docs.tar.gz.sha256',
  ],
): HeldAnswer => ({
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
});

export const createRedirect = (location: string, status = 302): HeldAnswer => ({
  headers: {
    location,
  },
  status,
});

export const createArchiveAnswers = (
  archive: Uint8Array,
): Pick<GitHubAnswers, 'archive' | 'checksum'> => ({
  archive: {
    body: archive,
  },
  checksum: {
    body: `${new Bun.CryptoHasher('sha256').update(archive).digest('hex')}  constitution-docs.tar.gz\n`,
  },
});

export const createGitHubAnswers = ({
  elsewhere,
  ...overrides
}: Partial<GitHubAnswers> = {}): Record<string, HeldAnswer> => {
  const answers = {
    archive: {
      body: site,
    },
    checksum: {
      body: SITE_CHECKSUM,
    },
    latest: {
      body: JSON.stringify({
        // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
        tag_name: 'v0.97.0',
      }),
    },
    releases: createReleasesAnswer(),
    ...overrides,
  };

  return {
    [GITHUB_ADDRESSES.archive]: answers.archive,
    [GITHUB_ADDRESSES.checksum]: answers.checksum,
    [GITHUB_ADDRESSES.latest]: answers.latest,
    [GITHUB_ADDRESSES.releases]: answers.releases,
    ...elsewhere,
  };
};

export const createGitHubEnvironment = ({
  apiUrl,
  repository,
  serverUrl,
  tokenFile = '/no/such/token',
}: GitHubEnvironment = {}): Environment => ({
  // biome-ignore lint/style/useNamingConvention: the variable's own name
  GITHUB_API_URL: apiUrl,
  // biome-ignore lint/style/useNamingConvention: the variable's own name
  GITHUB_REPOSITORY: repository,
  // biome-ignore lint/style/useNamingConvention: the variable's own name
  GITHUB_SERVER_URL: serverUrl,
  // biome-ignore lint/style/useNamingConvention: the variable's own name
  GITHUB_TOKEN_FILE: tokenFile,
});

export type { GitHubAnswers };
