import { describe, expect, it } from 'bun:test';

import { buildSettings } from '../../../../../domain/generation/value-objects/__tests__/units.fixtures';
import { readTree } from '../../../../../domain/shared/value-objects/__tests__/tree.fixtures';
import type { HarnessStart } from '../../../__tests__/presets.fixtures';
import {
  answerFiles,
  buildOneProject,
  createPresetsHarness,
  GEN,
  nestedBooks,
  readGenAt,
  readProject,
  summarize,
} from '../../../__tests__/presets.fixtures';

const oneProject = buildOneProject({
  [`${GEN}/.DS_Store`]: 'Bud1',
});

const { 'constitution.yaml': declaration, ...undeclared } = readProject('one');

const genAtPath = readGenAt('node_modules/gen');

describe('checkPresets', () => {
  it.each<{
    readonly condition: string;
    readonly start: HarnessStart;
  }>([
    {
      condition: 'when the project was never written',
      start: {
        ...oneProject,
        ignored: [
          ...oneProject.ignored,
          `${GEN}/.DS_Store`,
        ],
      },
    },
    {
      condition: 'when the root names its book by the path it lies at',
      start: {
        files: {
          ...undeclared,
          ...genAtPath,
          'constitution.yaml': String(declaration).replace(
            '  - gen:code',
            '  - ./node_modules/gen:code',
          ),
        },
        ignored: Object.keys(genAtPath),
      },
    },
  ])('should name every difference a write would make $condition', ({ start }) => {
    // Act
    const checked = createPresetsHarness(start).check();

    // Assert
    expect(summarize(checked)).toStrictEqual([
      `changed ${GEN}/jtool/jtool.json`,
      `missing ${GEN}/jtool/plugin.js`,
      `changed ${GEN}/jtool/resolve.json`,
      `extra ${GEN}/jtool/old.json`,
      'missing .jtoolrc',
      'order .ttoolignore',
      'missing .ttoolignore',
      'missing jtool.json',
      'overwrite pyproject.toml',
    ]);
  });

  it("should name a former unit's files and leave its root files as tails when a unit's declaration goes after a write", () => {
    // Arrange
    const harness = createPresetsHarness({
      files: {
        ...readProject('nested'),
        ...nestedBooks,
      },
      ignored: Object.keys(nestedBooks),
    });

    harness.write();
    harness.memory.files.delete('apps/a/lib/constitution.yaml');

    // Act
    const checked = harness.check();

    // Assert
    expect(summarize(checked)).toStrictEqual([
      `changed ${GEN}/jtool/jtool.json`,
      `changed apps/a/${GEN}/jtool/jtool.json`,
      `extra apps/a/lib/${GEN}/jtool/jtool.json`,
      `extra apps/a/lib/${GEN}/jtool/plugin.js`,
      'missing apps/a/.jtoolrc',
    ]);
  });

  it('should report a declined leaf at its declined value and keep a tail unreported', () => {
    // Arrange
    const harness = createPresetsHarness({
      ...buildOneProject({
        'x/a.json': '{"a": 1, "b": 2, "c": 3}\n',
      }),
      overrides: answerFiles(
        [
          buildSettings('x/a.json', readTree('{a: 1}')),
        ],
        [
          buildSettings('x/a.json', readTree('{a: 1, b: 2}')),
        ],
      ),
    });

    // Act
    const checked = harness.check();

    // Assert
    expect(summarize(checked)).toStrictEqual([
      `extra ${GEN}/jtool/jtool.json`,
      `extra ${GEN}/jtool/old.json`,
      `extra ${GEN}/jtool/resolve.json`,
      'declined x/a.json',
    ]);
  });
});
