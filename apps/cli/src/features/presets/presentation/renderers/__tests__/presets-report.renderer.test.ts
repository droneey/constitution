import { describe, expect, it } from 'bun:test';

import type { Finding } from '@droneey/constitution-model';
import {
  describeFinding,
  describeInputProblem,
  FindingCode,
  InputProblemCode,
  LawFamily,
} from '@droneey/constitution-model';

import { markedTheme, markedThemes } from '#/__tests__/themes.fixtures';

import { DifferenceKind } from '../../../domain/drift/value-objects';
import type { Failure } from '../../../domain/generation/value-objects';
import { FailureKind, Refusal, RefusalCode } from '../../../domain/generation/value-objects';
import type { OverwrittenLeaf } from '../../../domain/root-files/value-objects';
import { HeldKind } from '../../../domain/root-files/value-objects';
import { ProjectFolder } from '../../../domain/shared/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { ExitCode } from '../../constants';
import {
  DECLINED,
  HELD,
  HELD_HINT,
  HOOK_FAILED,
  INPUT_REFUSED,
  LEFT,
  NO_PROJECT,
  NO_REPOSITORY,
  NOTE,
  OVERWRITE,
  OVERWRITTEN,
  READ_AGAIN,
  REFUSED,
  RUN_FROM_PROJECT,
  RUN_WRITE,
} from '../presets-report.messages';
import { PresetsReport } from '../presets-report.renderer';

const finding: Finding = {
  code: FindingCode.LeafClash,
  detail: [],
  family: LawFamily.PresetEntries,
  subject: 'a-rule',
};

const project = ProjectFolder.require('/work');

const missingRoot = {
  path: 'declarations',
  problem: InputProblemCode.RootUnitMissing,
};

const overwritten: OverwrittenLeaf = {
  leaf: [
    {
      k: 'a',
    },
  ],
  after: new Map([
    [
      'x',
      1,
    ],
  ]),
  before: undefined,
  path: buildPath('a.json'),
};

const noWrite = {
  failedHooks: [],
  held: [],
  left: [],
  notes: [],
  overwritten: [],
  removed: [],
  written: [],
};

const writtenFinding = `${finding.family} ${finding.code} ${finding.subject}: ${describeFinding(finding)}`;

const writtenNote = `<info>ℹ</info> *${NOTE} ${finding.family} ${finding.code} ${finding.subject}*\n  ${describeFinding(finding)}`;

const hint = (text: string): string => `  <muted>→ ${text}</muted>`;

describe('PresetsReport.writeWrite', () => {
  it('should print a record a line for each written, removed, overwritten and left path, and a note for each finding, when a write is done', () => {
    // Act
    const report = PresetsReport.writeWrite(
      {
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
          overwritten,
        ],
        removed: [
          buildPath('old.json'),
        ],
        written: [
          buildPath('a.json'),
        ],
      },
      markedThemes,
    );

    // Assert
    expect(report).toStrictEqual({
      code: ExitCode.Success,
      document: {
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
            after: {
              x: 1,
            },
            before: undefined,
            path: 'a.json',
          },
        ],
        removed: [
          'old.json',
        ],
        written: [
          'a.json',
        ],
      },
      errors: [
        writtenNote,
      ],
      lines: [
        '<success>✓</success> written <accent>a.json</accent>',
        '<success>✓</success> removed <accent>old.json</accent>',
        `<warning>⚠</warning> ${OVERWRITTEN} <accent>a.json</accent> a<muted> — from absent to {"x":1}</muted>`,
        `<muted>•</muted> ${LEFT} <accent>b.json</accent> b`,
      ],
    });
  });

  it('should fail and print each failed hook with its unit, command, exit and output when a hook fails after a write', () => {
    // Act
    const report = PresetsReport.writeWrite(
      {
        ...noWrite,
        failedHooks: [
          {
            code: 3,
            command: 'bun run fix',
            output: 'one\n\ntwo\n',
            unit: buildPath(''),
          },
          {
            code: undefined,
            command: 'nope',
            output: '',
            unit: buildPath('apps/a'),
          },
        ],
      },
      markedThemes,
    );

    // Assert
    expect([
      report.code,
      report.errors,
    ]).toStrictEqual([
      ExitCode.Failure,
      [
        `<error>✗</error> *${HOOK_FAILED} <accent>.</accent>: bun run fix (exit 3)*\n    one\n    two`,
        `<error>✗</error> *${HOOK_FAILED} <accent>apps/a</accent>: nope (no exit code)*`,
      ],
    ]);
  });

  it('should fail, list each held change with what it would destroy and name --force, when a write holds changes back', () => {
    // Act
    const report = PresetsReport.writeWrite(
      {
        ...noWrite,
        held: [
          {
            kind: HeldKind.Overwrite,
            leaves: [
              overwritten,
            ],
            path: buildPath('a.json'),
          },
          {
            kind: HeldKind.Remove,
            now: '{\n}\n',
            path: buildPath('p/stray.json'),
          },
          {
            kind: HeldKind.Remove,
            now: undefined,
            path: buildPath('p/link'),
          },
        ],
      },
      markedThemes,
    );

    // Assert
    expect(report).toStrictEqual({
      code: ExitCode.Failure,
      document: {
        failedHooks: [],
        held: [
          {
            kind: HeldKind.Overwrite,
            leaves: [
              {
                leaf: [
                  {
                    k: 'a',
                  },
                ],
                after: {
                  x: 1,
                },
                before: undefined,
                path: 'a.json',
              },
            ],
            path: 'a.json',
          },
          {
            kind: HeldKind.Remove,
            path: 'p/stray.json',
            text: '{\n}\n',
          },
          {
            kind: HeldKind.Remove,
            path: 'p/link',
            text: undefined,
          },
        ],
        left: [],
        notes: [],
        overwritten: [],
        removed: [],
        written: [],
      },
      errors: [
        [
          `<error>✗</error> *${HELD}*`,
          `  ${OVERWRITE} <accent>a.json</accent> a from absent to {"x":1}`,
          '  remove <accent>p/stray.json</accent>',
          '    {',
          '    }',
          '  remove <accent>p/link</accent>',
          hint(HELD_HINT),
        ].join('\n'),
      ],
      lines: [],
    });
  });
});

describe('PresetsReport.listHeld', () => {
  it('should warn of each held change before its person is asked', () => {
    // Act
    const listed = PresetsReport.listHeld(markedTheme, [
      {
        kind: HeldKind.Remove,
        now: 'x\n',
        path: buildPath('p/stray.json'),
      },
    ]);

    // Assert
    expect(listed).toStrictEqual([
      `<warning>⚠</warning> *${HELD}*\n  remove <accent>p/stray.json</accent>\n    x`,
    ]);
  });
});

describe('PresetsReport.writeDeclined', () => {
  it('should fail and say only that nothing was written, besides the notes, when its person declines a held write', () => {
    // Act
    const report = PresetsReport.writeDeclined(
      {
        ...noWrite,
        held: [
          {
            kind: HeldKind.Remove,
            now: undefined,
            path: buildPath('p/link'),
          },
        ],
        notes: [
          finding,
        ],
      },
      markedThemes,
    );

    // Assert
    expect([
      report.code,
      report.errors,
    ]).toStrictEqual([
      ExitCode.Failure,
      [
        `<error>✗</error> *${DECLINED}*`,
        writtenNote,
      ],
    ]);
  });
});

describe('PresetsReport.writeCheck', () => {
  it('should print a record a line for each difference, its leaves and the path it overrides, when a check finds differences', () => {
    // Act
    const report = PresetsReport.writeCheck(
      {
        differences: [
          {
            kind: DifferenceKind.Changed,
            leaves: [
              [
                {
                  k: 'a',
                },
              ],
              [
                {
                  k: 'b',
                },
              ],
            ],
            path: buildPath('a.json'),
          },
          {
            imported: buildPath('presets.gen/a.json'),
            kind: DifferenceKind.Shadowed,
            leaves: [],
            path: buildPath('b.json'),
          },
          {
            kind: DifferenceKind.Missing,
            leaves: [],
            path: buildPath('c.json'),
          },
        ],
        notes: [
          finding,
        ],
      },
      markedThemes,
    );

    // Assert
    expect([
      report.lines,
      report.errors,
      report.document,
    ]).toStrictEqual([
      [
        '<warning>⚠</warning> differs changed <accent>a.json</accent><muted> — a b</muted>',
        '<warning>⚠</warning> differs shadowed <accent>b.json</accent><muted> — overriding <accent>presets.gen/a.json</accent></muted>',
        '<warning>⚠</warning> differs missing <accent>c.json</accent>',
      ],
      [
        `<info>ℹ</info> *${RUN_WRITE}*`,
        writtenNote,
      ],
      {
        differences: [
          {
            kind: DifferenceKind.Changed,
            leaves: [
              [
                {
                  k: 'a',
                },
              ],
              [
                {
                  k: 'b',
                },
              ],
            ],
            path: 'a.json',
          },
          {
            imported: 'presets.gen/a.json',
            kind: DifferenceKind.Shadowed,
            leaves: [],
            path: 'b.json',
          },
          {
            kind: DifferenceKind.Missing,
            leaves: [],
            path: 'c.json',
          },
        ],
        notes: [
          finding,
        ],
      },
    ]);
  });
  it('should print each leaf as a dotted path, quoting each key and key value that is not a plain word, when a check finds a difference', () => {
    // Act
    const report = PresetsReport.writeCheck(
      {
        differences: [
          {
            kind: DifferenceKind.Changed,
            leaves: [
              [
                {
                  k: 'rules',
                },
                {
                  k: 'max-params',
                },
              ],
              [
                {
                  k: '$schema',
                },
              ],
              [
                {
                  k: '_a9',
                },
                {
                  k: 'b$-_0',
                },
              ],
              [
                {
                  k: 'overrides',
                },
                {
                  k: '**/*.ts',
                },
              ],
              [
                {
                  k: '1a',
                },
                {
                  k: 'a.b',
                },
              ],
              [
                {
                  k: 'pre-commit',
                },
                {
                  k: 'jobs',
                },
                {
                  f: 'name',
                  v: 'secrets',
                },
              ],
              [
                {
                  k: 'l',
                },
                {
                  f: 'n',
                  v: 'a b',
                },
              ],
              [
                {
                  k: 'extends',
                },
                {
                  i: '.droneey/a.jsonc',
                },
              ],
            ],
            path: buildPath('a.json'),
          },
        ],
        notes: [],
      },
      markedThemes,
    );

    // Assert
    expect(report.lines).toStrictEqual([
      '<warning>⚠</warning> differs changed <accent>a.json</accent><muted> — rules.max-params $schema _a9.b$-_0 overrides["**/*.ts"] ["1a"]["a.b"] pre-commit.jobs[name=secrets] l[n="a b"] extends[=".droneey/a.jsonc"]</muted>',
    ]);
  });
});

describe('PresetsReport.writeFailure', () => {
  it.each<{
    readonly condition: string;
    readonly document: unknown;
    readonly errors: readonly string[];
    readonly failure: Failure;
  }>([
    {
      condition: 'when the folder is in no repository',
      document: {
        failure: {
          kind: FailureKind.NoRepository,
        },
      },
      errors: [
        `<error>✗</error> *${NO_REPOSITORY} <accent>/work</accent>*\n${hint(RUN_FROM_PROJECT)}`,
      ],
      failure: {
        kind: FailureKind.NoRepository,
      },
    },
    {
      condition: 'when the folder holds no project',
      document: {
        failure: {
          kind: FailureKind.NoProject,
        },
      },
      errors: [
        `<error>✗</error> *${NO_PROJECT} <accent>/work</accent>*\n${hint(RUN_FROM_PROJECT)}`,
      ],
      failure: {
        kind: FailureKind.NoProject,
      },
    },
    {
      condition: 'when the model refuses the project',
      document: {
        failure: {
          kind: FailureKind.InputRefused,
          problems: [
            missingRoot,
          ],
        },
      },
      errors: [
        `<error>✗</error> *${INPUT_REFUSED}*\n  ${describeInputProblem(missingRoot)}\n${hint(READ_AGAIN)}`,
      ],
      failure: {
        kind: FailureKind.InputRefused,
        problems: [
          missingRoot,
        ],
      },
    },
    {
      condition: 'when the write is refused',
      document: {
        failure: {
          kind: FailureKind.Refused,
          refusal: {
            code: RefusalCode.RootFileUneditable,
            findings: [
              finding,
            ],
            leaves: [
              [
                {
                  k: 'a',
                },
              ],
            ],
            paths: [
              'a.yaml',
            ],
          },
        },
      },
      errors: [
        [
          `<error>✗</error> *${REFUSED} ${RefusalCode.RootFileUneditable}*`,
          '  <accent>a.yaml</accent>',
          '  a',
          `  ${writtenFinding}`,
          hint(READ_AGAIN),
        ].join('\n'),
      ],
      failure: {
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
      },
    },
  ])(
    'should name what failed on the standard error and in its JSON $condition',
    ({ document, errors, failure }) => {
      // Act
      const report = PresetsReport.writeFailure(failure, project, markedThemes);

      // Assert
      expect([
        report.errors,
        report.document,
      ]).toStrictEqual([
        errors,
        document,
      ]);
    },
  );
});
