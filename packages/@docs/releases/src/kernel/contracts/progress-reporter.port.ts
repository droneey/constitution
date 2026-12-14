interface ProgressReporterPort<TProgress> {
  readonly report: (progress: TProgress) => void;
}

export type { ProgressReporterPort };
