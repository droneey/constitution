import { describe, expect, it } from 'bun:test';

import { FileFormat } from '@droneey/constitution-model';

import { finding } from '#/__tests__/finding.fixtures';

import { Refusal, RefusalCode } from '../../../../../domain/generation/value-objects';
import { buildSettings } from '../../../../../domain/generation/value-objects/__tests__/units.fixtures';
import { HeldKind } from '../../../../../domain/root-files/value-objects';
import { readAt } from '../../../../../domain/shared/value-objects/__tests__/leaf-path.fixtures';
import { buildPath } from '../../../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { readTree } from '../../../../../domain/shared/value-objects/__tests__/tree.fixtures';
import type { StepRunner } from '../../../../contracts';
import { RunStatus } from '../../../../contracts';
import type { MemoryProject } from '../../../../contracts/__tests__/memory-project.fixtures';
import { createStepRunnerFake } from '../../../../contracts/__tests__/step-runner.fake';
import type { HarnessStart } from '../../../__tests__/presets.fixtures';
import {
  answerFiles,
  buildOneProject,
  createPresetsHarness,
  GEN,
  genBook,
  readGenAt,
  readProject,
  summarize,
  summarizeLeft,
  summarizeReports,
} from '../../../__tests__/presets.fixtures';
import { Outcome, OutcomeStatus } from '../../../shared/generate';
import type { PresetsWrite } from '../write-presets.use-case';

const oneProject = buildOneProject();

const oldFile = `${GEN}/jtool/old.json`;

const buildStoppedRunner = (): StepRunner => ({
  run: () => ({
    status: RunStatus.Stopped,
    refusal: Refusal.create(RefusalCode.ChangedDuringWrite, [
      'pyproject.toml',
    ]),
    done: [],
  }),
});

describe('writePresets', () => {
  it('should write what the books set, then find no difference and write nothing, when the project is written twice', () => {
    // Arrange
    const harness = createPresetsHarness(oneProject);

    // Act
    const outcomes = [
      harness.write(),
      harness.check(),
      harness.write(),
    ].map(summarize);

    // Assert
    expect(outcomes).toStrictEqual([
      [
        `${GEN}/jtool/jtool.json`,
        `${GEN}/jtool/plugin.js`,
        `${GEN}/jtool/resolve.json`,
        '.jtoolrc',
        '.ttoolignore',
        'jtool.json',
        'pyproject.toml',
      ],
      [],
      [],
    ]);
  });

  it("should report the project's value it overwrote and the declarations' notes when it writes", () => {
    // Arrange
    const harness = createPresetsHarness({
      ...oneProject,
      overrides: {
        checkDeclaration: () => ({
          commands: undefined,
          findings: [],
          notes: [
            finding,
          ],
        }),
      },
    });

    // Act
    const written = harness.write();

    // Assert
    expect(summarizeReports(written)).toStrictEqual([
      [
        'pyproject.toml',
      ],
      [
        'a-rule',
      ],
      [
        oldFile,
      ],
    ]);
  });

  it("should stop with the runner's refusal when a file changed during the write", () => {
    // Arrange
    const harness = createPresetsHarness({
      ...oneProject,
      buildRunner: buildStoppedRunner,
    });

    // Act
    const written = harness.write();

    // Assert
    expect(summarize(written)).toBe('changed-during-write pyproject.toml');
  });
});

const HOOKED_ROOT =
  'books:\n  - gen:code\nchapters:\n  - jtool\nexclude: []\nhooks:\n  presets-written: sh ./fail\noverrides: []\n';

const hookedUnit = HOOKED_ROOT.replace('gen:code', './node_modules/gen:code').replace(
  'sh ./fail',
  'sh ./pass',
);

const unhookedUnit = HOOKED_ROOT.replace('hooks:\n  presets-written: sh ./fail\n', '');

// Why: the root's hook fails and apps/a's passes,
// apps/a naming gen by the path it lies at in its own folder.
const hookedProject = (): HarnessStart => ({
  committed: {},
  files: {
    ...genBook,
    ...readGenAt('apps/a/node_modules/gen'),
    'apps/a/constitution.yaml': hookedUnit,
    'apps/b/constitution.yaml': unhookedUnit,
    ...readGenAt('apps/b/.droneey/constitution/vendor/books/gen'),
    'constitution.yaml': HOOKED_ROOT,
  },
  ignored: [
    ...Object.keys(genBook),
    ...Object.keys(readGenAt('apps/a/node_modules/gen')),
    ...Object.keys(readGenAt('apps/b/.droneey/constitution/vendor/books/gen')),
  ],
});

const listFailedHooks = (written: Outcome<PresetsWrite>): readonly unknown[] =>
  written.status === OutcomeStatus.Done ? written.value.failedHooks : [];

describe('writePresets, running the hooks', () => {
  it("should run each unit's command in its folder once every file is written, in the order of the folders, and report the one that failed", () => {
    // Arrange
    const harness = createPresetsHarness(hookedProject());

    // Act
    const written = harness.write({
      isForced: true,
    });

    // Assert
    expect([
      harness.hookCalls,
      listFailedHooks(written),
      harness.memory.files.has(`apps/a/${GEN}/jtool/jtool.json`),
    ]).toStrictEqual([
      [
        {
          command: 'sh ./fail',
          folder: '',
        },
        {
          command: 'sh ./pass',
          folder: 'apps/a',
        },
      ],
      [
        {
          code: 3,
          command: 'sh ./fail',
          output: 'failed\n',
          unit: buildPath(''),
        },
      ],
      true,
    ]);
  });

  it("should run every unit's command when the write changed nothing", () => {
    // Arrange
    const harness = createPresetsHarness(hookedProject());

    harness.write({
      isForced: true,
    });
    harness.hookCalls.length = 0;

    // Act
    const written = harness.write({
      isForced: true,
    });

    // Assert
    expect([
      summarize(written),
      harness.hookCalls.map(({ folder }) => folder),
    ]).toStrictEqual([
      [],
      [
        '',
        'apps/a',
      ],
    ]);
  });

  it.each<{
    readonly buildRunner: (memory: MemoryProject) => StepRunner;
    readonly condition: string;
    readonly isForced: boolean;
    readonly start: HarnessStart;
  }>([
    {
      buildRunner: createStepRunnerFake,
      condition: 'when it holds a change back',
      isForced: false,
      start: {
        ...buildOneProject({
          'constitution.yaml': `${readProject('one')['constitution.yaml']}hooks:\n  presets-written: sh ./pass\n`,
        }),
        committed: {},
      },
    },
    {
      buildRunner: createStepRunnerFake,
      condition: 'when a declared book lies nowhere',
      isForced: true,
      start: {
        ...hookedProject(),
        files: {
          'constitution.yaml': HOOKED_ROOT,
        },
      },
    },
    {
      buildRunner: buildStoppedRunner,
      condition: 'when a file changed during the write',
      isForced: true,
      start: hookedProject(),
    },
  ])('should run no command $condition', ({ buildRunner, isForced, start }) => {
    // Arrange
    const harness = createPresetsHarness({
      ...start,
      buildRunner,
    });

    // Act
    harness.write({
      isForced,
    });

    // Assert
    expect(harness.hookCalls).toStrictEqual([]);
  });

  it('should run no command when it checks', () => {
    // Arrange
    const harness = createPresetsHarness(hookedProject());

    // Act
    harness.check();

    // Assert
    expect(harness.hookCalls).toStrictEqual([]);
  });
});

describe('writePresets, leaving', () => {
  it("should leave a declined leaf the project edited as the project's, reporting it left", () => {
    // Arrange
    const harness = createPresetsHarness({
      ...buildOneProject({
        'z.json': '{"z": 2}\n',
      }),
      overrides: answerFiles(
        [],
        [
          buildSettings('z.json', readTree('{z: 1}')),
        ],
      ),
    });

    // Act
    const written = harness.write();

    // Assert
    expect(summarizeLeft(written)).toStrictEqual([
      'z.json',
    ]);
  });
});

const checkOutWithCrlf = (harness: ReturnType<typeof createPresetsHarness>): void => {
  for (const [path, text] of harness.memory.files) {
    if (path.startsWith(`${GEN}/`)) {
      harness.memory.files.set(path, text.replaceAll('\n', '\r\n'));
    }
  }
};

const writeThenCheck = (start: HarnessStart, read: string): readonly unknown[] => {
  const harness = createPresetsHarness(start);
  const written = summarize(harness.write());

  return [
    written,
    summarize(harness.check()),
    harness.memory.files.get(read),
  ];
};

describe('writePresets, on the cases a review reproduced', () => {
  it.each<{
    readonly condition: string;
    readonly done: readonly unknown[];
    readonly read: string;
    readonly start: HarnessStart;
  }>([
    {
      condition: 'when a link lies in a synced folder, removing it (protocol #2, code #8)',
      done: [
        [
          `${GEN}/jtool/jtool.json`,
          `${GEN}/jtool/plugin.js`,
          `${GEN}/jtool/resolve.json`,
          '.jtoolrc',
          '.ttoolignore',
          'jtool.json',
          'pyproject.toml',
        ],
        [],
        undefined,
      ],
      read: `${GEN}/jtool/dangling`,
      start: {
        ...buildOneProject({
          [`${GEN}/jtool/dangling`]: '',
        }),
        links: [
          `${GEN}/jtool/dangling`,
        ],
      },
    },
    {
      condition:
        'when only declined rules name an INI file, removing its declined key and keeping the rest (editors #7)',
      done: [
        [
          '.ttoolrc',
        ],
        [],
        '[core]\nother = 1\n',
      ],
      read: '.ttoolrc',
      start: {
        ...buildOneProject({
          '.ttoolrc': '[core]\nstrict = yes\nother = 1\n',
        }),
        overrides: answerFiles(
          [],
          [
            buildSettings('.ttoolrc', readTree('{core: {strict: "yes"}}'), FileFormat.Ini),
          ],
        ),
      },
    },
  ])('should converge $condition', ({ done, read, start }) => {
    // Act
    const outcomes = writeThenCheck(start, read);

    // Assert
    expect(outcomes).toStrictEqual(done);
  });

  it('should take a generated file a checkout turned into CRLF as written (protocol #7)', () => {
    // Arrange
    const harness = createPresetsHarness(oneProject);

    harness.write();

    checkOutWithCrlf(harness);

    // Act
    const outcomes = [
      summarize(harness.check()),
      summarize(harness.write()),
    ];

    // Assert
    expect(outcomes).toStrictEqual([
      [],
      [],
    ]);
  });
});

const uncommitted = {
  ...oneProject,
  committed: {},
};

const overwrittenOfOne = [
  {
    leaf: readAt('tool', 'ttool', 'max-args'),
    after: 2,
    before: 5,
    path: buildPath('pyproject.toml'),
  },
];

const heldOfOne = [
  {
    kind: HeldKind.Overwrite,
    leaves: overwrittenOfOne,
    path: buildPath('pyproject.toml'),
  },
  {
    kind: HeldKind.Remove,
    now: oneProject.files[oldFile],
    path: buildPath(oldFile),
  },
];

type Written = ReturnType<ReturnType<typeof createPresetsHarness>['write']>;

const listHeld = (outcome: Written): PresetsWrite['held'] =>
  outcome.status === OutcomeStatus.Done ? outcome.value.held : [];

const listOverwritten = (outcome: Written): PresetsWrite['overwritten'] =>
  outcome.status === OutcomeStatus.Done ? outcome.value.overwritten : [];

describe('writePresets, holding back what git cannot restore', () => {
  it('should write nothing and answer each change it holds, with what it would destroy, when the files it would change are uncommitted', () => {
    // Arrange
    const harness = createPresetsHarness(uncommitted);
    const before = new Map(harness.memory.files);

    // Act
    const written = harness.write();

    // Assert
    expect<readonly unknown[]>([
      written,
      harness.memory.files,
    ]).toStrictEqual([
      Outcome.createDone({
        failedHooks: [],
        held: heldOfOne,
        left: [],
        notes: [],
        overwritten: [],
        removed: [],
        written: [],
      }),
      before,
    ]);
  });

  it('should write every change, reporting the value it overwrote, when it is forced', () => {
    // Arrange
    const harness = createPresetsHarness(uncommitted);

    // Act
    const written = harness.write({
      isForced: true,
    });

    // Assert
    expect<readonly unknown[]>([
      listHeld(written),
      listOverwritten(written),
      summarizeReports(written)[2],
    ]).toStrictEqual([
      [],
      overwrittenOfOne,
      [
        oldFile,
      ],
    ]);
  });

  it('should write the changes its person confirmed as they were shown', () => {
    // Arrange
    const harness = createPresetsHarness(uncommitted);
    const first = harness.write();

    // Act
    const written = harness.write({
      confirmed: listHeld(first),
    });

    // Assert
    expect<readonly unknown[]>([
      listHeld(written),
      summarizeReports(written)[2],
    ]).toStrictEqual([
      [],
      [
        oldFile,
      ],
    ]);
  });

  it('should hold a confirmed change again when its file changed since it was shown', () => {
    // Arrange
    const harness = createPresetsHarness(uncommitted);
    const first = harness.write();

    harness.memory.files.set(oldFile, '{}\n');

    // Act
    const written = harness.write({
      confirmed: listHeld(first),
    });

    // Assert
    expect(listHeld(written)).toStrictEqual([
      {
        kind: HeldKind.Remove,
        now: '{}\n',
        path: buildPath(oldFile),
      },
    ]);
  });

  it('should remove its own leftover in .tmp/ and a committed file nobody generates without holding them', () => {
    // Arrange
    const leftover = `${GEN}/.tmp/1`;
    const harness = createPresetsHarness({
      ...buildOneProject({
        [leftover]: 'x',
      }),
      committed: oneProject.files,
    });

    // Act
    const written = harness.write();

    // Assert
    expect<readonly unknown[]>([
      listHeld(written),
      summarizeReports(written)[2],
    ]).toStrictEqual([
      [],
      [
        leftover,
        oldFile,
      ],
    ]);
  });
});
