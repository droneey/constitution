import type { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import type { CallContext } from '../../types';
import type { SpecsToRun } from '../spec-runner.port.ts';

const createCallContext = (timeoutMs = 30_000): CallContext => ({
  signal: new AbortController().signal,
  timeoutMs,
});

const createSpecsToRun = (
  specPath: UnitRelativePath,
  overrides: Partial<SpecsToRun> = {},
): SpecsToRun => ({
  isCoverageRecorded: false,
  specPaths: [
    specPath,
  ],
  ...overrides,
});

export { createCallContext, createSpecsToRun };
