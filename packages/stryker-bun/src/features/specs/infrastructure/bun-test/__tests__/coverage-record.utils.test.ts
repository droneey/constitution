import { describe, expect, it } from 'bun:test';

import { recordCoverage } from '../coverage-record.utils.ts';
import type { StrykerNamespace } from '../stryker-namespace.types.ts';

const SPEC_PATH = 'src/__tests__/order.test.ts';

type Hook = () => void;

const startRecording = (namespace: StrykerNamespace) => {
  const afterAllHooks: Hook[] = [];
  const afterEachHooks: Hook[] = [];
  const beforeEachHooks: Hook[] = [];
  const writtenTexts: string[] = [];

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
    namespace,
    readSpecPath: () => SPEC_PATH,
    writeCoverage: (text) => {
      writtenTexts.push(text);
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
    writtenTexts,
  };
};

describe('recordCoverage', () => {
  it('should name the running case’s spec as the current test while the case runs', () => {
    // Arrange
    const namespace: StrykerNamespace = {};
    const recording = startRecording(namespace);

    // Act
    recording.startCase();

    // Assert
    expect(namespace.currentTestId).toBe(SPEC_PATH);
  });

  it('should name no current test once the case ends', () => {
    // Arrange
    const namespace: StrykerNamespace = {};
    const recording = startRecording(namespace);

    recording.startCase();

    // Act
    recording.endCase();

    // Assert
    expect(namespace.currentTestId).toBeUndefined();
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
  ])('should write the coverage once the run ends when $condition', ({ coverage, namespace }) => {
    // Arrange
    const recording = startRecording(namespace);

    // Act
    recording.endRun();

    // Assert
    expect(recording.writtenTexts.map((text): unknown => JSON.parse(text))).toStrictEqual([
      coverage,
    ]);
  });
});
