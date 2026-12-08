import { SpecRunStatus } from '../../../domain/spec-run/value-objects';
import type { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import type { CallContext } from '../../types';
import type { SpecRunnerPort, SpecsToRun } from '../spec-runner.port.ts';

interface FakeSpecs {
  readonly failingPaths?: readonly UnitRelativePath[];
  readonly timingOutPaths?: readonly UnitRelativePath[];
}

interface SpecRunCall {
  readonly context: CallContext;
  readonly specs: SpecsToRun;
}

interface SpecRunnerFake extends SpecRunnerPort {
  readonly calls: readonly SpecRunCall[];
}

const createSpecRunnerFake = (fakeSpecs: FakeSpecs = {}): SpecRunnerFake => {
  const calls: SpecRunCall[] = [];

  return {
    calls,
    runSpecs: (specs, context) => {
      calls.push({
        context,
        specs,
      });

      if (specs.specPaths.some((specPath) => fakeSpecs.timingOutPaths?.includes(specPath))) {
        return Promise.resolve({
          status: SpecRunStatus.TimedOut,
        });
      }

      const failedPaths = specs.specPaths.filter((specPath) =>
        fakeSpecs.failingPaths?.includes(specPath),
      );

      if (failedPaths.length > 0) {
        return Promise.resolve({
          failureText: failedPaths.join('\n'),
          status: SpecRunStatus.Failed,
        });
      }

      return Promise.resolve(
        specs.isCoverageRecorded
          ? {
              coverage: {
                perTest: {},
                static: {},
              },
              status: SpecRunStatus.Passed,
            }
          : {
              status: SpecRunStatus.Passed,
            },
      );
    },
  };
};

export { createSpecRunnerFake };
