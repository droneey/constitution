import type { ProgressReporterPort } from '../progress-reporter.port';

interface ProgressReporterFake<TProgress> extends ProgressReporterPort<TProgress> {
  readonly reports: TProgress[];
}

export const createProgressReporterFake = <TProgress>(): ProgressReporterFake<TProgress> => {
  const reports: TProgress[] = [];

  return {
    report: (progress) => {
      reports.push(progress);
    },
    reports,
  };
};
