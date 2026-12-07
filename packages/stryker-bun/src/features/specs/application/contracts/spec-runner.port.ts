import type { SpecRun } from '../../domain/spec-run/value-objects';
import type { UnitRelativePath } from '../../domain/unit-specs/value-objects';
import type { CallContext } from '../types';

interface SpecsToRun {
  readonly activeMutantId?: string;
  readonly specPaths: readonly UnitRelativePath[];
}

interface SpecRunnerPort {
  // Why: no spec named passes, as no spec of them fails.
  readonly runSpecs: (specs: SpecsToRun, context: CallContext) => Promise<SpecRun>;
}

export type { SpecRunnerPort, SpecsToRun };
