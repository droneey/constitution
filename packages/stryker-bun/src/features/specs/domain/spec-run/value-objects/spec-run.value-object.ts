enum SpecRunStatus {
  Passed = 'passed',
  Failed = 'failed',
  TimedOut = 'timed-out',
}

type HitCounts = Readonly<Record<string, number>>;

// Why: Stryker's instrumented code counts the hits of each mutant by its id, under the test that
// ran it, a spec of the unit, or as static while no case ran, as when the files load.
interface MutantCoverage {
  readonly perTest: Readonly<Record<string, HitCounts>>;
  readonly static: HitCounts;
}

type SpecRun =
  | {
      readonly failureText: string;
      readonly status: SpecRunStatus.Failed;
    }
  | {
      readonly coverage?: MutantCoverage;
      readonly status: SpecRunStatus.Passed;
    }
  | {
      readonly status: SpecRunStatus.TimedOut;
    };

export type { MutantCoverage, SpecRun };
export { SpecRunStatus };
