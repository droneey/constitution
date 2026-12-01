import { describe, expect, it } from 'bun:test';

import type { Finding } from '@droneey/constitution-model';
import {
  describeFinding,
  describeInputProblem,
  FindingCode,
  InputProblemCode,
  LawFamily,
} from '@droneey/constitution-model';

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

describe('PresetsReport.writeWrite', () => {
  it('should print a record a line for each written, removed, overwritten and left path, and a note for each finding, when a write is done', () => {
    // Act
    const report = PresetsReport.writeWrite({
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
    });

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
        `${NOTE} ${writtenFinding}`,
      ],
      lines: [
        'written a.json',
        'removed old.json',
        `${OVERWRITTEN} a.json [{"k":"a"}] from absent to {"x":1}`,
        `${LEFT} b.json [{"k":"b"}]`,
      ],
    });
  });

  it('should fail and print each failed hook with its unit, command, exit and output when a hook fails after a write', () => {
    // Act
    const report = PresetsReport.writeWrite({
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
    });

    // Assert
    expect([
      report.code,
      report.errors,
    ]).toStrictEqual([
      ExitCode.Failure,
      [
        `${HOOK_FAILED} .: bun run fix (exit 3)`,
        '    one',
        '    two',
        `${HOOK_FAILED} apps/a: nope (no exit code)`,
      ],
    ]);
  });

  it('should fail, list each held change with what it would destroy and name --force, when a write holds changes back', () => {
    // Act
    const report = PresetsReport.writeWrite({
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
    });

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
        HELD,
        `  ${OVERWRITE} a.json [{"k":"a"}] from absent to {"x":1}`,
        '  remove p/stray.json',
        '    {',
        '    }',
        '  remove p/link',
        HELD_HINT,
      ],
      lines: [],
    });
  });
});

describe('PresetsReport.writeDeclined', () => {
  it('should fail and say only that nothing was written, besides the notes, when its person declines a held write', () => {
    // Act
    const report = PresetsReport.writeDeclined({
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
    });

    // Assert
    expect([
      report.code,
      report.errors,
    ]).toStrictEqual([
      ExitCode.Failure,
      [
        DECLINED,
        `${NOTE} ${writtenFinding}`,
      ],
    ]);
  });
});

describe('PresetsReport.writeCheck', () => {
  it('should print a record a line for each difference, its leaves and the path it overrides, when a check finds differences', () => {
    // Act
    const report = PresetsReport.writeCheck({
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
      ],
      notes: [],
    });

    // Assert
    expect([
      report.lines,
      report.document,
    ]).toStrictEqual([
      [
        'differs changed a.json [{"k":"a"}] [{"k":"b"}]',
        'differs shadowed b.json overriding presets.gen/a.json',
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
        ],
        notes: [],
      },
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
        `${NO_REPOSITORY} /work`,
        RUN_FROM_PROJECT,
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
        `${NO_PROJECT} /work`,
        RUN_FROM_PROJECT,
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
        INPUT_REFUSED,
        `  ${describeInputProblem(missingRoot)}`,
        READ_AGAIN,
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
        `${REFUSED} ${RefusalCode.RootFileUneditable}`,
        '  a.yaml',
        '  [{"k":"a"}]',
        `  ${writtenFinding}`,
        READ_AGAIN,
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
      const report = PresetsReport.writeFailure(failure, project);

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
