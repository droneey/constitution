import type { SpecRun } from '../../domain/spec-run/value-objects';
import type { UnitRelativePath } from '../../domain/unit-specs/value-objects';
import type { CallContext } from '../types';

interface SpecsToRun {
  readonly activeMutantId?: string;
  // Why: the hits of the active mutant past which its run runs away.
  readonly hitLimit?: number;
  // Why: a run that records it hands Stryker what each spec's cases reached,
  // so each mutant runs only the specs that reach it.
  readonly isCoverageRecorded: boolean;
  readonly specPaths: readonly UnitRelativePath[];
}

interface SpecRunnerPort {
  // Why: no spec named passes, as no spec of them fails.
  readonly runSpecs: (specs: SpecsToRun, context: CallContext) => Promise<SpecRun>;
}

export type { SpecRunnerPort, SpecsToRun };
