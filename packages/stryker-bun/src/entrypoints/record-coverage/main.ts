import { afterAll, afterEach, beforeEach } from 'bun:test';

import { recordCoverage } from '#/root';

recordCoverage({
  afterAll,
  afterEach,
  beforeEach,
  globalScope: globalThis,
  readMainPath: () => Bun.main,
  // Why: a spec may change the working folder, so the unit's is read once, before any spec runs.
  unitFolderPath: process.cwd(),
});
