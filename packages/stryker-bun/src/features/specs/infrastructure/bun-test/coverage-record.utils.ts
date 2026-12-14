import { join, relative } from 'node:path';

import type { MutantCoverage } from '../../domain/spec-run/value-objects';
import { COVERAGE_FILE_NAME } from './coverage-file.constants.ts';
import type { StrykerScope } from './stryker-namespace.types.ts';

type Hook = (run: () => void) => void;

interface CoverageRecordHost {
  readonly afterAll: Hook;
  readonly afterEach: Hook;
  readonly beforeEach: Hook;
  readonly globalScope: StrykerScope;
  readonly readMainPath: () => string;
  readonly unitFolderPath: string;
  readonly writeFile: (path: string, text: string) => void;
}

const NO_COVERAGE = {
  perTest: {},
  static: {},
} as const satisfies MutantCoverage;

// Why: a hit while a case runs counts for that case's spec, and a hit between cases, as the files
// load, counts as static, which Stryker runs against every spec that reaches the mutant's file.
const recordCoverage = (host: CoverageRecordHost): void => {
  host.globalScope.__stryker__ ??= {};
  const namespace = host.globalScope.__stryker__;

  host.beforeEach(() => {
    namespace.currentTestId = relative(host.unitFolderPath, host.readMainPath());
  });
  host.afterEach(() => {
    namespace.currentTestId = undefined;
  });
  host.afterAll(() => {
    host.writeFile(
      join(host.unitFolderPath, COVERAGE_FILE_NAME),
      JSON.stringify(namespace.mutantCoverage ?? NO_COVERAGE),
    );
  });
};

export type { CoverageRecordHost };
export { recordCoverage };
