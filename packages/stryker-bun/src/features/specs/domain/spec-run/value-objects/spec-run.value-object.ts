enum SpecRunStatus {
  Passed = 'passed',
  Failed = 'failed',
  TimedOut = 'timed-out',
}

type SpecRun =
  | {
      readonly failureText: string;
      readonly status: SpecRunStatus.Failed;
    }
  | {
      readonly status: SpecRunStatus.Passed | SpecRunStatus.TimedOut;
    };

export type { SpecRun };
export { SpecRunStatus };
