import { mkdirSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { catchFailure } from '#/__tests__/failure.fixtures.ts';

import { runSpecFinderSuite } from '../../../application/contracts/__tests__/spec-finder.suite.ts';
import { DefectError, SpecSettingsError, SpecSettingsFailure } from '../../../application/errors';
import { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import { createBunTestSpecFinderAdapter } from '../bun-test-spec-finder.adapter.ts';
import type { Files } from './bun-test-unit.fixtures.ts';
import { layUnit, removeLaidUnits, UNIT } from './bun-test-unit.fixtures.ts';

afterAll(removeLaidUnits);

const CONFIG_LIMIT_BYTES = 1_048_576;

const NESTING_LIMIT_LEVELS = 16;

// Why: a comment fills the configuration to the size, with nothing `bun test` reads.
const createConfigTextOfSize = (sizeBytes: number): string =>
  `${'[test]\n#'.padEnd(sizeBytes - 1, 'x')}\n`;

const createFinderIn = (files: Files) =>
  createBunTestSpecFinderAdapter({
    unitFolderPath: layUnit(files),
  });

runSpecFinderSuite({
  createFinder: () => createFinderIn(UNIT),
  implementationName: 'bun test',
});

describe('createBunTestSpecFinderAdapter', () => {
  it('should find the specs under the root the configuration names', () => {
    // Arrange
    const finder = createFinderIn({
      ...UNIT,
      'bunfig.mutation.toml': '[test]\nroot = "tests"\n',
    });

    // Act
    const specPaths = finder.findSpecPaths();

    // Assert
    expect(specPaths).toStrictEqual([
      UnitRelativePath.create('tests/e2e/order.e2e.test.ts'),
    ]);
  });

  it('should read a configuration as large as its limit', () => {
    // Arrange
    const finder = createFinderIn({
      ...UNIT,
      'bunfig.mutation.toml': createConfigTextOfSize(CONFIG_LIMIT_BYTES),
    });

    // Act
    const specPaths = finder.findSpecPaths();

    // Assert
    expect(specPaths).toContain(UnitRelativePath.create('tests/e2e/order.e2e.test.ts'));
  });

  it('should refuse a root whose link leads outside the unit as malformed', async () => {
    // Arrange
    const unitFolderPath = layUnit({
      ...UNIT,
      'bunfig.mutation.toml': '[test]\nroot = "specs"\n',
    });

    symlinkSync(tmpdir(), join(unitFolderPath, 'specs'));

    // Act
    const failure = await catchFailure({
      call: () =>
        createBunTestSpecFinderAdapter({
          unitFolderPath,
        }).findSpecPaths(),
      kind: SpecSettingsError,
    });

    // Assert
    expect(failure?.details).toStrictEqual({
      code: SpecSettingsFailure.Malformed,
      fileName: 'bunfig.mutation.toml',
      problemPaths: [
        'test.root',
      ],
    });
  });

  it('should fail with a defect of its own when the configuration is no file', async () => {
    // Arrange
    const { 'bunfig.mutation.toml': _configText, ...filesWithoutConfig } = UNIT;
    const unitFolderPath = layUnit(filesWithoutConfig);

    mkdirSync(join(unitFolderPath, 'bunfig.mutation.toml'));

    // Act
    const failure = await catchFailure({
      call: () =>
        createBunTestSpecFinderAdapter({
          unitFolderPath,
        }).findSpecPaths(),
      kind: DefectError,
    });

    // Assert
    expect(failure?.cause).toBeInstanceOf(Error);
  });

  it('should fail with its own code when the unit holds no configuration of its mutation specs', async () => {
    // Arrange
    const { 'bunfig.mutation.toml': _configText, ...filesWithoutConfig } = UNIT;
    const finder = createFinderIn(filesWithoutConfig);

    // Act
    const failure = await catchFailure({
      call: () => finder.findSpecPaths(),
      kind: SpecSettingsError,
    });

    // Assert
    expect(failure?.details).toStrictEqual({
      code: SpecSettingsFailure.Missing,
      fileName: 'bunfig.mutation.toml',
    });
  });

  it.each([
    {
      cause: expect.any(SyntaxError),
      condition: 'is no TOML',
      configText: '[test\n',
      details: {
        code: SpecSettingsFailure.Unparsable,
        fileName: 'bunfig.mutation.toml',
      },
    },
    {
      cause: undefined,
      condition: 'holds a test that is no table',
      configText: 'test = 1\n',
      details: {
        code: SpecSettingsFailure.Malformed,
        fileName: 'bunfig.mutation.toml',
        problemPaths: [
          'test',
        ],
      },
    },
    {
      cause: undefined,
      condition: 'leaves out specs by a pattern that is no text and names a root that is no text',
      configText: '[test]\npathIgnorePatterns = [1]\nroot = 2\n',
      details: {
        code: SpecSettingsFailure.Malformed,
        fileName: 'bunfig.mutation.toml',
        problemPaths: [
          'test.pathIgnorePatterns.0',
          'test.root',
        ],
      },
    },
    {
      cause: undefined,
      condition: 'names a root outside the unit',
      configText: '[test]\nroot = ".."\n',
      details: {
        code: SpecSettingsFailure.Malformed,
        fileName: 'bunfig.mutation.toml',
        problemPaths: [
          'test.root',
        ],
      },
    },
    {
      cause: undefined,
      condition: 'names a root that is no folder',
      configText: '[test]\nroot = "bunfig.mutation.toml"\n',
      details: {
        code: SpecSettingsFailure.Malformed,
        fileName: 'bunfig.mutation.toml',
        problemPaths: [
          'test.root',
        ],
      },
    },
    {
      cause: undefined,
      condition: 'names a root the unit does not hold',
      configText: '[test]\nroot = "specs"\n',
      details: {
        code: SpecSettingsFailure.Malformed,
        fileName: 'bunfig.mutation.toml',
        problemPaths: [
          'test.root',
        ],
      },
    },
    {
      cause: undefined,
      condition: 'is larger than its limit',
      configText: createConfigTextOfSize(CONFIG_LIMIT_BYTES + 1),
      details: {
        code: SpecSettingsFailure.TooLarge,
        fileName: 'bunfig.mutation.toml',
        limitBytes: CONFIG_LIMIT_BYTES,
      },
    },
    {
      cause: undefined,
      condition: 'nests as deep as its limit',
      configText: `[test]\nroot = ${'['.repeat(NESTING_LIMIT_LEVELS)}${']'.repeat(NESTING_LIMIT_LEVELS)}\n`,
      details: {
        code: SpecSettingsFailure.Malformed,
        fileName: 'bunfig.mutation.toml',
        problemPaths: [
          'test.root',
        ],
      },
    },
    {
      cause: undefined,
      condition: 'nests deeper than its limit',
      configText: `[test]\nroot = ${'['.repeat(NESTING_LIMIT_LEVELS + 1)}${']'.repeat(NESTING_LIMIT_LEVELS + 1)}\n`,
      details: {
        code: SpecSettingsFailure.TooDeep,
        fileName: 'bunfig.mutation.toml',
        limitLevels: NESTING_LIMIT_LEVELS,
      },
    },
  ])(
    'should fail with its own code and what it found when the configuration of its mutation specs $condition',
    async ({ cause, configText, details }) => {
      // Arrange
      const finder = createFinderIn({
        ...UNIT,
        'bunfig.mutation.toml': configText,
      });

      // Act
      const failure = await catchFailure({
        call: () => finder.findSpecPaths(),
        kind: SpecSettingsError,
      });

      // Assert
      expect({
        cause: failure?.cause,
        details: failure?.details,
      }).toStrictEqual({
        cause,
        details,
      });
    },
  );
});

const configTexts = fc
  .array(
    fc.oneof(
      fc.constantFrom(
        '[test]',
        'test = 1',
        'root = "tests"',
        'root = "."',
        'root = ".."',
        'root = 2',
        'root = "specs"',
        'root = "bunfig.mutation.toml"',
        'pathIgnorePatterns = ["tests/**"]',
        'pathIgnorePatterns = [1]',
        'pathIgnorePatterns = "tests/**"',
      ),
      fc.string({
        maxLength: 8,
        unit: fc.constantFrom(...'[]="#.1 abt'),
      }),
    ),
    {
      maxLength: 4,
    },
  )
  .map((lines) => `${lines.join('\n')}\n`);

const checkFindsSpecsOrRefusesSettings = (configText: string): boolean => {
  const finder = createFinderIn({
    ...UNIT,
    'bunfig.mutation.toml': configText,
  });

  try {
    return finder.findSpecPaths().every(UnitRelativePath.checkIs);
  } catch (error) {
    return error instanceof SpecSettingsError;
  }
};

describe('createBunTestSpecFinderAdapter, for any configuration text', () => {
  it('should find the specs, or refuse the configuration with its own failure', () => {
    // Act
    const asserting = () => fc.assert(fc.property(configTexts, checkFindsSpecsOrRefusesSettings));

    // Assert
    expect(asserting).not.toThrow();
  });
});
