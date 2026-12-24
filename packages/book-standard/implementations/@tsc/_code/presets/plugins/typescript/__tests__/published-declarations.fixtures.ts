import path from 'node:path';

import { spyOn } from 'bun:test';

import { layFolder } from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';
import type { PublishedUnit } from '../published-declarations.ts';
import { readPublishedUnit } from '../published-declarations.ts';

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
async function readUnitAt(unit: string, args: readonly string[] = []): Promise<PublishedUnit> {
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
  args: readonly string[] = [],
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

// Why: the unit lies one folder down, so a file named from `../` lies outside it.
function layUnit(files: Readonly<Record<string, string>>): string {
  const unit = {
    'package.json': JSON.stringify({
      main: './src/index.ts',
    }),
    'tsconfig.json': unitTsconfig,
    ...files,
  };
  const folder = layFolder(
    Object.fromEntries(
      Object.entries(unit).map(([name, text]) => [
        path.join('unit', name),
        text,
      ]),
    ),
  );

  return path.join(folder, 'unit');
}

export type { PluginRun };
export { layUnit, readUnitAt, runPluginAt };
