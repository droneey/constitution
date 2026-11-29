import { describe, expect, it } from 'bun:test';

import type { Finding } from '@droneey/constitution-model';
import { FindingCode, InputProblemCode, LawFamily } from '@droneey/constitution-model';

import { createProgram } from '#/root';

import type { Outcome, PresetsCheck, PresetsWrite } from '../../../application/use-cases';
import { DifferenceKind } from '../../../domain/drift/value-objects';
import type { Failure } from '../../../domain/generation/value-objects';
import { FailureKind, Refusal, RefusalCode } from '../../../domain/generation/value-objects';
import { pathOf } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';

const finding: Finding = {
  code: FindingCode.LeafClash,
  detail: [],
  family: LawFamily.PresetEntries,
  subject: 'a-rule',
};

/** What a run printed and the code it ended with, and the project each use case was handed. */
interface ProgramRun {
  readonly code: number;
  readonly errors: string;
  readonly output: string;
  readonly projects: readonly string[];
}

interface Answers {
  readonly check?: () => Outcome<PresetsCheck>;
  readonly write?: () => Outcome<PresetsWrite>;
}

const failed = (failure: Failure): Outcome<never> => ({
  failure,
  isDone: false,
});

const written: Outcome<PresetsWrite> = {
  isDone: true,
  value: {
    left: [
      {
        leaf: [
          {
            k: 'b',
          },
        ],
        path: pathOf('b.json'),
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
        path: pathOf('a.json'),
      },
    ],
    removed: [
      pathOf('old.json'),
    ],
    written: [
      pathOf('a.json'),
    ],
  },
};

const checked = (differences: PresetsCheck['differences']): Outcome<PresetsCheck> => ({
  isDone: true,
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
    checkPresets: ({ project }) => {
      projects.push(project);

      return answers.check?.() ?? checked([]);
    },
    cwd: '/work',
    write: (text) => {
      output += text;
    },
    writeError: (text) => {
      errors += text;
    },
    writePresets: ({ project }) => {
      projects.push(project);

      return answers.write?.() ?? written;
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
        5,
        0,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        check: () =>
          checked([
            {
              kind: DifferenceKind.Changed,
              leaves: [
                [
                  {
                    k: 'a',
                  },
                ],
              ],
              path: pathOf('a.json'),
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
        1,
        2,
        0,
        [
          '/work/p',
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
          failed({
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
        1,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        write: () =>
          failed({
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
        1,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        write: () =>
          failed({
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
        2,
        [
          '/work',
        ],
      ],
    },
    {
      answers: {
        write: () =>
          failed({
            kind: FailureKind.Refused,
            refusal: {
              ...Refusal.of(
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
        4,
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
        11,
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
        9,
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
