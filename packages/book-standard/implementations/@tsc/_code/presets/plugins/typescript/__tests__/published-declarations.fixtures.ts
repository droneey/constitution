import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { spyOn } from 'bun:test';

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

interface PluginRun {
  readonly exitCode: number | string | undefined;
  readonly lines: readonly string[];
}

let runs = 0;

// Why: a plugin is a script run from a unit's folder, and Bun evaluates a module once for each
// distinct query, so each run imports it afresh in this process, where coverage and mutants reach.
async function runPluginAt(
  plugin: string,
  unit: string,
  args: readonly string[],
): Promise<PluginRun> {
  const before = {
    argv: process.argv,
    cwd: process.cwd(),
    exitCode: process.exitCode,
  };
  const log = spyOn(console, 'log').mockImplementation(() => {});

  runs += 1;
  // Why: Bun keeps an exit code that is set back to undefined, so a run starts from 0.
  process.exitCode = 0;
  process.chdir(unit);
  process.argv = [
    process.argv0,
    plugin,
    ...args,
  ];

  try {
    await import(`${path.join(import.meta.dir, '..', plugin)}?run=${runs}`);

    return {
      exitCode: process.exitCode,
      lines: log.mock.calls.map((call) => call.join(' ')),
    };
  } finally {
    log.mockRestore();
    process.chdir(before.cwd);
    process.argv = before.argv;
    process.exitCode = before.exitCode ?? 0;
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

export type { PluginRun };
export { layFolder, readUnitAt, removeLaidFolders, runPluginAt, unitTsconfig };
