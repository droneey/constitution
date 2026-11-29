import { describe, expect, it } from 'bun:test';

import type { Finding, UnitFile } from '@droneey/constitution-model';
import { FileFormat, FindingCode, LawFamily } from '@droneey/constitution-model';

import { Refusal, RefusalCode } from '../../../../../domain/generation/value-objects';
import { settingsAt } from '../../../../../domain/generation/value-objects/__tests__/units.fixtures';
import type { ModelQueries } from '../../../../contracts';
import type { HarnessStart } from '../../../__tests__/presets.fixtures';
import {
  createPresetsHarness,
  genBook,
  readProject,
  summarize,
  summarizeLeft,
  summarizeReports,
} from '../../../__tests__/presets.fixtures';

const bookPaths = Object.keys(genBook);

// Why: a root unit whose books write nothing now, and would write the file with every rule on.
const declinedOnly = (declined: UnitFile): Partial<ModelQueries> => ({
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

const one = {
  files: {
    ...readProject('one'),
    ...genBook,
  },
  ignored: bookPaths,
};

describe('writePresets', () => {
  it('should write what the books set, then find no difference and write nothing, when the project is written twice', () => {
    // Arrange
    const harness = createPresetsHarness(one);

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
      ...one,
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
      ...one,
      runnerOf: () => ({
        run: () => ({
          isRun: false,
          refusal: Refusal.of(RefusalCode.ChangedDuringWrite, [
            'pyproject.toml',
          ]),
          run: [],
        }),
      }),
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

describe('writePresets, failing', () => {
  it('should write nothing when the folder is in no repository', () => {
    // Arrange
    const harness = createPresetsHarness({
      ...one,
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
      ...one,
      files: {
        ...one.files,
        'z.json': '{"z": 2}\n',
      },
      overrides: declinedOnly(
        settingsAt(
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

// Why: a checkout with git's `core.autocrlf` turns every synced file's ends of line into CRLF.
const checkOutWithCrlf = (harness: ReturnType<typeof createPresetsHarness>): void => {
  for (const [path, text] of harness.memory.files) {
    if (path.startsWith('.droneey/constitution/presets.gen/')) {
      harness.memory.files.set(path, text.replaceAll('\n', '\r\n'));
    }
  }
};

/** Writes a harness's project, then checks it, giving the write's summary, the check's and a file's text. */
const writeThenCheck = (start: HarnessStart, read: string): readonly unknown[] => {
  const harness = createPresetsHarness(start);
  const written = summarize(harness.write());

  return [
    written,
    summarize(harness.check()),
    harness.memory.files.get(read),
  ];
};

describe('writePresets, after the review of 2026-11-28', () => {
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
        ...one,
        files: {
          ...one.files,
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
        ...one,
        files: {
          ...one.files,
          '.ttoolrc': '[core]\nstrict = yes\nother = 1\n',
        },
        overrides: declinedOnly(
          settingsAt(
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
    const harness = createPresetsHarness(one);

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
