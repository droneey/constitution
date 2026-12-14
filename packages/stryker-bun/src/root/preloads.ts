import { writeFileSync } from 'node:fs';

import type { CoverageRecordHost } from '#/features/specs/infrastructure/bun-test';
import { recordCoverage as recordCoverageTo } from '#/features/specs/infrastructure/bun-test';

const recordCoverage = (host: Omit<CoverageRecordHost, 'writeFile'>): void => {
  recordCoverageTo({
    ...host,
    writeFile: writeFileSync,
  });
};

export { recordCoverage };
