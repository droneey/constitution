import type { Release, ReleaseCandidate, ReleaseLayout } from '../types';
import { ReleaseVersion } from '../value-objects';

interface LayoutInput {
  readonly current: ReleaseVersion;
  readonly kept: readonly Release[];
  readonly latest: ReleaseVersion | undefined;
}

const selectKeptReleases = (
  candidates: readonly ReleaseCandidate[],
  keptCount: number,
): readonly Release[] =>
  candidates
    .flatMap((candidate) => {
      const version = ReleaseVersion.parseTag(candidate.tag);

      return candidate.isDraft ||
        !candidate.carriesSite ||
        version === undefined ||
        !ReleaseVersion.checkIsServed(version)
        ? []
        : [
            {
              isPrerelease: candidate.isPrerelease,
              version,
            },
          ];
    })
    .toSorted((left, right) => ReleaseVersion.compareNewestFirst(left.version, right.version))
    .slice(0, keptCount);

const layOutReleases = ({ current, kept, latest }: LayoutInput): ReleaseLayout => {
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
  const shownLatest = unpacked.find((version) => version === latest) ?? current;
  const prereleases = new Set(
    kept.filter((release) => release.isPrerelease).map((release) => release.version),
  );

  return {
    latest: shownLatest,
    servesCurrent,
    unpacked,
    versions: served
      .filter((version) => version === shownLatest || !prereleases.has(version))
      .toSorted(ReleaseVersion.compareNewestFirst),
  };
};

export { layOutReleases, selectKeptReleases };
