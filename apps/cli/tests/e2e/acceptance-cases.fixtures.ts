import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { gitEnvironment } from '../../src/__tests__/temp-folder.fixtures';
import { plainThemes } from '../../src/__tests__/themes.fixtures';
import type { PresetsCheck, PresetsWrite } from '../../src/features/presets';
import {
  createCheckPresets,
  createInitProject,
  createWritePresets,
  ExitCode,
} from '../../src/features/presets';
import type { StepRunner, StepsRun } from '../../src/features/presets/application/contracts';
import { RunStatus } from '../../src/features/presets/application/contracts';
import { Outcome, OutcomeStatus } from '../../src/features/presets/application/use-cases';
import type { Failure } from '../../src/features/presets/application/use-cases/shared/outcome';
import { FailureKind } from '../../src/features/presets/application/use-cases/shared/outcome';
import type { Step } from '../../src/features/presets/domain/protocol/value-objects';
import { StepKind } from '../../src/features/presets/domain/protocol/value-objects';
import { LeafPath } from '../../src/features/presets/domain/shared/value-objects';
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
  ...createPresetsDependencies({
    env: gitEnvironment,
    // Why: each case lays its books among its project's own, so the program ships none.
    place: {
      entryFolder: '',
      execPath: '',
      isCompiled: false,
    },
  }),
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
    // Why: the cases hold what the presets do to a project; its own books have cases of their own.
    checkBooks: async () =>
      Outcome.createDone({
        books: [],
      }),
    checkPresets: (context) => {
      const checked = check(context);

      outcome = checked;

      return checked;
    },
    cwd: project,
    initProject: createInitProject(dependencies),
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

const writeLeaf = (leaf: LeafPath): unknown => LeafPath.write(leaf);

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

const buildStart = (each: CaseSpec): CaseStart => ({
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

const compareFinal = (running: Running, givens: readonly Given[]): void => {
  const finalSpec = readField(running.each.spec, 'final');
  const start = buildStart(running.each);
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
};

const runInFolder = async (
  each: CaseSpec,
  steps: readonly unknown[],
  comparisons: Comparisons,
): Promise<void> => {
  const running = {
    comparisons,
    each,
    project: layStart(buildStart(each)),
  };

  compareFinal(running, await runSteps(running, steps));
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
  const probe = layStart(buildStart(each));

  await runCommand(Command.Write, probe, createCrashingRunner(0, counted));

  await Array.from(
    {
      length: counted.steps,
    },
    (_step, index) => index + 1,
  ).reduce(async (before, at) => {
    await before;

    const project = layStart(buildStart(each));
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

const layCase = (each: CaseSpec): string => layStart(buildStart(each));

export { layCase, listCases, nameCase, runAcceptanceCase };
