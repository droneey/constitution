import type { MutantCoverage } from '../../domain/spec-run/value-objects';

// Why: the namespace Stryker's instrumented code reads the current test from and counts hits in.
interface StrykerNamespace {
  currentTestId?: string | undefined;
  hitCount?: number;
  mutantCoverage?: MutantCoverage;
}

interface StrykerScope {
  __stryker__?: StrykerNamespace | undefined;
}

declare global {
  var __stryker__: StrykerNamespace | undefined;
}

export type { StrykerScope };
