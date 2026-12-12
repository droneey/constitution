import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type {
  DryRunResult,
  MutantRunOptions,
  MutantRunResult,
  TestRunner,
} from '@stryker-mutator/api/test-runner';
import { DryRunStatus, MutantRunStatus } from '@stryker-mutator/api/test-runner';
import { z } from 'zod';

import type { SpecRunnerPort } from '#/features/specs/application/contracts';
import { createImportGraphFake } from '#/features/specs/application/contracts/__tests__/import-graph.fake.ts';
import { createSpecFinderFake } from '#/features/specs/application/contracts/__tests__/spec-finder.fake.ts';
import type { CallContext } from '#/features/specs/application/types';
import {
  createFindUnitSpecs,
  createRunSpecs,
} from '#/features/specs/application/use-cases/queries';
import type { SpecRun } from '#/features/specs/domain/spec-run/value-objects';
import { SpecRunStatus } from '#/features/specs/domain/spec-run/value-objects';
import { UnitRelativePath } from '#/features/specs/domain/unit-specs/value-objects';
import { createBunSpecsRunner } from '#/features/specs/presentation/bindings/bun-specs-runner.ts';

const modelPath = join(import.meta.dir, '../../../../quint/mutation.qnt');
// Why: a fixed seed draws the same traces in every run,
// so a mutant survives or dies by the code alone.
const SEED = '0x5eed';
const TRACES = 200;
const STEPS = 30;
const UNIT_FOLDER_PATH = '/work';

const tagOf = <
  const T extends readonly [
    string,
    ...string[],
  ],
>(
  tags: T,
) =>
  z.object({
    tag: z.enum(tags),
  });

const stateSchema = z.object({
  answer: z.union([
    tagOf([
      'NoAnswer',
    ]),
    z.object({
      tag: z.enum([
        'DryAnswer',
        'MutantAnswer',
      ]),
      value: tagOf([
        'Complete',
        'Failed',
        'DryTimedOut',
        'Killed',
        'Survived',
        'TimedOut',
      ]),
    }),
  ]),
  baseline: tagOf([
    'Fail',
    'Pass',
  ]),
  calledOff: z.boolean(),
  last: z.object({
    kind: tagOf([
      'Init',
      'Start',
      'Retry',
      'BeginDryRun',
      'BeginMutantRun',
      'SpecsEnd',
      'RunnerTimeout',
      'StrykerTimeout',
      'Crash',
      'Dispose',
      'Stay',
    ]),
    mutant: z.string(),
    worker: z.string(),
  }),
  specs: z.object({
    '#map': z.array(
      z.tuple([
        z.string(),
        tagOf([
          'Fail',
          'Pass',
          'Hang',
          'Unreached',
        ]),
      ]),
    ),
  }),
});

const traceSchema = z.object({
  states: z.array(stateSchema),
});

type ModelState = z.infer<typeof stateSchema>;

interface Observed {
  readonly answer: string | undefined;
  readonly calledOff: boolean;
}

interface Mismatch {
  readonly code: Observed;
  readonly model: Observed;
  readonly step: string;
  readonly trace: number;
}

interface HeldRun {
  readonly context: CallContext;
  readonly end: (run: SpecRun) => void;
}

// Why: the replay plays Stryker, which holds each worker's runner, the run in flight and its answer
// across the steps of a trace.
interface Worker {
  answer: Promise<string> | undefined;
  held: HeldRun | undefined;
  runner: TestRunner | undefined;
}

const createWorker = (): Worker => ({
  answer: undefined,
  held: undefined,
  runner: undefined,
});

const drawTraces = (): readonly (readonly ModelState[])[] => {
  const folderPath = mkdtempSync(join(tmpdir(), 'stryker-bun-traces-'));

  try {
    const run = Bun.spawnSync(
      [
        'quint',
        'run',
        modelPath,
        '--mbt',
        `--seed=${SEED}`,
        `--max-samples=${TRACES}`,
        `--n-traces=${TRACES}`,
        `--max-steps=${STEPS}`,
        `--out-itf=${join(folderPath, 'trace{seq}.itf.json')}`,
      ],
      {
        // Why: Quint needs only its own binary on PATH and the evaluator the lockfile checks under
        // QUINT_HOME, or its own under HOME where none is set.
        env: Object.fromEntries(
          [
            'HOME',
            'PATH',
            'QUINT_HOME',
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
        ),
      },
    );

    if (run.exitCode !== 0) {
      throw new Error(`quint run failed: ${run.stderr.toString('utf8')}`);
    }

    return readdirSync(folderPath).map(
      (name) => traceSchema.parse(JSON.parse(readFileSync(join(folderPath, name), 'utf8'))).states,
    );
  } finally {
    rmSync(folderPath, {
      force: true,
      recursive: true,
    });
  }
};

const dryAnswers: Readonly<Record<DryRunStatus, string>> = {
  [DryRunStatus.Complete]: 'Complete',
  [DryRunStatus.Error]: 'Failed',
  [DryRunStatus.Timeout]: 'DryTimedOut',
};

const mutantAnswers: Readonly<Record<MutantRunStatus, string>> = {
  [MutantRunStatus.Error]: 'Errored',
  [MutantRunStatus.Killed]: 'Killed',
  [MutantRunStatus.Survived]: 'Survived',
  [MutantRunStatus.Timeout]: 'TimedOut',
};

const buildSpecPath = (mutant: string): UnitRelativePath =>
  UnitRelativePath.create(`src/__tests__/${mutant}.test.ts`);

const buildMutantRunOptions = (mutant: string): MutantRunOptions => ({
  activeMutant: {
    fileName: `${UNIT_FOLDER_PATH}/src/${mutant}.ts`,
    id: mutant,
    location: {
      end: {
        column: 1,
        line: 1,
      },
      start: {
        column: 0,
        line: 1,
      },
    },
    mutatorName: 'BooleanLiteral',
    replacement: 'false',
  },
  disableBail: false,
  mutantActivation: 'runtime',
  reloadEnvironment: true,
  sandboxFileName: `${UNIT_FOLDER_PATH}/src/${mutant}.ts`,
  timeout: 1000,
});

// Why: the port answers a run of no spec at once, as `bun test` is never started for one.
const createHeldSpecRunner = (worker: Worker): SpecRunnerPort => ({
  runSpecs: (specs, context) =>
    specs.specPaths.length === 0
      ? Promise.resolve({
          status: SpecRunStatus.Passed,
        })
      : new Promise((resolve) => {
          worker.held = {
            context,
            end: resolve,
          };
        }),
});

const createRunner = (worker: Worker, specs: ReadonlyMap<string, string>): TestRunner => {
  const mutants = [
    ...specs.keys(),
  ];

  return createBunSpecsRunner({
    findUnitSpecs: createFindUnitSpecs({
      importGraph: createImportGraphFake(
        Object.fromEntries(
          mutants.map((mutant) => [
            buildSpecPath(mutant),
            specs.get(mutant) === 'Unreached'
              ? []
              : [
                  `src/${mutant}.ts`,
                ],
          ]),
        ),
      ),
      specFinder: createSpecFinderFake(mutants.map(buildSpecPath)),
    }),
    runSpecs: createRunSpecs({
      specRunner: createHeldSpecRunner(worker),
    }),
    unitFolderPath: UNIT_FOLDER_PATH,
  });
};

const readDryAnswer = ({ status }: DryRunResult): string => dryAnswers[status];

const readMutantAnswer = ({ status }: MutantRunResult): string => mutantAnswers[status];

const endBySpecs = (outcome: string | undefined): SpecRun =>
  outcome === 'Fail'
    ? {
        failureText: 'expected true',
        status: SpecRunStatus.Failed,
      }
    : {
        status: SpecRunStatus.Passed,
      };

// Why: an answer settles over a few promise hops, all of them done before the next task runs.
const flushAnswers = (): Promise<void> =>
  new Promise((resolve) => {
    setImmediate(resolve);
  });

// Why: the model names no mutant for the dry run.
const beginRun = (worker: Worker, mutant: string): Promise<string> | undefined =>
  mutant === ''
    ? worker.runner
        ?.dryRun({
          coverageAnalysis: 'off',
          disableBail: false,
          timeout: 1000,
        })
        .then(readDryAnswer)
    : worker.runner?.mutantRun(buildMutantRunOptions(mutant)).then(readMutantAnswer);

const takeStep = async (
  workers: Map<string, Worker>,
  state: ModelState,
  specs: ReadonlyMap<string, string>,
): Promise<void> => {
  const { kind, mutant, worker: name } = state.last;
  const worker = workers.get(name) ?? createWorker();

  switch (kind.tag) {
    case 'Start':
    case 'Retry': {
      const started = createWorker();

      started.runner = createRunner(started, specs);
      started.answer = kind.tag === 'Retry' ? beginRun(started, mutant) : undefined;
      workers.set(name, started);
      break;
    }
    case 'BeginDryRun':
    case 'BeginMutantRun':
      worker.answer = beginRun(worker, mutant);
      break;
    case 'SpecsEnd':
      worker.held?.end(endBySpecs(mutant === '' ? state.baseline.tag : specs.get(mutant)));
      worker.held = undefined;
      break;
    case 'RunnerTimeout':
      worker.held?.end({
        status: SpecRunStatus.TimedOut,
      });
      worker.held = undefined;
      break;
    case 'StrykerTimeout':
    case 'Dispose':
      // Why: the runner is dropped,
      // but the run it held stays to show whether disposal called it off.
      workers.set(name, {
        ...createWorker(),
        held: worker.held,
      });
      await worker.runner?.dispose?.();
      break;
    case 'Crash':
      workers.set(name, createWorker());
      break;
    case 'Init':
    case 'Stay':
      break;
  }

  await flushAnswers();
};

// Why: a call still in flight peeks as itself, so only a settled answer is taken.
const observe = (worker: Worker): Observed => {
  const peeked = worker.answer === undefined ? undefined : Bun.peek(worker.answer);
  const answer = typeof peeked === 'string' ? peeked : undefined;

  if (answer !== undefined) {
    worker.answer = undefined;
  }

  return {
    answer,
    calledOff: worker.held?.context.signal.aborted ?? false,
  };
};

const readModel = (state: ModelState): Observed => ({
  answer: 'value' in state.answer ? state.answer.value.tag : undefined,
  calledOff: state.calledOff,
});

const replayTrace = (states: readonly ModelState[], trace: number): Promise<Mismatch[]> => {
  const specs = new Map(
    (states[0]?.specs['#map'] ?? []).map(([mutant, { tag }]) => [
      mutant,
      tag,
    ]),
  );
  const workers = new Map<string, Worker>();

  // Why: each step acts on what the steps before it left, so the steps run one after another.
  return states.reduce<Promise<Mismatch[]>>(async (previous, state) => {
    const mismatches = await previous;

    await takeStep(workers, state, specs);

    const code = observe(workers.get(state.last.worker) ?? createWorker());
    const model = readModel(state);

    return Bun.deepEquals(code, model, true)
      ? mismatches
      : [
          ...mismatches,
          {
            code,
            model,
            step: `${state.last.kind.tag} ${state.last.worker} ${state.last.mutant}`,
            trace,
          },
        ];
  }, Promise.resolve([]));
};

// Why: a draw of no trace compares nothing and passes, so the count drawn is reported beside them.
const replayTraces = async (): Promise<{
  readonly mismatches: readonly Mismatch[];
  readonly traces: number;
}> => {
  const traces = drawTraces();
  const mismatches = await Promise.all(traces.map(replayTrace));

  return {
    mismatches: mismatches.flat().slice(0, 3),
    traces: traces.length,
  };
};

export { replayTraces, SEED, TRACES };
