import { describe, expect, it } from 'bun:test';

import { SpecRunStatus } from '../../../domain/spec-run/value-objects';
import { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import type { SpecRunnerPort } from '../spec-runner.port.ts';

const SPEC_SCENARIO = {
  caseTitle: 'should hold',
  failingPath: UnitRelativePath.create('src/__tests__/fail.test.ts'),
  passingPath: UnitRelativePath.create('src/__tests__/pass.test.ts'),
  timingOutPath: UnitRelativePath.create('src/__tests__/time-out.test.ts'),
} as const;

const TIMEOUT_MS = 30_000;

interface SpecRunnerSuiteInput {
  readonly createRunner: () => SpecRunnerPort;
  readonly implementationName: string;
}

const runSpecRunnerSuite = (input: SpecRunnerSuiteInput): void => {
  describe(`the SpecRunnerPort contract, kept by ${input.implementationName}`, () => {
    it.each([
      {
        condition: 'its specs pass',
        status: SpecRunStatus.Passed,
        specPaths: [
          SPEC_SCENARIO.passingPath,
        ],
        timeoutMs: TIMEOUT_MS,
      },
      {
        condition: 'a spec fails',
        status: SpecRunStatus.Failed,
        specPaths: [
          SPEC_SCENARIO.passingPath,
          SPEC_SCENARIO.failingPath,
        ],
        timeoutMs: TIMEOUT_MS,
      },
      {
        condition: 'a spec outlasts the time of the run',
        status: SpecRunStatus.TimedOut,
        specPaths: [
          SPEC_SCENARIO.timingOutPath,
        ],
        timeoutMs: 500,
      },
      {
        condition: 'no spec is named',
        status: SpecRunStatus.Passed,
        specPaths: [],
        timeoutMs: 500,
      },
    ])(
      'should end the run as the specs do when $condition',
      async ({ specPaths, status, timeoutMs }) => {
        // Arrange
        const runner = input.createRunner();

        // Act
        const run = await runner.runSpecs(
          {
            specPaths,
          },
          {
            signal: new AbortController().signal,
            timeoutMs,
          },
        );

        // Assert
        expect(run.status).toBe(status);
      },
    );
  });
};

export { runSpecRunnerSuite, SPEC_SCENARIO };
