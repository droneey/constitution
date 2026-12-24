import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { INSTRUMENTER_CONSTANTS } from '@stryker-mutator/api/core';

import { layTempFolder } from '#/__tests__/temp-folder.fixtures.ts';
import { recognise } from '#/libs/errors';

import { SPEC_SCENARIO } from '../../../application/contracts/__tests__/spec-runner.suite.ts';
import type { MutantCoverage, SpecRun } from '../../../domain/spec-run/value-objects';
import { UnitRelativePath } from '../../../domain/unit-specs/value-objects';

type Files = Readonly<Record<string, string>>;

const UNIT: Files = {
  'bunfig.mutation.toml': '[test]\npathIgnorePatterns = ["tests/**"]\n',
  'node_modules/shop/__tests__/shop.test.ts': '',
  [SPEC_SCENARIO.failingPath]: `import { test } from 'bun:test';\n\ntest('${SPEC_SCENARIO.caseTitle}', () => {\n  if (process.env['__STRYKER_ACTIVE_MUTANT__'] !== '1') {\n    throw new Error('broken');\n  }\n});\n`,
  [SPEC_SCENARIO.passingPath]: `import { test } from 'bun:test';\n\ntest('${SPEC_SCENARIO.caseTitle}', () => {});\n`,
  [SPEC_SCENARIO.timingOutPath]: `import { test } from 'bun:test';\n\ntest('${SPEC_SCENARIO.caseTitle}', () => Bun.sleep(60_000), 60_000);\n`,
  'tests/e2e/order.e2e.test.ts': '',
} as const;

// Why: the code imitates Stryker's instrumented code, which counts each hit of a mutant under the
// test the runner names, or as static while it names none; its ids are none an instrumenter gives.
const COVERED_UNIT: Files = {
  'bunfig.mutation.toml': '[test]\n',
  'src/__tests__/idle.test.ts':
    "import { test } from 'bun:test';\n\nimport '../price.ts';\n\ntest('should hold', () => {});\n",
  'src/__tests__/price.test.ts':
    "import { test } from 'bun:test';\n\nimport { price } from '../price.ts';\n\ntest('should hold', () => {\n  price();\n});\n",
  'src/price.ts':
    "const ns = (globalThis.__stryker__ ??= {});\nconst coverage = (ns.mutantCoverage ??= { perTest: {}, static: {} });\nconst cover = (id) => {\n  const hits = ns.currentTestId ? (coverage.perTest[ns.currentTestId] ??= {}) : coverage.static;\n  hits[id] = (hits[id] ?? 0) + 1;\n};\n\ncover('price-load');\n\nexport const price = () => {\n  cover('price-call');\n};\n\nexport const discount = () => {\n  cover('discount-call');\n};\n",
} as const;

const runawaySpecPath = UnitRelativePath.create('src/__tests__/runaway.test.ts');

// Why: the spec imitates Stryker's instrumented code, which counts each hit of the active mutant
// when the runner names a hit count, in a loop the active mutant would keep going a thousand times.
const RUNAWAY_UNIT: Files = {
  'bunfig.mutation.toml': '[test]\n',
  [runawaySpecPath]:
    "import { test } from 'bun:test';\n\nconst ns = (globalThis.__stryker__ ??= {});\nns.activeMutant ??= process.env.__STRYKER_ACTIVE_MUTANT__;\nconst isActive = (id) => {\n  if (ns.activeMutant !== id) {\n    return false;\n  }\n  if (ns.hitCount !== undefined && ++ns.hitCount > ns.hitLimit) {\n    throw new Error('Stryker: Hit count limit reached');\n  }\n  return true;\n};\n\ntest('should hold', () => {\n  for (let hit = 0; hit < 1000 && isActive('1'); hit += 1) {}\n});\n",
} as const;

const litteringSpecPath = UnitRelativePath.create('src/__tests__/littering.test.ts');
const stuckLitteringSpecPath = UnitRelativePath.create('src/__tests__/stuck-littering.test.ts');

const renderLitteringSpec = (end: string): string =>
  `import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';\nimport { join } from 'node:path';\nimport { test } from 'bun:test';\n\ntest('should hold', async () => {\n  mkdirSync(join(process.env.TMPDIR, 'left/shut'), { recursive: true });\n  writeFileSync(join(process.env.TMPDIR, 'left/shut/file'), '');\n  chmodSync(join(process.env.TMPDIR, 'left/shut'), 0);\n  writeFileSync('littered', '');\n  ${end}\n}, 60_000);\n`;

const emptyingSpecPath = UnitRelativePath.create('src/__tests__/emptying.test.ts');

const EMPTYING_UNIT: Files = {
  'bunfig.mutation.toml': '[test]\n',
  [emptyingSpecPath]:
    "import { rmSync } from 'node:fs';\nimport { test } from 'bun:test';\n\ntest('should hold', () => {\n  rmSync(process.env.TMPDIR, { recursive: true });\n});\n",
} as const;

const LITTERING_UNIT: Files = {
  'bunfig.mutation.toml': '[test]\n',
  [litteringSpecPath]: renderLitteringSpec("throw new Error('broken');"),
  [stuckLitteringSpecPath]: renderLitteringSpec('await Bun.sleep(60_000);'),
} as const;

const coveredUnitMutantIds: ReadonlySet<string> = new Set([
  'discount-call',
  'price-call',
  'price-load',
]);

type HitCounts = MutantCoverage['static'];

const selectUnitHits = (hits: HitCounts): HitCounts =>
  Object.fromEntries(Object.entries(hits).filter(([id]) => coveredUnitMutantIds.has(id)));

// Why: under Stryker the runner's own preload is instrumented too, and counts the hits of the
// runner's mutants beside the unit's, so a case reads only the unit's.
const selectUnitCoverage = (run: SpecRun): MutantCoverage | undefined => {
  if (!('coverage' in run) || run.coverage === undefined) {
    return undefined;
  }

  return {
    perTest: Object.fromEntries(
      Object.entries(run.coverage.perTest)
        .map(
          ([specPath, hits]) =>
            [
              specPath,
              selectUnitHits(hits),
            ] as const,
        )
        .filter(([, hits]) => Object.keys(hits).length > 0),
    ),
    static: selectUnitHits(run.coverage.static),
  };
};

const layUnit = (files: Files): string => {
  const unitFolderPath = layTempFolder();

  for (const [filePath, text] of Object.entries(files)) {
    mkdirSync(dirname(join(unitFolderPath, filePath)), {
      recursive: true,
    });
    writeFileSync(join(unitFolderPath, filePath), text);
  }

  return unitFolderPath;
};

const deadPid = Bun.spawnSync(
  [
    'true',
  ],
  {
    env: {},
  },
).pid;

const adapterPath = join(import.meta.dir, '../bun-test-spec-runner.adapter.ts');
const HELD_SPEC_PATH = 'src/__tests__/held.test.ts';
const RUN_PID_FILE_NAME = 'run.pid';
const WAIT_LIMIT_MS = 2000;
const POLL_MS = 20;

// Why: the worker runs the adapter in a process of its own, as Stryker's worker does,
// so a spec can kill it the way a crash does; it passes the active mutant on,
// so a mutant of the adapter is active there.
const WORKER_UNIT: Files = {
  ...UNIT,
  [HELD_SPEC_PATH]: `import { writeFileSync } from 'node:fs';\nimport { test } from 'bun:test';\n\ntest('should hold', async () => {\n  writeFileSync('${RUN_PID_FILE_NAME}', String(process.pid));\n  await Bun.sleep(60_000);\n}, 120_000);\n`,
  'worker.ts': `import { createBunTestSpecRunnerAdapter } from '${adapterPath}';\n\nawait createBunTestSpecRunnerAdapter({ environment: process.env, tempFolderPath: process.cwd(), unitFolderPath: process.cwd() }).runSpecs({ isCoverageRecorded: false, specPaths: [process.argv[2]] }, { signal: new AbortController().signal, timeoutMs: 60_000 });\n`,
} as const;

const passedOnVariables = (): Readonly<Record<string, string>> =>
  Object.fromEntries(
    [
      'HOME',
      'PATH',
      'TMPDIR',
      INSTRUMENTER_CONSTANTS.ACTIVE_MUTANT_ENV_VARIABLE,
    ].flatMap((name) => {
      const variable = process.env[name];

      return variable === undefined
        ? []
        : [
            [
              name,
              variable,
            ],
          ];
    }),
  );

const checkIsAlive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);

    return true;
  } catch (error) {
    recognise({
      caught: error,
      isRecognised: (caught) =>
        caught instanceof Error && 'code' in caught && caught.code === 'ESRCH',
    });

    return false;
  }
};

const waitFor = async (check: () => boolean, deadlineMs: number): Promise<boolean> => {
  if (check()) {
    return true;
  }

  if (performance.now() > deadlineMs) {
    return false;
  }

  await Bun.sleep(POLL_MS);

  return waitFor(check, deadlineMs);
};

const startWorker = (unitFolderPath: string, specPath: string) =>
  Bun.spawn(
    [
      'bun',
      'worker.ts',
      specPath,
    ],
    {
      cwd: unitFolderPath,
      env: passedOnVariables(),
      stderr: 'ignore',
      stdout: 'ignore',
    },
  );

// Why: a run the fix fails to end is killed here,
// so a failing spec leaves no process behind either.
const crashWorkerDuringRun = async (): Promise<{
  readonly isRunLeftBehind: boolean;
}> => {
  const unitFolderPath = layUnit(WORKER_UNIT);
  const pidPath = join(unitFolderPath, RUN_PID_FILE_NAME);
  const worker = startWorker(unitFolderPath, HELD_SPEC_PATH);

  await waitFor(() => existsSync(pidPath), performance.now() + WAIT_LIMIT_MS);
  worker.kill('SIGKILL');
  await worker.exited;

  const runPid = Number(readFileSync(pidPath, 'utf8'));
  const isRunEnded = await waitFor(() => !checkIsAlive(runPid), performance.now() + WAIT_LIMIT_MS);

  if (!isRunEnded) {
    process.kill(runPid, 'SIGKILL');
  }

  return {
    isRunLeftBehind: !isRunEnded,
  };
};

export type { Files };
export {
  COVERED_UNIT,
  crashWorkerDuringRun,
  deadPid,
  EMPTYING_UNIT,
  emptyingSpecPath,
  LITTERING_UNIT,
  layUnit,
  litteringSpecPath,
  RUNAWAY_UNIT,
  runawaySpecPath,
  selectUnitCoverage,
  stuckLitteringSpecPath,
  UNIT,
};
