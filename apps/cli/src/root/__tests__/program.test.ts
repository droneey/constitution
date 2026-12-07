import { describe, expect, it } from 'bun:test';

import type { Finding } from '@droneey/constitution-model';
import { FindingCode, InputProblemCode, LawFamily } from '@droneey/constitution-model';

import { markedThemes } from '#/__tests__/themes.fixtures';
import type {
  Outcome,
  PresetsCheck,
  PresetsWrite,
  WriteInput,
} from '#/features/presets/application/use-cases';
import { OutcomeStatus } from '#/features/presets/application/use-cases';
import { DifferenceKind } from '#/features/presets/domain/drift/value-objects';
import type { Failure } from '#/features/presets/domain/generation/value-objects';
import {
  FailureKind,
  Refusal,
  RefusalCode,
} from '#/features/presets/domain/generation/value-objects';
import { HeldKind } from '#/features/presets/domain/root-files/value-objects';
import { buildPath } from '#/features/presets/domain/shared/value-objects/__tests__/project-path.fixtures';
import type { DefectLog } from '#/presentation/bindings';

import { createProgram } from '../program';

const finding: Finding = {
  code: FindingCode.LeafClash,
  detail: [],
  family: LawFamily.PresetEntries,
  subject: 'a-rule',
};

interface ProgramRun {
  readonly code: number;
  readonly errors: string;
  readonly output: string;
  readonly projects: readonly string[];
}

interface Answers {
  readonly ask?: (question: string) => Promise<string>;
  readonly check?: () => Outcome<PresetsCheck>;
  readonly defectLog?: DefectLog;
  readonly write?: (input: WriteInput) => Outcome<PresetsWrite>;
}

const buildFailed = (failure: Failure): Outcome<never> => ({
  failure,
  status: OutcomeStatus.Failed,
});

const written: Outcome<PresetsWrite> = {
  status: OutcomeStatus.Done,
  value: {
    failedHooks: [],
    held: [],
    left: [
      {
        leaf: [
          {
            k: 'b',
          },
        ],
        path: buildPath('b.json'),
      },
    ],
    notes: [
      finding,
    ],
    overwritten: [
      {
        leaf: [
          {
            k: 'a',
          },
        ],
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
  },
};

const buildChecked = (differences: PresetsCheck['differences']): Outcome<PresetsCheck> => ({
  status: OutcomeStatus.Done,
  value: {
    differences,
    notes: [],
  },
});

const runProgram = async (argv: readonly string[], answers: Answers): Promise<ProgramRun> => {
  let output = '';
  let errors = '';
  const projects: string[] = [];
  const program = createProgram({
    ...(answers.ask === undefined
      ? {}
      : {
          ask: answers.ask,
        }),
    checkPresets: ({ project }) => {
      projects.push(project);

      return answers.check?.() ?? buildChecked([]);
    },
    cwd: '/work',
    defectLog: answers.defectLog,
    themes: markedThemes,
    write: (text) => {
      output += text;
    },
    writeError: (text) => {
      errors += text;
    },
    writePresets: (input) => {
      projects.push(input.project);

      return answers.write?.(input) ?? written;
    },
  });
  const code = await program.run(argv);

  return {
    code,
    errors,
    output,
    projects,
  };
};

const summarize = (run: ProgramRun): readonly unknown[] => [
  run.code,
  run.output.split('\n').filter((line) => line !== '').length,
  run.errors.split('\n').filter((line) => line !== '').length,
  run.projects,
];

describe('constitution presets write and check', () => {
  it.each<{
    readonly answers: Answers;
    readonly argv: readonly string[];
    readonly condition: string;
    readonly summary: readonly unknown[];
  }>([
    {
      answers: {},
      argv: [
        'presets',
        'write',
      ],
      condition: 'when a write runs in the working folder',
      summary: [
        0,
        4,
        2,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        check: () =>
          buildChecked([
            {
              kind: DifferenceKind.Changed,
              leaves: [
                [
                  {
                    k: 'a',
                  },
                ],
              ],
              path: buildPath('a.json'),
            },
          ]),
      },
      argv: [
        'presets',
        'check',
        '--project',
        'p',
      ],
      condition: 'when a check finds a difference in a project named from the working folder',
      summary: [
        3,
        1,
        1,
        [
          '/work/p',
        ],
      ],
    },
    {
      answers: {
        check: () =>
          buildChecked([
            {
              imported: buildPath('presets.gen/a.json'),
              kind: DifferenceKind.Shadowed,
              leaves: [
                [
                  {
                    k: 'a',
                  },
                ],
              ],
              path: buildPath('a.json'),
            },
          ]),
      },
      argv: [
        'presets',
        'check',
      ],
      condition: 'when a check finds a project leaf shadowing a generated one',
      summary: [
        3,
        1,
        0,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {},
      argv: [
        'presets',
        'check',
        '--project',
        '/abs',
      ],
      condition: 'when a check finds no difference',
      summary: [
        0,
        0,
        0,
        [
          '/abs',
        ],
      ],
    },
    {
      answers: {
        check: () =>
          buildFailed({
            kind: FailureKind.NoRepository,
          }),
      },
      argv: [
        'presets',
        'check',
      ],
      condition: 'when the folder is in no repository',
      summary: [
        2,
        0,
        2,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        write: () =>
          buildFailed({
            kind: FailureKind.NoProject,
          }),
      },
      argv: [
        'presets',
        'write',
      ],
      condition: 'when the folder holds no project',
      summary: [
        2,
        0,
        2,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        write: () =>
          buildFailed({
            kind: FailureKind.InputRefused,
            problems: [
              {
                path: 'declarations',
                problem: InputProblemCode.RootUnitMissing,
              },
            ],
          }),
      },
      argv: [
        'presets',
        'write',
      ],
      condition: 'when the model refuses the project',
      summary: [
        2,
        0,
        3,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        write: () =>
          buildFailed({
            kind: FailureKind.Refused,
            refusal: {
              ...Refusal.create(
                RefusalCode.RootFileUneditable,
                [
                  'a.yaml',
                ],
                [
                  [
                    {
                      k: 'a',
                    },
                  ],
                ],
              ),
              findings: [
                finding,
              ],
            },
          }),
      },
      argv: [
        'presets',
        'write',
      ],
      condition: 'when the write is refused',
      summary: [
        1,
        0,
        5,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {},
      argv: [
        'presets',
        'write',
        '--nope',
      ],
      condition: 'when an option is unknown',
      summary: [
        2,
        0,
        1,
        [],
      ],
    },
    {
      answers: {},
      argv: [
        'presets',
      ],
      condition: 'when no subcommand is given',
      summary: [
        2,
        0,
        13,
        [],
      ],
    },
    {
      answers: {},
      argv: [
        '--help',
      ],
      condition: 'when help is asked for',
      summary: [
        0,
        14,
        0,
        [],
      ],
    },
    {
      answers: {
        write: () => {
          throw new Error('a defect');
        },
      },
      argv: [
        'presets',
        'write',
      ],
      condition: 'when the write fails past its expected failures',
      summary: [
        70,
        0,
        1,
        [
          '/work',
        ],
      ],
    },
  ])(
    'should end with its code and print its report $condition',
    async ({ answers, argv, summary }) => {
      // Act
      const run = await runProgram(argv, answers);

      // Assert
      expect(summarize(run)).toStrictEqual(summary);
    },
  );
});

const held: Outcome<PresetsWrite> = {
  status: OutcomeStatus.Done,
  value: {
    failedHooks: [],
    held: [
      {
        kind: HeldKind.Remove,
        now: 'x',
        path: buildPath('p/stray.json'),
      },
    ],
    left: [],
    notes: [],
    overwritten: [],
    removed: [],
    written: [],
  },
};

const holdUnlessAgreed = ({ confirmed, isForced }: WriteInput): Outcome<PresetsWrite> =>
  isForced || confirmed.length > 0 ? written : held;

describe('constitution presets write, holding back what git cannot restore', () => {
  it.each<{
    readonly answers: Answers;
    readonly argv: readonly string[];
    readonly condition: string;
    readonly summary: readonly unknown[];
  }>([
    {
      answers: {
        write: holdUnlessAgreed,
      },
      argv: [
        'presets',
        'write',
      ],
      condition: 'when no terminal can be asked',
      summary: [
        1,
        0,
        4,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        write: holdUnlessAgreed,
      },
      argv: [
        'presets',
        'write',
        '--force',
      ],
      condition: 'when it is forced',
      summary: [
        0,
        4,
        2,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        ask: async () => ' Yes\n',
        write: holdUnlessAgreed,
      },
      argv: [
        'presets',
        'write',
      ],
      condition: 'when its person confirms at the terminal',
      summary: [
        0,
        4,
        5,
        [
          '/work',
          '/work',
        ],
      ],
    },
    {
      answers: {
        ask: async () => 'y',
        write: holdUnlessAgreed,
      },
      argv: [
        'presets',
        'write',
      ],
      condition: 'when its person confirms with a bare y',
      summary: [
        0,
        4,
        5,
        [
          '/work',
          '/work',
        ],
      ],
    },
    {
      answers: {
        ask: async () => 'yesterday',
        write: holdUnlessAgreed,
      },
      argv: [
        'presets',
        'write',
      ],
      condition: 'when its person answers anything but yes at the terminal',
      summary: [
        1,
        0,
        4,
        [
          '/work',
        ],
      ],
    },
  ])(
    'should end with its code and print its report $condition',
    async ({ answers, argv, summary }) => {
      // Act
      const run = await runProgram(argv, answers);

      // Assert
      expect(summarize(run)).toStrictEqual(summary);
    },
  );
});

describe('constitution presets write and check --json', () => {
  it.each<{
    readonly argv: readonly string[];
    readonly condition: string;
    readonly output: unknown;
  }>([
    {
      argv: [
        'presets',
        'write',
        '--json',
      ],
      condition: 'when a write is done',
      output: {
        failedHooks: [],
        held: [],
        left: [
          {
            leaf: [
              {
                k: 'b',
              },
            ],
            path: 'b.json',
          },
        ],
        notes: [
          finding,
        ],
        overwritten: [
          {
            leaf: [
              {
                k: 'a',
              },
            ],
            path: 'a.json',
            after: 2,
            before: 1,
          },
        ],
        removed: [
          'old.json',
        ],
        written: [
          'a.json',
        ],
      },
    },
    {
      argv: [
        'presets',
        'check',
        '--json',
      ],
      condition: 'when a check finds no difference',
      output: {
        differences: [],
        notes: [],
      },
    },
  ])('should print only its result, as one JSON document, $condition', async ({ argv, output }) => {
    // Act
    const run = await runProgram(argv, {});

    // Assert
    expect(
      run.output.split('\n').map((line) => (line === '' ? line : JSON.parse(line))),
    ).toStrictEqual([
      output,
      '',
    ]);
  });
});

describe('constitution, stopped by a defect', () => {
  it('should hand its log the defect and name that log on the standard error', async () => {
    // Arrange
    const defect = new Error('a defect');
    const logged: unknown[] = [];

    // Act
    const run = await runProgram(
      [
        'presets',
        'write',
      ],
      {
        defectLog: {
          path: '/state/last-defect.log',
          write: (written) => {
            logged.push(written);
          },
        },
        write: () => {
          throw defect;
        },
      },
    );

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
