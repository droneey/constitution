import type { MutantCoverage } from '../../domain/spec-run/value-objects';

// Why: the namespace Stryker's instrumented code reads the current test from and counts hits in.
interface StrykerNamespace {
  currentTestId?: string | undefined;
  mutantCoverage?: MutantCoverage;
}

type Hook = (run: () => void) => void;

interface CoverageRecordHost {
  readonly afterAll: Hook;
  readonly afterEach: Hook;
  readonly beforeEach: Hook;
  readonly namespace: StrykerNamespace;
  readonly readSpecPath: () => string;
  readonly writeCoverage: (text: string) => void;
}

const NO_COVERAGE = {
  perTest: {},
  static: {},
} as const satisfies MutantCoverage;

// Why: a hit while a case runs counts for that case's spec, and a hit between cases, as the files
// load, counts as static, which Stryker runs against every spec that reaches the mutant's file.
const recordCoverage = (host: CoverageRecordHost): void => {
  host.beforeEach(() => {
    host.namespace.currentTestId = host.readSpecPath();
  });
  host.afterEach(() => {
    host.namespace.currentTestId = undefined;
  });
  host.afterAll(() => {
    host.writeCoverage(JSON.stringify(host.namespace.mutantCoverage ?? NO_COVERAGE));
  });
};

export type { StrykerNamespace };
export { recordCoverage };
