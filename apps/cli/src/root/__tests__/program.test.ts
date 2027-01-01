import { describe, expect, it } from 'bun:test';

import { finding } from '#/__tests__/finding.fixtures';
import { markedThemes } from '#/__tests__/themes.fixtures';
import type { BooksCheck, PresetsCheck } from '#/features/presets/application/use-cases';
import { Outcome } from '#/features/presets/application/use-cases';
import { buildWrite } from '#/features/presets/application/use-cases/__tests__/presets-write.fixtures';
import { FailureKind } from '#/features/presets/application/use-cases/shared/outcome';
import { DifferenceKind } from '#/features/presets/domain/drift/value-objects';
import { HeldKind } from '#/features/presets/domain/root-files/value-objects';
import { Refusal, RefusalCode } from '#/features/presets/domain/shared/value-objects';
import { readAt } from '#/features/presets/domain/shared/value-objects/__tests__/leaf-path.fixtures';
import { buildPath } from '#/features/presets/domain/shared/value-objects/__tests__/project-path.fixtures';

import type { ProgramDependencies } from '../program';
import { createProgram } from '../program';

const written = Outcome.createDone(
  buildWrite({
    left: [
      {
        leaf: readAt('b'),
        path: buildPath('b.json'),
      },
    ],
    notes: [
      finding,
    ],
    overwritten: [
      {
        leaf: readAt('a'),
        path: buildPath('a.json'),
        after: 2,
        before: 1,
      },
    ],
    removed: [
      buildPath('old.json'),
    ],
    written: [
      buildPath('a.json'),
    ],
  }),
);

const noBooks = Outcome.createDone<BooksCheck>({
  books: [],
});

const started = Outcome.createDone({
  declaration: buildPath('constitution.yaml'),
});

const buildChecked = (...differences: PresetsCheck['differences']): Outcome<PresetsCheck> =>
  Outcome.createDone({
    differences,
    notes: [],
  });

const runProgram = async (command: string, answers: Partial<ProgramDependencies> = {}) => {
  const errors: string[] = [];
  const output: string[] = [];
  const program = createProgram({
    checkBooks: async () => noBooks,
    checkPresets: () => buildChecked(),
    cwd: '/work',
    defectLog: undefined,
    initProject: () => started,
    themes: markedThemes,
    write: (text) => {
      output.push(text);
    },
    writeError: (text) => {
      errors.push(text);
    },
    writePresets: () => written,
    ...answers,
  });
  const code = await program.run(command === '' ? [] : command.split(' '));

  return {
    code,
    errors: errors.join(''),
    output: output.join(''),
  };
};

const held = Outcome.createDone(
  buildWrite({
    held: [
      {
        kind: HeldKind.Remove,
        now: 'x',
        path: buildPath('p/stray.json'),
      },
    ],
  }),
);

// Why: a write holds its change until it is forced or its person, asked at a terminal, confirms it.
const buildHolding = (answer?: string): Partial<ProgramDependencies> => ({
  ask: answer === undefined ? undefined : async () => answer,
  writePresets: ({ confirmed, isForced }) => (isForced || confirmed.length > 0 ? written : held),
});

const recordProjects = (projects: string[]): Partial<ProgramDependencies> => ({
  ask: async () => 'y',
  initProject: ({ project }) => {
    projects.push(project);

    return started;
  },
  checkPresets: ({ project }) => {
    projects.push(project);

    return buildChecked();
  },
  writePresets: ({ confirmed, project }) => {
    projects.push(project);

    return confirmed.length > 0 ? written : held;
  },
});

const countLines = (text: string): number => text.split('\n').filter((line) => line !== '').length;

describe('constitution init, write and check', () => {
  it.each<{
    readonly answers?: Partial<ProgramDependencies>;
    readonly code: number;
    readonly command: string;
    readonly condition: string;
    readonly errors: number;
    readonly output: number;
  }>([
    {
      code: 0,
      command: 'write',
      condition: 'when a write is done',
      errors: 2,
      output: 4,
    },
    {
      code: 0,
      command: 'init',
      condition: 'when a project is started and its files are written',
      errors: 3,
      output: 5,
    },
    {
      answers: {
        initProject: () =>
          Outcome.createRefused(
            Refusal.create(RefusalCode.AlreadyDeclared, [
              'constitution.yaml',
            ]),
          ),
      },
      code: 1,
      command: 'init',
      condition: 'when a project is started already',
      errors: 3,
      output: 0,
    },
    {
      answers: buildHolding(),
      code: 0,
      command: 'init --force',
      condition: 'when a project is started and its write forced',
      errors: 3,
      output: 5,
    },
    {
      code: 0,
      command: 'check',
      condition: 'when a check finds no difference',
      errors: 0,
      output: 0,
    },
    {
      answers: {
        checkPresets: () =>
          buildChecked({
            kind: DifferenceKind.Changed,
            leaves: [
              readAt('a'),
            ],
            path: buildPath('a.json'),
          }),
      },
      code: 3,
      command: 'check',
      condition: 'when a check finds a difference',
      errors: 1,
      output: 1,
    },
    {
      answers: {
        checkPresets: () =>
          buildChecked({
            imported: buildPath('presets.gen/a.json'),
            kind: DifferenceKind.Shadowed,
            leaves: [
              readAt('a'),
            ],
            path: buildPath('a.json'),
          }),
      },
      code: 3,
      command: 'check',
      condition: 'when a check finds a project leaf shadowing a generated one',
      errors: 0,
      output: 1,
    },
    {
      answers: {
        checkPresets: () =>
          Outcome.createFailed({
            kind: FailureKind.NoRepository,
          }),
      },
      code: 2,
      command: 'check',
      condition: 'when the folder a check runs in is in no repository',
      errors: 2,
      output: 0,
    },
    {
      answers: {
        writePresets: () =>
          Outcome.createRefused(
            Refusal.create(RefusalCode.RootFileUneditable, [
              'a.yaml',
            ]),
          ),
      },
      code: 1,
      command: 'write',
      condition: 'when the write is refused',
      errors: 3,
      output: 0,
    },
    {
      code: 2,
      command: 'write --nope',
      condition: 'when an option is unknown',
      errors: 1,
      output: 0,
    },
    {
      code: 2,
      command: '',
      condition: 'when no subcommand is given',
      errors: 18,
      output: 0,
    },
    {
      code: 0,
      command: '--help',
      condition: 'when help is asked for',
      errors: 0,
      output: 18,
    },
    {
      answers: buildHolding(),
      code: 1,
      command: 'write',
      condition: 'when a write holds a change back and no terminal can be asked',
      errors: 4,
      output: 0,
    },
    {
      answers: buildHolding(),
      code: 0,
      command: 'write --force',
      condition: 'when a write that would hold a change back is forced',
      errors: 2,
      output: 4,
    },
    {
      answers: buildHolding(' Yes\n'),
      code: 0,
      command: 'write',
      condition: 'when its person confirms at the terminal',
      errors: 5,
      output: 4,
    },
    {
      answers: buildHolding('y'),
      code: 0,
      command: 'write',
      condition: 'when its person confirms with a bare y',
      errors: 5,
      output: 4,
    },
    {
      answers: buildHolding('yesterday'),
      code: 1,
      command: 'write',
      condition: 'when its person answers anything but yes at the terminal',
      errors: 4,
      output: 0,
    },
  ])(
    'should end with its code and print its report $condition',
    async ({ answers, code, command, errors, output }) => {
      // Act
      const run = await runProgram(command, answers);

      // Assert
      expect([
        run.code,
        countLines(run.errors),
        countLines(run.output),
      ]).toStrictEqual([
        code,
        errors,
        output,
      ]);
    },
  );

  it.each([
    {
      command: 'write --project p',
      condition: 'when its person confirms a write',
      ran: '/work/p /work/p',
    },
    {
      command: 'init --project p',
      condition: 'when it starts and its person confirms the write',
      ran: '/work/p /work/p /work/p',
    },
    {
      command: 'check --project p',
      condition: 'when it checks',
      ran: '/work/p',
    },
  ])(
    'should run each time in the project named from the working folder $condition',
    async ({ command, ran }) => {
      // Arrange
      const projects: string[] = [];

      // Act
      await runProgram(command, recordProjects(projects));

      // Assert
      expect(projects.join(' ')).toBe(ran);
    },
  );

  it.each<{
    readonly command: string;
    readonly condition: string;
    readonly document: unknown;
  }>([
    {
      command: 'write --json',
      condition: 'when a write holds a change back',
      document: {
        ...buildWrite(),
        held: [
          {
            kind: 'remove',
            path: 'p/stray.json',
            text: 'x',
          },
        ],
      },
    },
    {
      command: 'init --json',
      condition: 'when a project is started and its write holds a change back',
      document: {
        declaration: 'constitution.yaml',
        presets: {
          ...buildWrite(),
          held: [
            {
              kind: 'remove',
              path: 'p/stray.json',
              text: 'x',
            },
          ],
        },
      },
    },
    {
      command: 'check --json',
      condition: 'when a check finds no difference',
      document: {
        books: [],
        presets: {
          differences: [],
          notes: [],
        },
      },
    },
  ])(
    'should print only its result, as one JSON document on its line, $condition',
    async ({ command, document }) => {
      // Act
      const run = await runProgram(command, buildHolding());

      // Assert
      expect([
        JSON.parse(run.output),
        countLines(run.output),
        run.output.endsWith('}\n'),
      ]).toStrictEqual([
        document,
        1,
        true,
      ]);
    },
  );

  it('should hand its log the defect and name that log on the standard error when a defect stops it', async () => {
    // Arrange
    const defect = new Error('a defect');
    const logged: unknown[] = [];

    // Act
    const run = await runProgram('write', {
      defectLog: {
        path: '/state/last-defect.log',
        write: (error) => {
          logged.push(error);
        },
      },
      writePresets: () => {
        throw defect;
      },
    });

    // Assert
    expect([
      run.code,
      logged,
      run.errors.includes('/state/last-defect.log'),
    ]).toStrictEqual([
      70,
      [
        defect,
      ],
      true,
    ]);
  });
});
