import type { ReleaseCandidate } from '../../../domain/release/types';
import type { ReleaseVersion } from '../../../domain/release/value-objects';
import type { ReleaseSourcePort } from '../release-source.port';

interface ReleaseSourceAnswers {
  readonly candidates?: readonly ReleaseCandidate[];
  readonly failure?: Error;
  readonly latest?: ReleaseVersion;
  readonly sites?: ReadonlyMap<string, Uint8Array>;
}

interface ReleaseSourceFake extends ReleaseSourcePort {
  readonly calls: string[];
}

export const createReleaseSourceFake = ({
  candidates = [],
  failure,
  latest,
  sites = new Map(),
}: ReleaseSourceAnswers = {}): ReleaseSourceFake => {
  const calls: string[] = [];
  const answer = async <TAnswer>(call: string, answered: TAnswer): Promise<TAnswer> => {
    calls.push(call);

    if (failure !== undefined) {
      throw failure;
    }

    return answered;
  };

  return {
    calls,
    downloadSite: async (version) => {
      const site = sites.get(version);

      if (site === undefined) {
        throw new RangeError(`no site of ${version}`);
      }

      return answer(`download ${version}`, site);
    },
    findLatestRelease: () => answer('latest', latest),
    listReleases: () => answer('list', candidates),
  };
};
