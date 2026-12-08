import { writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { afterAll, afterEach, beforeEach } from 'bun:test';

import { COVERAGE_FILE_NAME, recordCoverage } from '#/root';

// Why: a spec may change the working folder, so the unit's is read once, before any spec runs.
const unitFolderPath = process.cwd();

globalThis.__stryker__ ??= {};

recordCoverage({
  afterAll,
  afterEach,
  beforeEach,
  namespace: globalThis.__stryker__,
  readSpecPath: () => relative(unitFolderPath, Bun.main),
  writeCoverage: (text) => {
    writeFileSync(join(unitFolderPath, COVERAGE_FILE_NAME), text);
  },
});
