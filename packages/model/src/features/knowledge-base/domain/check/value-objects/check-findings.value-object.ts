import type { Finding } from '../../finding/value-objects';

/** What a check finds: its findings, and its notes, which never fail. */
interface CheckFindings {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
}

export type { CheckFindings };
