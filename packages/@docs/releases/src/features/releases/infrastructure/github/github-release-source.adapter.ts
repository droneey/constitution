import type { ReleaseSourcePort } from '../../application/contracts';
import { ReleaseSourceError, ReleaseSourceFailure } from '../../application/errors';
import type { ReleaseCandidate } from '../../domain/release/types';
import { ReleaseVersion } from '../../domain/release/value-objects';
import { gitHubLatestReleaseDto, gitHubReleasesDto } from './dtos';
import {
  API_TIMEOUT_MS,
  ARCHIVE,
  ASSET_TIMEOUT_MS,
  assetOrigins,
  checksumName,
  MAX_ANSWER_BYTES,
  MAX_ARCHIVE_BYTES,
  MAX_CHECKSUM_BYTES,
  MAX_TOKEN_BYTES,
  PAGE_SIZE,
} from './github.constants';
import type { Answer, Fetch } from './github-request';
import { checkAnswered, request } from './github-request';
import type { Environment } from './github-settings';
import { parseGitHubSettings } from './github-settings';
import { HttpStatus } from './http-status.constants';

interface GitHubReleaseSourceInput {
  readonly env: Environment;
  readonly fetch: Fetch;
}

const apiHeaders = {
  Accept: 'application/vnd.github+json',
};

/** @throws {ReleaseSourceError} when the token file is larger than a token */
const readToken = async (tokenFile: string): Promise<string | undefined> => {
  const file = Bun.file(tokenFile);

  if (!(await file.exists())) {
    return undefined;
  }

  if (file.size > MAX_TOKEN_BYTES) {
    throw new ReleaseSourceError(ReleaseSourceFailure.TooLarge);
  }

  // Why: a secret mounted from an unset variable is an empty file, which holds no token.
  const token = (await file.text()).trim();

  return token === '' ? undefined : token;
};

/** @throws {ReleaseSourceError} when the answer is no JSON */
const parseJson = (answer: Answer): unknown => {
  try {
    return JSON.parse(new TextDecoder().decode(answer.body));
  } catch (error) {
    throw new ReleaseSourceError(ReleaseSourceFailure.Malformed, {
      cause: error,
    });
  }
};

const convertToCandidate = (release: {
  readonly assets: readonly {
    readonly name: string;
  }[];
  readonly draft: boolean;
  readonly prerelease: boolean;
  // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
  readonly tag_name: string;
}): ReleaseCandidate => {
  const names = new Set(release.assets.map((asset) => asset.name));

  return {
    carriesSite: names.has(ARCHIVE) && names.has(checksumName),
    isDraft: release.draft,
    isPrerelease: release.prerelease,
    tag: release.tag_name,
  };
};

const computeDigest = (content: Uint8Array): string =>
  new Bun.CryptoHasher('sha256').update(content).digest('hex');

/** @throws {InvalidReleasesInputError} when a GITHUB_* variable is malformed */
const createGitHubReleaseSource = ({ env, fetch }: GitHubReleaseSourceInput): ReleaseSourcePort => {
  const settings = parseGitHubSettings(env);
  const repositoryApi = new URL(`repos/${settings.repository}/releases`, settings.apiUrl);
  const downloads = new URL(`${settings.repository}/releases/download/`, settings.serverUrl);
  const readApi = async (url: URL, signal: AbortSignal): Promise<Answer> =>
    request(url, {
      fetch,
      policy: {
        headers: apiHeaders,
        maxBytes: MAX_ANSWER_BYTES,
        redirectOrigins: new Set([
          settings.apiUrl.origin,
        ]),
        startOrigin: settings.apiUrl.origin,
        timeoutMs: API_TIMEOUT_MS,
        token: await readToken(settings.tokenFile),
      },
      signal,
    });
  const readAsset = async (
    url: URL,
    maxBytes: number,
    signal: AbortSignal,
  ): Promise<Uint8Array> => {
    // Why: an asset is public, so its download carries no token, whatever origin it shares.
    const answer = await request(url, {
      fetch,
      policy: {
        headers: {},
        maxBytes,
        redirectOrigins: assetOrigins,
        startOrigin: settings.serverUrl.origin,
        timeoutMs: ASSET_TIMEOUT_MS,
        token: undefined,
      },
      signal,
    });

    checkAnswered(answer);

    return answer.body;
  };

  return {
    downloadSite: async (version, signal) => {
      const release = new URL(`v${version}/`, downloads);
      const archive = await readAsset(new URL(ARCHIVE, release), MAX_ARCHIVE_BYTES, signal);
      const checksum = new TextDecoder().decode(
        await readAsset(new URL(checksumName, release), MAX_CHECKSUM_BYTES, signal),
      );

      if (checksum.split(' ')[0] !== computeDigest(archive)) {
        throw new ReleaseSourceError(ReleaseSourceFailure.DigestMismatch);
      }

      return archive;
    },
    findLatestRelease: async (signal) => {
      const answer = await readApi(new URL(`${repositoryApi.href}/latest`), signal);

      if (answer.status === HttpStatus.NotFound) {
        return undefined;
      }

      checkAnswered(answer);

      const latest = gitHubLatestReleaseDto.safeParse(parseJson(answer));

      if (!latest.success) {
        throw new ReleaseSourceError(ReleaseSourceFailure.Malformed, {
          cause: latest.error,
        });
      }

      return ReleaseVersion.parseTag(latest.data.tag_name);
    },
    listReleases: async (signal) => {
      const url = new URL(repositoryApi);

      url.searchParams.set('per_page', String(PAGE_SIZE));

      const answer = await readApi(url, signal);

      checkAnswered(answer);

      const releases = gitHubReleasesDto.safeParse(parseJson(answer));

      if (!releases.success) {
        throw new ReleaseSourceError(ReleaseSourceFailure.Malformed, {
          cause: releases.error,
        });
      }

      return releases.data.map(convertToCandidate);
    },
  };
};

export type { Fetch };
export { createGitHubReleaseSource };
