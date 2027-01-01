import type { ProgressReporterPort } from '#/kernel/contracts';

import { MAX_KEPT_RELEASES } from '../../../domain/release/constants';
import { layOutReleases, selectKeptReleases } from '../../../domain/release/services';
import type { ReleaseSourcePort, SiteArchivePort, SiteOutputPort } from '../../contracts';
import { InvalidReleasesInputError } from '../../errors';
import type { Progress } from '../../types';
import { ProgressKind } from '../../types';

interface LayOutReleasesInput {
  readonly currentBuild: string;
  readonly keptCount: number;
  readonly manifestFile: string;
  readonly outputFolder: string;
}

interface UnvalidatedReleasesInput {
  readonly arguments: readonly string[];
  readonly keptReleases: string | undefined;
}

interface LayOutReleasesPorts {
  readonly progressReporter: ProgressReporterPort<Progress>;
  readonly releaseSource: ReleaseSourcePort;
  readonly siteArchive: SiteArchivePort;
  readonly siteOutput: SiteOutputPort;
}

type LayOutReleases = (input: LayOutReleasesInput, signal: AbortSignal) => Promise<void>;

const ARGUMENT_COUNT = 3;
const DEFAULT_KEPT_RELEASES = '10';
const KEPT_RELEASES = /^\d{1,3}$/u;

const parseKeptCount = (text: string): number | undefined => {
  const count = Number(text);

  return KEPT_RELEASES.test(text) && count <= MAX_KEPT_RELEASES ? count : undefined;
};

const checkIsWhole = (
  given: readonly string[],
): given is readonly [
  string,
  string,
  string,
] => given.length === ARGUMENT_COUNT && given.every((argument) => argument !== '');

/** @throws {InvalidReleasesInputError} when the arguments or KEPT_RELEASES are malformed */
const parseLayOutReleasesInput = ({
  arguments: given,
  keptReleases = DEFAULT_KEPT_RELEASES,
}: UnvalidatedReleasesInput): LayOutReleasesInput => {
  const keptCount = parseKeptCount(keptReleases);

  if (!checkIsWhole(given) || keptCount === undefined) {
    throw new InvalidReleasesInputError([
      ...(checkIsWhole(given)
        ? []
        : [
            'arguments',
          ]),
      ...(keptCount === undefined
        ? [
            'KEPT_RELEASES',
          ]
        : []),
    ]);
  }

  const [currentBuild, manifestFile, outputFolder] = given;

  return {
    currentBuild,
    keptCount,
    manifestFile,
    outputFolder,
  };
};

const createLayOutReleases =
  ({
    progressReporter,
    releaseSource,
    siteArchive,
    siteOutput,
  }: LayOutReleasesPorts): LayOutReleases =>
  async (input, signal) => {
    const current = await siteOutput.readCurrentVersion(input.manifestFile);
    const isReadingReleases = input.keptCount > 0;
    const kept = isReadingReleases
      ? selectKeptReleases(await releaseSource.listReleases(signal), input.keptCount)
      : [];
    const latest = isReadingReleases ? await releaseSource.findLatestRelease(signal) : undefined;

    if (isReadingReleases && latest === undefined) {
      progressReporter.report({
        kind: ProgressKind.NoLatest,
        version: current,
      });
    }
    const layout = layOutReleases({
      current,
      kept,
      latest,
    });
    const staging = await siteOutput.open(input.outputFolder);

    try {
      for (const version of layout.unpacked) {
        progressReporter.report({
          kind: ProgressKind.Unpacking,
          version,
        });
        // biome-ignore lint/performance/noAwaitInLoops: one release at a time, as GitHub asks of its callers, and so one archive in memory
        const files = await siteArchive.unpack(await releaseSource.downloadSite(version, signal));
        await staging.writeRelease(version, files, signal);
      }

      if (layout.servesCurrent) {
        progressReporter.report({
          kind: ProgressKind.ServingCurrent,
          version: current,
        });
        await staging.copyCurrentBuild(input.currentBuild, current, signal);
      }

      await staging.completeSite(layout, signal);
      signal.throwIfAborted();
      await staging.publish();
    } catch (error) {
      // Why: the failure that stopped the run is the one to mend, so a failed cleanup never hides it.
      await staging.discard().catch(() => undefined);
      throw error;
    }

    progressReporter.report({
      kind: ProgressKind.Latest,
      version: layout.latest,
    });
  };

export type { LayOutReleases, LayOutReleasesInput, UnvalidatedReleasesInput };
export { createLayOutReleases, parseLayOutReleasesInput };
