import { describe, expect, it } from 'bun:test';

import type { SpecFinderPort } from '../spec-finder.port.ts';
import { SPEC_SCENARIO } from './spec-runner.suite.ts';

interface SpecFinderSuiteInput {
  readonly createFinder: () => SpecFinderPort;
  readonly implementationName: string;
}

const runSpecFinderSuite = (input: SpecFinderSuiteInput): void => {
  describe(`the SpecFinderPort contract, kept by ${input.implementationName}`, () => {
    it('should find every spec of the unit', () => {
      // Arrange
      const finder = input.createFinder();

      // Act
      const specPaths = finder.findSpecPaths();

      // Assert
      expect(new Set(specPaths)).toStrictEqual(
        new Set([
          SPEC_SCENARIO.failingPath,
          SPEC_SCENARIO.passingPath,
          SPEC_SCENARIO.timingOutPath,
        ]),
      );
    });
  });
};

export { runSpecFinderSuite };
