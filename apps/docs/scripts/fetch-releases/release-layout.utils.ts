import { z } from 'zod';

const ARCHIVE = 'constitution-docs.tar.gz';

const checksumFile = `${ARCHIVE}.sha256`;

const RELEASE_TAG = /^v(\d+\.\d+\.\d+)$/;

interface Release {
  readonly prerelease: boolean;
  readonly version: string;
}

interface ReleaseLayout {
  readonly latest: string;
  readonly servesCurrent: boolean;
  readonly unpacked: readonly string[];
  readonly versions: readonly string[];
}

const gitHubReleasesDto = z.array(
  z.object({
    assets: z.array(
      z.object({
        name: z.string(),
      }),
    ),
    draft: z.boolean(),
    prerelease: z.boolean(),
    // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
    tag_name: z.string(),
  }),
);

// Why: a numeric collation compares each run of digits by its value, so 0.10.0 follows 0.9.0.
const versionOrder = new Intl.Collator('en', {
  numeric: true,
});

const compareNewestFirst = (left: string, right: string): number =>
  versionOrder.compare(right, left);

// Why: the sites of the releases up to this one write markup from strings, which the host's Trusted
// Types policy blocks, so they are not served.
const LAST_UNSERVED_RELEASE = '0.95.0';

/** @throws {z.ZodError} when the answer is no list of releases */
const selectKeptReleases = (answer: unknown, kept: number): readonly Release[] =>
  gitHubReleasesDto
    .parse(answer)
    .flatMap((release) => {
      const version = RELEASE_TAG.exec(release.tag_name)?.[1];
      const names = release.assets.map((asset) => asset.name);

      return release.draft ||
        version === undefined ||
        versionOrder.compare(version, LAST_UNSERVED_RELEASE) <= 0 ||
        !names.includes(ARCHIVE) ||
        !names.includes(checksumFile)
        ? []
        : [
            {
              prerelease: release.prerelease,
              version,
            },
          ];
    })
    .toSorted((left, right) => compareNewestFirst(left.version, right.version))
    .slice(0, kept);

const checkArchiveMatches = (checksumFile: string, archive: Uint8Array): boolean =>
  checksumFile.split(' ')[0] === new Bun.CryptoHasher('sha256').update(archive).digest('hex');

const findLatestRelease = (answer: unknown): string | undefined => {
  const parsed = z
    .object({
      // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
      tag_name: z.string(),
    })
    .safeParse(answer);

  return parsed.success ? RELEASE_TAG.exec(parsed.data.tag_name)?.[1] : undefined;
};

const layOutReleases = (
  kept: readonly Release[],
  current: string,
  gitHubLatest: string | undefined,
): ReleaseLayout => {
  const unpacked = [
    ...new Set(kept.map((release) => release.version)),
  ];
  const servesCurrent = !unpacked.includes(current);
  const served = servesCurrent
    ? [
        ...unpacked,
        current,
      ]
    : unpacked;
  const latest = unpacked.find((version) => version === gitHubLatest) ?? current;
  const prereleases = new Set(
    kept.filter((release) => release.prerelease).map((release) => release.version),
  );

  return {
    latest,
    servesCurrent,
    unpacked,
    versions: served
      .filter((version) => version === latest || !prereleases.has(version))
      .toSorted(compareNewestFirst),
  };
};

export type { Release };
export {
  ARCHIVE,
  checkArchiveMatches,
  checksumFile,
  findLatestRelease,
  layOutReleases,
  selectKeptReleases,
};
