import type { ProgressReporterPort } from '#/kernel/contracts';

import {
  InvalidReleasesInputError,
  ReleaseSourceError,
  SiteArchiveError,
  SiteOutputError,
} from '../../application/errors';
import type { Progress } from '../../application/types';
import type { LayOutReleases, UnvalidatedReleasesInput } from '../../application/use-cases';
import { parseLayOutReleasesInput } from '../../application/use-cases';
import { EXIT_CODE_BY_STOP_SIGNAL, ExitCode, StopSignal } from '../constants';
import {
  formatDefect,
  formatProgress,
  formatReleaseSourceFailure,
  formatSiteArchiveFailure,
  formatSiteOutputFailure,
  formatStopped,
  formatUsageFailure,
} from './lay-out-releases.messages';

interface ReleasesProgramInput {
  readonly layOutReleases: LayOutReleases;
  readonly listenForStop: (signal: StopSignal, onStop: () => void) => void;
  readonly writeError: (text: string) => void;
}

interface ReleasesProgram {
  readonly run: (input: UnvalidatedReleasesInput) => Promise<ExitCode>;
}

const createProgressReporter = (
  writeError: (text: string) => void,
): ProgressReporterPort<Progress> => ({
  report: (progress) => {
    writeError(`${formatProgress(progress)}\n`);
  },
});

const answerFailure = (
  error: unknown,
  stopCode: ExitCode | undefined,
  writeError: (text: string) => void,
): ExitCode => {
  if (stopCode !== undefined) {
    writeError(formatStopped());

    return stopCode;
  }

  if (error instanceof InvalidReleasesInputError) {
    writeError(formatUsageFailure(error.problems));

    return ExitCode.Usage;
  }

  if (error instanceof ReleaseSourceError) {
    writeError(formatReleaseSourceFailure(error.code));

    return ExitCode.Failure;
  }

  if (error instanceof SiteArchiveError) {
    writeError(formatSiteArchiveFailure(error.code));

    return ExitCode.Failure;
  }

  if (error instanceof SiteOutputError) {
    writeError(formatSiteOutputFailure(error.code, error.path));

    return ExitCode.Failure;
  }

  writeError(formatDefect(error instanceof Error ? error.name : typeof error));

  return ExitCode.Defect;
};

const createReleasesProgram = ({
  layOutReleases,
  listenForStop,
  writeError,
}: ReleasesProgramInput): ReleasesProgram => ({
  run: async (input) => {
    const stop = new AbortController();
    let stopCode: ExitCode | undefined;

    for (const signal of Object.values(StopSignal)) {
      listenForStop(signal, () => {
        stopCode = EXIT_CODE_BY_STOP_SIGNAL[signal];
        stop.abort();
      });
    }

    try {
      await layOutReleases(parseLayOutReleasesInput(input), stop.signal);

      return ExitCode.Success;
    } catch (error) {
      return answerFailure(error, stopCode, writeError);
    }
  },
});

export type { ReleasesProgram, ReleasesProgramInput };
export { createProgressReporter, createReleasesProgram };
