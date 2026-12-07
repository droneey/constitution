import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { PublishedUnit } from '../published-declarations.ts';
import { readPublishedUnit } from '../published-declarations.ts';

const laid: string[] = [];

// Why: the fixture loads no `@types` package, so the unit's types are only its own files.
const unitTsconfig = JSON.stringify({
  compilerOptions: {
    module: 'preserve',
    noEmit: true,
    strict: true,
    target: 'esnext',
    types: [],
  },
  include: [
    'src',
  ],
});

// Why: the plugin reads its unit from the working folder, as a script run from the unit does.
async function readUnitAt(unit: string, args: readonly string[]): Promise<PublishedUnit> {
  const before = process.cwd();

  process.chdir(unit);

  try {
    return await readPublishedUnit(args);
  } finally {
    process.chdir(before);
  }
}

function layFolder(files: Readonly<Record<string, string>>): string {
  const folder = realpathSync(mkdtempSync(path.join(tmpdir(), 'published-declarations-')));

  laid.push(folder);

  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(folder, name)), {
      recursive: true,
    });
    writeFileSync(path.join(folder, name), text, 'utf8');
  }

  return folder;
}

function removeLaidFolders(): void {
  for (const folder of laid.splice(0)) {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
}

export { layFolder, readUnitAt, removeLaidFolders, unitTsconfig };
