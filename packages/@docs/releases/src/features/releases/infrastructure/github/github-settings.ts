import { InvalidReleasesInputError } from '../../application/errors';

type Environment = Readonly<Record<string, string | undefined>>;

interface GitHubSettings {
  readonly apiUrl: URL;
  readonly repository: string;
  readonly serverUrl: URL;
  readonly tokenFile: string;
}

const DEFAULT_API_URL = 'https://api.github.com';
const DEFAULT_REPOSITORY = 'droneey/constitution';
const DEFAULT_SERVER_URL = 'https://github.com';
const DEFAULT_TOKEN_FILE = '/run/secrets/github_token';
const REPOSITORY = /^[\w.-]+\/[\w.-]+$/u;
const HTTPS = 'https:';

// Why: each URL is a base the program resolves paths against,
// so it ends in a slash, as a folder does.
const parseHttpsUrl = (text: string): URL | undefined => {
  const url = URL.parse(text.endsWith('/') ? text : `${text}/`);

  return url?.protocol === HTTPS ? url : undefined;
};

/** @throws {InvalidReleasesInputError} when a GITHUB_* variable is malformed */
const parseGitHubSettings = (env: Environment): GitHubSettings => {
  const apiUrl = parseHttpsUrl(env.GITHUB_API_URL ?? DEFAULT_API_URL);
  const serverUrl = parseHttpsUrl(env.GITHUB_SERVER_URL ?? DEFAULT_SERVER_URL);
  const repository = env.GITHUB_REPOSITORY ?? DEFAULT_REPOSITORY;
  const tokenFile = env.GITHUB_TOKEN_FILE ?? DEFAULT_TOKEN_FILE;
  const isRepository = REPOSITORY.test(repository);

  if (apiUrl === undefined || serverUrl === undefined || !isRepository || tokenFile === '') {
    throw new InvalidReleasesInputError([
      ...(apiUrl === undefined
        ? [
            'GITHUB_API_URL',
          ]
        : []),
      ...(isRepository
        ? []
        : [
            'GITHUB_REPOSITORY',
          ]),
      ...(serverUrl === undefined
        ? [
            'GITHUB_SERVER_URL',
          ]
        : []),
      ...(tokenFile === ''
        ? [
            'GITHUB_TOKEN_FILE',
          ]
        : []),
    ]);
  }

  return {
    apiUrl,
    repository,
    serverUrl,
    tokenFile,
  };
};

export type { Environment };
export { parseGitHubSettings };
