import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { PresetsCheck, PresetsWrite } from '../../src/features/presets';
import { createCheckPresets, createWritePresets } from '../../src/features/presets';
import type { StepRunner, StepsRun } from '../../src/features/presets/application/contracts';
import type { Outcome } from '../../src/features/presets/application/use-cases';
import type { Failure } from '../../src/features/presets/domain/generation/value-objects';
import { FailureKind } from '../../src/features/presets/domain/generation/value-objects';
import type { Step } from '../../src/features/presets/domain/protocol/value-objects';
import { StepKind } from '../../src/features/presets/domain/protocol/value-objects';
import type { LeafPath } from '../../src/features/presets/domain/shared/value-objects';
import { LeafPath as Leaves } from '../../src/features/presets/domain/shared/value-objects';
import {
  createProjectFiles,
  createStepRunner,
} from '../../src/features/presets/infrastructure/file-system';
import { createVersionControl } from '../../src/features/presets/infrastructure/git';
import { createJsoncText } from '../../src/features/presets/infrastructure/jsonc-text';
import { createModelQueries } from '../../src/features/presets/infrastructure/model';
import { createTomlText } from '../../src/features/presets/infrastructure/toml-text';
import { createYamlText } from '../../src/features/presets/infrastructure/yaml-text';
import { createProgram } from '../../src/root';
import type { BookSetup, CaseStart, Given } from './acceptance.fixtures';
import {
  applyGiven,
  fixturePath,
  layFinal,
  layStart,
  listFixtures,
  readCases,
  readField,
  readList,
  readText,
  readTree,
} from './acceptance.fixtures';

/** The environment git runs with in a case: the caller's home and path alone. */
const gitEnv: Readonly<Record<string, string>> = Object.fromEntries(
  [
    'HOME',
    'PATH',
  ].map((name) => [
    name,
    process.env[name] ?? '',
  ]),
);

const CRASH = 'crashed after a step';

/** The code a crashed write ends with: a defect, since a crash is no expected failure. */
const CRASH_EXIT = 70;

/** A case of a fixture project, as its cases.yaml writes it. */
interface CaseSpec {
  readonly books: readonly BookSetup[];
  readonly create: CaseStart['create'];
  readonly fixture: string;
  readonly spec: unknown;
}

/** What a case found and what its fixture expects, compared whole by the proof. */
interface Comparisons {
  readonly actual: unknown[];
  readonly expected: unknown[];
}

/** What a step of a case gives back: the exit code and the use case's outcome. */
interface StepRun {
  readonly exit: number;
  readonly outcome: Outcome<PresetsCheck> | Outcome<PresetsWrite> | undefined;
}

/** A case run in a project folder: the comparisons it collects and the fixture it belongs to. */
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
  modelQueries: createModelQueries(),
  projectFiles: createProjectFiles(),
  stepRunner,
  versionControl: createVersionControl({
    env: gitEnv,
  }),
  jsonText: createJsoncText(),
  tomlText: createTomlText(),
  yamlText: createYamlText(),
});

/** A command of `constitution presets` a step runs, each member's value its name. */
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
    checkPresets: (context) => {
      const checked = check(context);

      outcome = checked;

      return checked;
    },
    cwd: project,
    write: () => {},
    writeError: () => {},
    writePresets: (context) => {
      const written = write(context);

      outcome = written;

      return written;
    },
  });
  const exit = await program.run([
    'presets',
    command,
    '--project',
    project,
  ]);

  return {
    exit,
    outcome,
  };
};

// Why: the fixtures compare differences, paths, leaves and reports as sets, and findings as a multiset (Ambiguity 14).
const sortJson = (values: readonly unknown[]): readonly string[] =>
  values.map((each) => JSON.stringify(each)).toSorted();

const writeLeaf = (leaf: LeafPath): unknown => Leaves.write(leaf);

const writeDifferences = (checked: PresetsCheck): readonly string[] =>
  sortJson(
    checked.differences.map((difference) => ({
      kind: difference.kind,
      leaves: sortJson(difference.leaves.map(writeLeaf)),
      path: difference.path,
    })),
  );

const readDifferences = (spec: unknown): readonly string[] =>
  sortJson(
    readList(spec).map((difference) => ({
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

const writeReported = (reported: PresetsWrite['overwritten']): readonly string[] =>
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

// Why: `either` accepts 0 and 1, the codes of a check that finds no difference and of one that finds some.
const readExit = (exit: number, spec: unknown): unknown => {
  const expected = readField(spec, 'exit');

  return expected === 'either' && (exit === 0 || exit === 1) ? 'either' : exit;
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
      actual: run.outcome?.isDone === false ? writeRefusal(run.outcome.failure) : 'done',
      expected: readRefusal(refusal),
    });
  }
};

const compareCheck = (running: Running, run: StepRun, spec: unknown): void => {
  const differences = readField(spec, 'differences');
  const within = readList(readField(spec, 'differences-within')).map(readText);
  const checked =
    run.outcome?.isDone === true && 'differences' in run.outcome.value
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
    run.outcome?.isDone === true && 'written' in run.outcome.value ? run.outcome.value : undefined;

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
      expected: readFileSync(fixturePath(running.each.fixture, readText(source)), 'latin1'),
    });
  }
};

// Why: a concurrent edit lands just before the step's own read and rename, as a person saving the file would.
const createHookedRunner = (hook: unknown, fixture: string): StepRunner => {
  const real = createStepRunner();
  const hooked = readText(readField(hook, 'before-rename'));
  const text = readFileSync(fixturePath(fixture, readText(readField(hook, 'put'))), 'latin1');

  return {
    run: (project, steps): StepsRun => {
      const run: Step[] = [];

      for (const step of steps) {
        if (step.path === hooked) {
          writeFileSync(join(project, hooked), text, 'latin1');
        }

        const one = real.run(project, [
          step,
        ]);

        if (!one.isRun) {
          return {
            ...one,
            run,
          };
        }

        run.push(step);
      }

      return {
        isRun: true,
        run,
      };
    },
  };
};

// Why: a crash after step k runs the steps before it, writes step k's temp file into its `.tmp/`, and stops
// (Ambiguity 19); k = 0 only counts the steps.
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
        mkdirSync(join(project, step.tempFolder), {
          recursive: true,
        });
        writeFileSync(join(project, step.tempFolder, `crash-${at}`), step.text ?? '');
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

// Why: a case's steps run one after another, each on the project the step before it left.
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

// Why: a crash case runs the rest of its steps once for every step k the write would take, each on a fresh copy.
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

/** Runs an acceptance case as README.md says, and gives what it found beside what its fixture expects. */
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

/** Lists every case of every fixture project, with its project's books and setup files. */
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

/** Names a case as `<fixture>/<id>`. */
const nameCase = (each: CaseSpec): string =>
  `${each.fixture}/${readText(readField(each.spec, 'id'))}`;

/** Lays a case's start tree, as its first step finds it. */
const layCase = (each: CaseSpec): string => layStart(startOf(each));

export { gitEnv, layCase, listCases, nameCase, removeFolders, runAcceptanceCase };
