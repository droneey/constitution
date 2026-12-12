import { describe, expect, it } from 'bun:test';

import type { Finding, UnitFile } from '@droneey/constitution-model';
import { FileFormat, FindingCode, LawFamily } from '@droneey/constitution-model';

import { Refusal, RefusalCode } from '../../../../../domain/generation/value-objects';
import { buildSettings } from '../../../../../domain/generation/value-objects/__tests__/units.fixtures';
import { HeldKind } from '../../../../../domain/root-files/value-objects';
import { buildPath } from '../../../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import type { ModelQueries, StepRunner } from '../../../../contracts';
import { RunStatus } from '../../../../contracts';
import type { HookCall } from '../../../../contracts/__tests__/hook-runner.fake';
import type { MemoryProject } from '../../../../contracts/__tests__/memory-project.fixtures';
import { createStepRunnerFake } from '../../../../contracts/__tests__/step-runner.fake';
import type { HarnessStart } from '../../../__tests__/presets.fixtures';
import {
  createPresetsHarness,
  genBook,
  readGenAt,
  readProject,
  summarize,
  summarizeLeft,
  summarizeReports,
} from '../../../__tests__/presets.fixtures';
import { Outcome, OutcomeStatus } from '../../../shared/generate';
import type { PresetsWrite } from '../write-presets.use-case';

const bookPaths = Object.keys(genBook);

const buildRootUnitWithOnlyDeclined = (declined: UnitFile): Partial<ModelQueries> => ({
  listUnitFiles: () => ({
    units: [
      {
        declined: [
          declined,
        ],
        files: [],
        findings: [],
        folder: '',
      },
    ],
  }),
});

const oneProject = {
  files: {
    ...readProject('one'),
    ...genBook,
  },
  ignored: bookPaths,
};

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
        '.droneey/constitution/presets.gen/jtool/jtool.json',
        '.droneey/constitution/presets.gen/jtool/plugin.js',
        '.droneey/constitution/presets.gen/jtool/resolve.json',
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
    const note: Finding = {
      code: FindingCode.NamesNothing,
      detail: [],
      family: LawFamily.Notes,
      subject: 'a-rule',
    };
    const harness = createPresetsHarness({
      ...oneProject,
      overrides: {
        checkDeclaration: () => ({
          commands: undefined,
          findings: [],
          notes: [
            note,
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
        '.droneey/constitution/presets.gen/jtool/old.json',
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
    expect(summarize(written)).toStrictEqual([
      'changed-during-write',
      [
        'pyproject.toml',
      ],
      [],
    ]);
  });
});

const HOOKED_ROOT =
  'books:\n  - gen:code\nchapters:\n  - jtool\nexclude: []\nhooks:\n  presets-written: sh ./fail\noverrides: []\n';

const HOOKED_UNIT =
  'books:\n  - ./node_modules/gen:code\nchapters:\n  - jtool\nexclude: []\nhooks:\n  presets-written: sh ./pass\noverrides: []\n';

// Why: the root's hook fails and apps/a's passes,
// apps/a naming gen by the path it lies at in its own folder.
const hookedProject = (): HarnessStart => ({
  committed: {},
  files: {
    ...genBook,
    ...readGenAt('apps/a/node_modules/gen'),
    'apps/a/constitution.yaml': HOOKED_UNIT,
    'apps/b/constitution.yaml': DECLARATION_WITHOUT_HOOKS,
    ...readGenAt('apps/b/.droneey/constitution/vendor/books/gen'),
    'constitution.yaml': HOOKED_ROOT,
  },
  ignored: [
    ...bookPaths,
    ...Object.keys(readGenAt('apps/a/node_modules/gen')),
    ...Object.keys(readGenAt('apps/b/.droneey/constitution/vendor/books/gen')),
  ],
});

const DECLARATION_WITHOUT_HOOKS =
  'books:\n  - gen:code\nchapters:\n  - jtool\nexclude: []\noverrides: []\n';

const listFailedHooks = (written: Outcome<PresetsWrite>): readonly unknown[] =>
  written.status === OutcomeStatus.Done ? written.value.failedHooks : [];

describe('writePresets, running the hooks', () => {
  it("should run each unit's command in its folder once every file is written, in the order of the folders, and report the one that failed", () => {
    // Arrange
    const hookCalls: HookCall[] = [];
    const harness = createPresetsHarness({
      ...hookedProject(),
      hookCalls,
    });

    // Act
    const written = harness.write({
      isForced: true,
    });

    // Assert
    expect([
      hookCalls,
      listFailedHooks(written),
      harness.memory.files.has('apps/a/.droneey/constitution/presets.gen/jtool/jtool.json'),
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

  it.each<{
    readonly calls: readonly HookCall[];
    readonly change: (files: Map<string, string>) => void;
    readonly condition: string;
    readonly failures: number;
  }>([
    {
      calls: [
        {
          command: 'sh ./fail',
          folder: '',
        },
        {
          command: 'sh ./pass',
          folder: 'apps/a',
        },
      ],
      change: (files) => files.delete('apps/a/.droneey/constitution/presets.gen/jtool/jtool.json'),
      condition: 'when the write wrote a file of only one unit',
      failures: 1,
    },
    {
      calls: [
        {
          command: 'sh ./fail',
          folder: '',
        },
        {
          command: 'sh ./pass',
          folder: 'apps/a',
        },
      ],
      change: (files) => files.set('.droneey/constitution/presets.gen/jtool/stale.json', '{}\n'),
      condition: "when the write removed a file of only the root's",
      failures: 1,
    },
    {
      calls: [
        {
          command: 'sh ./fail',
          folder: '',
        },
        {
          command: 'sh ./pass',
          folder: 'apps/a',
        },
      ],
      change: () => undefined,
      condition: 'when the write changed nothing',
      failures: 1,
    },
  ])(
    "should run every unit's command whatever the write changed, $condition",
    ({ calls, change, failures }) => {
      // Arrange
      const hookCalls: HookCall[] = [];
      const harness = createPresetsHarness({
        ...hookedProject(),
        hookCalls,
      });
      harness.write({
        isForced: true,
      });
      change(harness.memory.files);
      hookCalls.length = 0;

      // Act
      const written = harness.write({
        isForced: true,
      });

      // Assert
      expect([
        hookCalls,
        listFailedHooks(written).length,
      ]).toStrictEqual([
        [
          ...calls,
        ],
        failures,
      ]);
    },
  );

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
        ...oneProject,
        committed: {},
        files: {
          ...oneProject.files,
          'constitution.yaml': `${readProject('one')['constitution.yaml']}hooks:\n  presets-written: sh ./pass\n`,
        },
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
    const hookCalls: HookCall[] = [];
    const harness = createPresetsHarness({
      ...start,
      buildRunner,
      hookCalls,
    });

    // Act
    harness.write({
      isForced,
    });

    // Assert
    expect(hookCalls).toStrictEqual([]);
  });

  it('should run no command when it checks', () => {
    // Arrange
    const hookCalls: HookCall[] = [];
    const harness = createPresetsHarness({
      ...hookedProject(),
      hookCalls,
    });

    // Act
    harness.check();

    // Assert
    expect(hookCalls).toStrictEqual([]);
  });
});

describe('writePresets, failing', () => {
  it('should write nothing when the folder is in no repository', () => {
    // Arrange
    const harness = createPresetsHarness({
      ...oneProject,
      isRepository: false,
    });

    // Act
    const written = harness.write();

    // Assert
    expect(summarize(written)).toStrictEqual([
      'no-repository',
    ]);
  });
});

describe('writePresets, leaving', () => {
  it("should leave a declined leaf the project edited as the project's, reporting it left", () => {
    // Arrange
    const harness = createPresetsHarness({
      ...oneProject,
      files: {
        ...oneProject.files,
        'z.json': '{"z": 2}\n',
      },
      overrides: buildRootUnitWithOnlyDeclined(
        buildSettings(
          'z.json',
          new Map([
            [
              'z',
              1,
            ],
          ]),
          FileFormat.Json,
        ),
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
    if (path.startsWith('.droneey/constitution/presets.gen/')) {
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
          '.droneey/constitution/presets.gen/jtool/jtool.json',
          '.droneey/constitution/presets.gen/jtool/plugin.js',
          '.droneey/constitution/presets.gen/jtool/resolve.json',
          '.jtoolrc',
          '.ttoolignore',
          'jtool.json',
          'pyproject.toml',
        ],
        [],
        undefined,
      ],
      read: '.droneey/constitution/presets.gen/jtool/dangling',
      start: {
        ...oneProject,
        files: {
          ...oneProject.files,
          '.droneey/constitution/presets.gen/jtool/dangling': '',
        },
        links: [
          '.droneey/constitution/presets.gen/jtool/dangling',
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
        ...oneProject,
        files: {
          ...oneProject.files,
          '.ttoolrc': '[core]\nstrict = yes\nother = 1\n',
        },
        overrides: buildRootUnitWithOnlyDeclined(
          buildSettings(
            '.ttoolrc',
            new Map([
              [
                'core',
                new Map([
                  [
                    'strict',
                    'yes',
                  ],
                ]),
              ],
            ]),
            FileFormat.Ini,
          ),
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

const OLD_FILE = '.droneey/constitution/presets.gen/jtool/old.json';

const uncommitted = {
  ...oneProject,
  committed: {},
};

const overwrittenOfOne = [
  {
    leaf: [
      {
        k: 'tool',
      },
      {
        k: 'ttool',
      },
      {
        k: 'max-args',
      },
    ],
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
    now: oneProject.files[OLD_FILE],
    path: buildPath(OLD_FILE),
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
        OLD_FILE,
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
        OLD_FILE,
      ],
    ]);
  });

  it('should hold a confirmed change again when its file changed since it was shown', () => {
    // Arrange
    const harness = createPresetsHarness(uncommitted);
    const first = harness.write();

    harness.memory.files.set(OLD_FILE, '{}\n');

    // Act
    const written = harness.write({
      confirmed: listHeld(first),
    });

    // Assert
    expect(listHeld(written)).toStrictEqual([
      {
        kind: HeldKind.Remove,
        now: '{}\n',
        path: buildPath(OLD_FILE),
      },
    ]);
  });

  it('should remove its own leftover in .tmp/ and a committed file nobody generates without holding them', () => {
    // Arrange
    const leftover = '.droneey/constitution/presets.gen/.tmp/1';
    const harness = createPresetsHarness({
      ...oneProject,
      committed: oneProject.files,
      files: {
        ...oneProject.files,
        [leftover]: 'x',
      },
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
        OLD_FILE,
      ],
    ]);
  });
});
