import { createSpecRunnerFake } from './spec-runner.fake.ts';
import { runSpecRunnerSuite, SPEC_SCENARIO } from './spec-runner.suite.ts';

runSpecRunnerSuite({
  createRunner: () =>
    createSpecRunnerFake({
      failingPaths: [
        SPEC_SCENARIO.failingPath,
      ],
      timingOutPaths: [
        SPEC_SCENARIO.timingOutPath,
      ],
    }),
  implementationName: 'the fake',
});
