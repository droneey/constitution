import { describe, expect, it } from 'bun:test';

import { recordCoverage } from '../coverage-record.utils.ts';
import type { StrykerScope } from '../stryker-namespace.types.ts';

type StrykerNamespace = NonNullable<StrykerScope['__stryker__']>;

const UNIT_FOLDER_PATH = '/work/unit';

const SPEC_PATH = 'src/__tests__/order.test.ts';

interface WrittenFile {
  readonly path: string;
  readonly text: string;
}

type Hook = () => void;

const startRecording = (globalScope: StrykerScope) => {
  const afterAllHooks: Hook[] = [];
  const afterEachHooks: Hook[] = [];
  const beforeEachHooks: Hook[] = [];
  const writtenFiles: WrittenFile[] = [];

  recordCoverage({
    afterAll: (run) => {
      afterAllHooks.push(run);
    },
    afterEach: (run) => {
      afterEachHooks.push(run);
    },
    beforeEach: (run) => {
      beforeEachHooks.push(run);
    },
    globalScope,
    readMainPath: () => `${UNIT_FOLDER_PATH}/${SPEC_PATH}`,
    unitFolderPath: UNIT_FOLDER_PATH,
    writeFile: (path, text) => {
      writtenFiles.push({
        path,
        text,
      });
    },
  });

  const runHooks = (runs: readonly Hook[]): void => {
    for (const run of runs) {
      run();
    }
  };

  return {
    endCase: () => {
      runHooks(afterEachHooks);
    },
    endRun: () => {
      runHooks(afterAllHooks);
    },
    startCase: () => {
      runHooks(beforeEachHooks);
    },
    writtenFiles,
  };
};

describe('recordCoverage', () => {
  it('should name the running case’s spec, from the unit’s folder, while the case runs', () => {
    // Arrange
    const globalScope: StrykerScope = {};
    const recording = startRecording(globalScope);

    // Act
    recording.startCase();

    // Assert
    expect(globalScope.__stryker__?.currentTestId).toBe(SPEC_PATH);
  });

  it('should name no current test once the case ends', () => {
    // Arrange
    const namespace: StrykerNamespace = {};
    const recording = startRecording({
      __stryker__: namespace,
    });

    recording.startCase();

    // Act
    recording.endCase();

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
      recording.endRun();

      // Assert
      expect(
        recording.writtenFiles.map(
          ({ path, text }): Readonly<Record<string, unknown>> => ({
            coverage: JSON.parse(text),
            path,
          }),
        ),
      ).toStrictEqual([
        {
          coverage,
          path: `${UNIT_FOLDER_PATH}/.stryker-bun-coverage.json`,
        },
      ]);
    },
  );
});
