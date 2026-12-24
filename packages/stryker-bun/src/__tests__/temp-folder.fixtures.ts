import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { onTestFinished } from 'bun:test';

// Why: a run stopped by `--bail` skips afterAll and still calls onTestFinished,
// which only a running case may set; a folder the whole file shares is handed afterAll.
const layTempFolder = (setRemoval: (remove: () => void) => void = onTestFinished): string => {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), 'stryker-bun-')));

  setRemoval(() => {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  });

  return folder;
};

export { layTempFolder };
