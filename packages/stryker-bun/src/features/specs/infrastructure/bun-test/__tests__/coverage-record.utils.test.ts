import { describe, expect, it } from 'bun:test';

import { recordCoverage } from '../coverage-record.utils.ts';
import type { StrykerScope } from '../stryker-namespace.types.ts';

type StrykerNamespace = NonNullable<StrykerScope['__stryker__']>;

const UNIT_FOLDER_PATH = '/work/unit';

const SPEC_PATH = 'src/__tests__/order.test.ts';

interface Hooks {
  afterAll?: () => void;
  afterEach?: () => void;
  beforeEach?: () => void;
}

const startRecording = (globalScope: StrykerScope) => {
  const hooks: Hooks = {};
  const writtenFiles: unknown[] = [];

  recordCoverage({
    afterAll: (run) => {
      hooks.afterAll = run;
    },
    afterEach: (run) => {
      hooks.afterEach = run;
    },
    beforeEach: (run) => {
      hooks.beforeEach = run;
    },
    globalScope,
    readMainPath: () => `${UNIT_FOLDER_PATH}/${SPEC_PATH}`,
    unitFolderPath: UNIT_FOLDER_PATH,
    writeFile: (path, text) => {
      writtenFiles.push({
        coverage: JSON.parse(text),
        path,
      });
    },
  });

  return {
    hooks,
    writtenFiles,
  };
};

describe('recordCoverage', () => {
  it('should name the running case’s spec, from the unit’s folder, while the case runs', () => {
    // Arrange
    const globalScope: StrykerScope = {};
    const recording = startRecording(globalScope);

    // Act
    recording.hooks.beforeEach?.();

    // Assert
    expect(globalScope.__stryker__?.currentTestId).toBe(SPEC_PATH);
  });

  it('should name no current test once the case ends', () => {
    // Arrange
    const namespace: StrykerNamespace = {};
    const recording = startRecording({
      __stryker__: namespace,
    });

    recording.hooks.beforeEach?.();

    // Act
    recording.hooks.afterEach?.();

    // Assert
    expect(namespace).toStrictEqual({
      currentTestId: undefined,
    });
  });

  it.each([
    {
      condition: 'the instrumented code counted hits',
      namespace: {
        mutantCoverage: {
          perTest: {
            [SPEC_PATH]: {
              '2': 1,
            },
          },
          static: {
            '1': 1,
          },
        },
      },
      coverage: {
        perTest: {
          [SPEC_PATH]: {
            '2': 1,
          },
        },
        static: {
          '1': 1,
        },
      },
    },
    {
      condition: 'no instrumented code ran',
      namespace: {},
      coverage: {
        perTest: {},
        static: {},
      },
    },
  ])(
    'should write the coverage in the unit’s folder once the run ends when $condition',
    ({ coverage, namespace }) => {
      // Arrange
      const recording = startRecording({
        __stryker__: namespace,
      });

      // Act
      recording.hooks.afterAll?.();

      // Assert
      expect(recording.writtenFiles).toStrictEqual([
        {
          coverage,
          path: `${UNIT_FOLDER_PATH}/.stryker-bun-coverage.json`,
        },
      ]);
    },
  );
});
