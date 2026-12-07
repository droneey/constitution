import { createSpecFinderFake } from './spec-finder.fake.ts';
import { runSpecFinderSuite } from './spec-finder.suite.ts';
import { SPEC_SCENARIO } from './spec-runner.suite.ts';

runSpecFinderSuite({
  createFinder: () =>
    createSpecFinderFake([
      SPEC_SCENARIO.failingPath,
      SPEC_SCENARIO.passingPath,
      SPEC_SCENARIO.timingOutPath,
    ]),
  implementationName: 'the fake',
});
