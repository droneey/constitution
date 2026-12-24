import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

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

const layFiles = (
  files: Readonly<Record<string, string>>,
  setRemoval?: Parameters<typeof layTempFolder>[0],
): string => {
  const folderPath = layTempFolder(setRemoval);

  for (const [filePath, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folderPath, filePath)), {
      recursive: true,
    });
    writeFileSync(join(folderPath, filePath), text);
  }

  return folderPath;
};

export { layFiles, layTempFolder };
