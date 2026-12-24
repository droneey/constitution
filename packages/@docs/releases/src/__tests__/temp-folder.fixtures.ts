import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { onTestFinished } from 'bun:test';

// Why: a run stopped by `--bail` skips afterAll and still calls onTestFinished.
const layTempFolder = (): string => {
  const folder = mkdtempSync(join(tmpdir(), 'releases-'));

  onTestFinished(() => {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  });

  return folder;
};

export { layTempFolder };
