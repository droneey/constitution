import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { plainThemes } from '../../src/__tests__/themes.fixtures';
import type { PresetsCheck, PresetsWrite } from '../../src/features/presets';
import { createCheckPresets, createWritePresets, ExitCode } from '../../src/features/presets';
import type { StepRunner, StepsRun } from '../../src/features/presets/application/contracts';
import { RunStatus } from '../../src/features/presets/application/contracts';
import type { Outcome } from '../../src/features/presets/application/use-cases';
import { OutcomeStatus } from '../../src/features/presets/application/use-cases';
import type { Failure } from '../../src/features/presets/domain/generation/value-objects';
import { FailureKind } from '../../src/features/presets/domain/generation/value-objects';
import type { Step } from '../../src/features/presets/domain/protocol/value-objects';
import { StepKind } from '../../src/features/presets/domain/protocol/value-objects';
import type { LeafPath } from '../../src/features/presets/domain/shared/value-objects';
import { LeafPath as Leaves } from '../../src/features/presets/domain/shared/value-objects';
import { createStepRunner } from '../../src/features/presets/infrastructure/file-system';
import { createPresetsDependencies, createProgram } from '../../src/root';
import type { BookSetup, CaseStart, Given } from './acceptance.fixtures';
import {
  applyGiven,
  layFinal,
  layStart,
  listFixtures,
  readCases,
  readField,
  readList,
  readText,
  readTree,
  resolveFixturePath,
} from './acceptance.fixtures';

const gitEnvironment: Readonly<Record<string, string>> = Object.fromEntries(
  [
    'HOME',
    'PATH',
  ].map((name) => [
    name,
    process.env[name] ?? '',
  ]),
);

const CRASH = 'crashed after a step';

const CRASH_EXIT = 70;

interface CaseSpec {
  readonly books: readonly BookSetup[];
  readonly create: CaseStart['create'];
  readonly fixture: string;
  readonly spec: unknown;
}

interface Comparisons {
  readonly actual: unknown[];
  readonly expected: unknown[];
}

interface StepRun {
  readonly exit: number;
  readonly outcome: Outcome<PresetsCheck> | Outcome<PresetsWrite> | undefined;
}

interface Running {
  readonly comparisons: Comparisons;
  readonly each: CaseSpec;
  readonly project: string;
}

const compare = (
  comparisons: Comparisons,
  label: string,
  found: {
    actual: unknown;
    expected: unknown;
  },
): void => {
  comparisons.actual.push([
    label,
    found.actual,
  ]);
  comparisons.expected.push([
    label,
    found.expected,
  ]);
};

const createDependencies = (stepRunner: StepRunner): Parameters<typeof createWritePresets>[0] => ({
  ...createPresetsDependencies(gitEnvironment),
  stepRunner,
});

enum Command {
  Check = 'check',
  Write = 'write',
}

const runCommand = async (
  command: Command,
  project: string,
  stepRunner: StepRunner = createStepRunner(),
): Promise<StepRun> => {
  let outcome: StepRun['outcome'];
  const dependencies = createDependencies(stepRunner);
  const check = createCheckPresets(dependencies);
  const write = createWritePresets(dependencies);
  const program = createProgram({
    defectLog: undefined,
    checkPresets: (context) => {
      const checked = check(context);

      outcome = checked;

      return checked;
    },
    cwd: project,
    themes: plainThemes,
    write: () => {},
    writeError: () => {},
    writePresets: (context) => {
      const written = write(context);

      outcome = written;

      return written;
    },
  });
  // Why: the cases lay their projects uncommitted, so a write is forced;
  // what it holds back is a case of its own.
  const exit = await program.run([
    'presets',
    command,
    '--project',
    project,
    ...(command === Command.Write
      ? [
          '--force',
        ]
      : []),
  ]);

  return {
    exit,
    outcome,
  };
};

const sortJson = (values: readonly unknown[]): readonly string[] =>
  values.map((each) => JSON.stringify(each)).toSorted();

const writeLeaf = (leaf: LeafPath): unknown => Leaves.write(leaf);

const writeDifferences = (checked: PresetsCheck): readonly string[] =>
  sortJson(
    checked.differences.map((difference) => ({
      imported: 'imported' in difference ? difference.imported : undefined,
      kind: difference.kind,
      leaves: sortJson(difference.leaves.map(writeLeaf)),
      path: difference.path,
    })),
  );

const readDifferences = (spec: unknown): readonly string[] =>
  sortJson(
    readList(spec).map((difference) => ({
      imported: readField(difference, 'imported'),
      kind: readField(difference, 'kind'),
      leaves: sortJson(readList(readField(difference, 'leaves'))),
      path: readField(difference, 'path'),
    })),
  );

const writeRefusal = (failure: Failure): unknown =>
  failure.kind === FailureKind.Refused
    ? {
        code: failure.refusal.code,
        findings: sortJson(
          failure.refusal.findings.map((finding) => [
            finding.family,
            finding.code,
            finding.subject,
          ]),
        ),
        leaves: sortJson(failure.refusal.leaves.map(writeLeaf)),
        paths: sortJson(failure.refusal.paths),
      }
    : failure.kind;

const readRefusal = (spec: unknown): unknown => ({
  code: readField(spec, 'code'),
  findings: sortJson(readList(readField(spec, 'findings'))),
  leaves: sortJson(readList(readField(spec, 'leaves'))),
  paths: sortJson(readList(readField(spec, 'paths'))),
});

const writeReported = (reported: PresetsWrite['left']): readonly string[] =>
  sortJson(
    reported.map(({ leaf, path }) => ({
      leaf: writeLeaf(leaf),
      path,
    })),
  );

const readReported = (spec: unknown): readonly string[] =>
  sortJson(
    readList(spec).map((each) => ({
      leaf: readField(each, 'leaf'),
      path: readField(each, 'path'),
    })),
  );

const checkExitCodes: readonly number[] = [
  ExitCode.Success,
  ExitCode.Differs,
];

const readExit = (exit: number, spec: unknown): unknown => {
  const expected = readField(spec, 'exit');

  return expected === 'either' && checkExitCodes.includes(exit) ? 'either' : exit;
};

const compareCommon = (running: Running, run: StepRun, spec: unknown): void => {
  const refusal = readField(spec, 'refusal');

  if (readField(spec, 'exit') !== undefined) {
    compare(running.comparisons, 'exit', {
      actual: readExit(run.exit, spec),
      expected: readField(spec, 'exit'),
    });
  }

  if (refusal !== undefined) {
    compare(running.comparisons, 'refusal', {
      actual:
        run.outcome?.status === OutcomeStatus.Failed ? writeRefusal(run.outcome.failure) : 'done',
      expected: readRefusal(refusal),
    });
  }
};

const compareCheck = (running: Running, run: StepRun, spec: unknown): void => {
  const differences = readField(spec, 'differences');
  const within = readList(readField(spec, 'differences-within')).map(readText);
  const checked =
    run.outcome?.status === OutcomeStatus.Done && 'differences' in run.outcome.value
      ? run.outcome.value
      : undefined;
  const paths = (checked?.differences ?? []).map(({ path }) => path);

  compareCommon(running, run, spec);

  if (differences !== undefined) {
    compare(running.comparisons, 'differences', {
      actual: checked === undefined ? undefined : writeDifferences(checked),
      expected: readDifferences(differences),
    });
  }

  if (within.length > 0) {
    compare(running.comparisons, 'differences-within', {
      actual: paths.filter((path) => !within.some((glob) => new Bun.Glob(glob).match(path))),
      expected: [],
    });
  }
};

const compareWrite = (running: Running, run: StepRun, spec: unknown): void => {
  const written =
    run.outcome?.status === OutcomeStatus.Done && 'written' in run.outcome.value
      ? run.outcome.value
      : undefined;

  compareCommon(running, run, spec);

  for (const field of [
    'written',
    'removed',
  ] as const) {
    if (readField(spec, field) !== undefined) {
      compare(running.comparisons, field, {
        actual: sortJson(written?.[field] ?? []),
        expected: sortJson(readList(readField(spec, field))),
      });
    }
  }

  for (const field of [
    'overwritten',
    'left',
  ] as const) {
    if (readField(spec, field) !== undefined) {
      compare(running.comparisons, field, {
        actual: writeReported(written?.[field] ?? []),
        expected: readReported(readField(spec, field)),
      });
    }
  }

  for (const [path, source] of Object.entries(readField(spec, 'holds') ?? {})) {
    compare(running.comparisons, `holds ${path}`, {
      actual: readFileSync(join(running.project, path), 'latin1'),
      expected: readFileSync(resolveFixturePath(running.each.fixture, readText(source)), 'latin1'),
    });
  }
};

const createHookedRunner = (hook: unknown, fixture: string): StepRunner => {
  const real = createStepRunner();
  const hooked = readText(readField(hook, 'before-rename'));
  const text = readFileSync(
    resolveFixturePath(fixture, readText(readField(hook, 'put'))),
    'latin1',
  );

  return {
    run: (project, steps): StepsRun => {
      const done: Step[] = [];

      for (const step of steps) {
        if (step.path === hooked) {
          writeFileSync(join(project, hooked), text, 'latin1');
        }

        const one = real.run(project, [
          step,
        ]);

        if (one.status !== RunStatus.Run) {
          return {
            ...one,
            done,
          };
        }

        done.push(step);
      }

      return {
        status: RunStatus.Run,
        done,
      };
    },
  };
};

const createCrashingRunner = (
  at: number,
  counted: {
    steps: number;
  },
): StepRunner => {
  const real = createStepRunner();

  return {
    run: (project, steps): StepsRun => {
      const done = real.run(project, steps.slice(0, Math.max(at - 1, 0)));
      const step = steps[at - 1];

      counted.steps = steps.length;

      if (step?.kind === StepKind.WriteFile) {
        mkdirSync(join(project, step.temporaryFolder), {
          recursive: true,
        });
        writeFileSync(join(project, step.temporaryFolder, `crash-${at}`), step.text, 'utf8');
      }

      if (at > 0) {
        throw new Error(CRASH);
      }

      return done;
    },
  };
};

const readGiven = (spec: unknown): Given | undefined => {
  const put = readField(spec, 'put');
  const books = readField(spec, 'books');
  const links = readField(spec, 'links');

  return spec === undefined
    ? undefined
    : {
        ...(typeof books === 'object' && books !== null
          ? {
              books: Object.fromEntries(
                Object.entries(books).map(([name, layers]) => [
                  name,
                  readList(layers).map(readText),
                ]),
              ),
            }
          : {}),
        ...(typeof links === 'object' && links !== null
          ? {
              links: Object.fromEntries(
                Object.entries(links).map(([path, target]) => [
                  path,
                  readText(target),
                ]),
              ),
            }
          : {}),
        ...(typeof put === 'string'
          ? {
              put,
            }
          : {}),
        remove: readList(readField(spec, 'remove')).map(readText),
      };
};

const startOf = (each: CaseSpec): CaseStart => ({
  books: each.books,
  create: each.create,
  fixture: each.fixture,
  given: readGiven(readField(each.spec, 'given')),
  start: readText(readField(each.spec, 'start')),
});

const runStep = async (running: Running, step: unknown): Promise<readonly Given[]> => {
  const check = readField(step, 'check');
  const write = readField(step, 'write');
  const given = readGiven(readField(step, 'given'));
  const hook = readField(write, 'hook');

  if (check !== undefined) {
    compareCheck(running, await runCommand(Command.Check, running.project), check);
  }

  if (write !== undefined) {
    compareWrite(
      running,
      await runCommand(
        Command.Write,
        running.project,
        hook === undefined ? undefined : createHookedRunner(hook, running.each.fixture),
      ),
      write,
    );
  }

  if (given !== undefined) {
    applyGiven(running.project, running.each.fixture, given);
  }

  return given === undefined
    ? []
    : [
        given,
      ];
};

const runSteps = (running: Running, steps: readonly unknown[]): Promise<readonly Given[]> =>
  steps.reduce<Promise<readonly Given[]>>(
    async (before, step) => [
      ...(await before),
      ...(await runStep(running, step)),
    ],
    Promise.resolve([]),
  );

const removeFolders = (folders: readonly string[]): void => {
  for (const folder of folders) {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
};

const compareFinal = (running: Running, givens: readonly Given[]): void => {
  const finalSpec = readField(running.each.spec, 'final');
  const start = startOf(running.each);
  const base =
    readText(readField(finalSpec, 'tree')) === 'expected'
      ? layStart({
          ...start,
          given: undefined,
          start: 'expected',
        })
      : layStart(start);

  for (const given of givens) {
    applyGiven(base, running.each.fixture, given);
  }

  const expected = layFinal(base, finalSpec, running.each.fixture);
  const skipped = running.each.books.map(({ at }) => at);

  compare(running.comparisons, 'final tree', {
    actual: readTree(running.project, skipped),
    expected: readTree(expected, skipped),
  });
  removeFolders([
    base,
    expected,
  ]);
};

const runInFolder = async (
  each: CaseSpec,
  steps: readonly unknown[],
  comparisons: Comparisons,
): Promise<void> => {
  const running = {
    comparisons,
    each,
    project: layStart(startOf(each)),
  };

  compareFinal(running, await runSteps(running, steps));
  removeFolders([
    running.project,
  ]);
};

const checkIsCrash = (each: CaseSpec): boolean =>
  readList(readField(each.spec, 'steps')).some(
    (step) => readField(readField(step, 'write'), 'crash-after') !== undefined,
  );

const runCrashCase = async (each: CaseSpec, comparisons: Comparisons): Promise<void> => {
  const [, ...rest] = readList(readField(each.spec, 'steps'));
  const counted = {
    steps: 0,
  };
  const probe = layStart(startOf(each));

  await runCommand(Command.Write, probe, createCrashingRunner(0, counted));
  removeFolders([
    probe,
  ]);

  await Array.from(
    {
      length: counted.steps,
    },
    (_step, index) => index + 1,
  ).reduce(async (before, at) => {
    await before;

    const project = layStart(startOf(each));
    const run = await runCommand(Command.Write, project, createCrashingRunner(at, counted));
    const running = {
      comparisons,
      each,
      project,
    };

    compare(comparisons, `crash after step ${at}`, {
      actual: run.exit,
      expected: CRASH_EXIT,
    });
    compareFinal(running, await runSteps(running, rest));
    removeFolders([
      project,
    ]);
  }, Promise.resolve());
};

const runAcceptanceCase = async (each: CaseSpec): Promise<Comparisons> => {
  const comparisons: Comparisons = {
    actual: [],
    expected: [],
  };

  await (checkIsCrash(each)
    ? runCrashCase(each, comparisons)
    : runInFolder(each, readList(readField(each.spec, 'steps')), comparisons));

  return comparisons;
};

const listCases = (): readonly CaseSpec[] =>
  listFixtures().flatMap((fixture) => {
    const cases = readCases(fixture);
    const setup = readField(cases, 'setup');

    return readList(readField(cases, 'cases')).map((spec) => ({
      books: readList(readField(setup, 'books')).map((book) => ({
        at: readText(readField(book, 'at')),
        layers: readList(readField(book, 'layers')).map(readText),
        name: readText(readField(book, 'name')),
      })),
      create: readList(readField(setup, 'create')).map((file) => ({
        path: readText(readField(file, 'path')),
        text: readText(readField(file, 'text')),
      })),
      fixture,
      spec,
    }));
  });

const nameCase = (each: CaseSpec): string =>
  `${each.fixture}/${readText(readField(each.spec, 'id'))}`;

const layCase = (each: CaseSpec): string => layStart(startOf(each));

export { gitEnvironment, layCase, listCases, nameCase, removeFolders, runAcceptanceCase };
