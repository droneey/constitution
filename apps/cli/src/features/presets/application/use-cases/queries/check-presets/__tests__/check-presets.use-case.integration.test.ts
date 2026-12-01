import { describe, expect, it } from 'bun:test';

import type { UnitFile } from '@droneey/constitution-model';
import { FileBodyKind, FileFormat, FileKeyKind } from '@droneey/constitution-model';

import type { HarnessStart } from '../../../__tests__/presets.fixtures';
import {
  createPresetsHarness,
  genBook,
  nestedBooks,
  readGenAt,
  readProject,
  summarize,
} from '../../../__tests__/presets.fixtures';

const bookPaths = Object.keys(genBook);

const buildFileWithDeclinedB = (path: string, declinedB?: number): UnitFile => ({
  body: {
    kind: FileBodyKind.Settings,
    settings: new Map([
      [
        'a',
        1,
      ],
      ...(declinedB === undefined
        ? []
        : [
            [
              'b',
              declinedB,
            ] as const,
          ]),
    ]),
  },
  format: FileFormat.Json,
  key: {
    kind: FileKeyKind.Path,
    path,
  },
});

const runCheck = (start: HarnessStart): unknown => summarize(createPresetsHarness(start).check());

const writeThenCheck = (start: HarnessStart, removed: readonly string[]): unknown => {
  const harness = createPresetsHarness(start);

  harness.write();

  for (const path of removed) {
    harness.memory.files.delete(path);
  }

  return summarize(harness.check());
};

describe('checkPresets', () => {
  it('should name every difference a write would make when the project was never written', () => {
    // Act
    const differences = runCheck({
      files: {
        ...readProject('one'),
        ...genBook,
        '.droneey/constitution/presets.gen/.DS_Store': 'Bud1',
      },
      ignored: [
        ...bookPaths,
        '.droneey/constitution/presets.gen/.DS_Store',
      ],
    });

    // Assert
    expect(differences).toStrictEqual([
      'changed .droneey/constitution/presets.gen/jtool/jtool.json',
      'missing .droneey/constitution/presets.gen/jtool/plugin.js',
      'changed .droneey/constitution/presets.gen/jtool/resolve.json',
      'extra .droneey/constitution/presets.gen/jtool/old.json',
      'missing .jtoolrc',
      'order .ttoolignore',
      'missing .ttoolignore',
      'missing jtool.json',
      'overwrite pyproject.toml',
    ]);
  });

  it('should name the same differences when the root names its book by the path it lies at', () => {
    // Arrange
    const project = readProject('one');
    const atPath = readGenAt('node_modules/gen');

    // Act
    const differences = [
      runCheck({
        files: {
          ...project,
          ...atPath,
          'constitution.yaml': String(project['constitution.yaml']).replace(
            '  - gen:code',
            '  - ./node_modules/gen:code',
          ),
        },
        ignored: Object.keys(atPath),
      }),
      runCheck({
        files: {
          ...project,
          ...genBook,
        },
        ignored: bookPaths,
      }),
    ];

    // Assert
    expect(differences[0]).toStrictEqual(differences[1]);
  });

  it("should name a former unit's files and leave its root files as tails when a unit's declaration goes after a write", () => {
    // Act
    const differences = writeThenCheck(
      {
        files: {
          ...readProject('nested'),
          ...nestedBooks,
        },
        ignored: Object.keys(nestedBooks),
      },
      [
        'apps/a/lib/constitution.yaml',
      ],
    );

    // Assert
    expect(differences).toStrictEqual([
      'changed .droneey/constitution/presets.gen/jtool/jtool.json',
      'changed apps/a/.droneey/constitution/presets.gen/jtool/jtool.json',
      'extra apps/a/lib/.droneey/constitution/presets.gen/jtool/jtool.json',
      'extra apps/a/lib/.droneey/constitution/presets.gen/jtool/plugin.js',
      'missing apps/a/.jtoolrc',
    ]);
  });

  it('should report a declined leaf at its declined value and keep a tail unreported', () => {
    // Act
    const differences = runCheck({
      files: {
        ...readProject('one'),
        ...genBook,
        'x/a.json': '{"a": 1, "b": 2, "c": 3}\n',
      },
      ignored: bookPaths,
      overrides: {
        listUnitFiles: () => ({
          units: [
            {
              declined: [
                buildFileWithDeclinedB('x/a.json', 2),
              ],
              files: [
                buildFileWithDeclinedB('x/a.json'),
              ],
              findings: [],
              folder: '',
            },
          ],
        }),
      },
    });

    // Assert
    expect(differences).toStrictEqual([
      'extra .droneey/constitution/presets.gen/jtool/jtool.json',
      'extra .droneey/constitution/presets.gen/jtool/old.json',
      'extra .droneey/constitution/presets.gen/jtool/resolve.json',
      'declined x/a.json',
    ]);
  });
});
