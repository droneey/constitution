import { describe, expect, it } from 'bun:test';

import type { ProgressReporterPort } from '../progress-reporter.port';

interface ProgressReporterCase<TProgress> {
  readonly progresses: readonly [
    TProgress,
    TProgress,
  ];
  readonly readReported: () => readonly unknown[];
  readonly reported: readonly [
    unknown,
    unknown,
  ];
  readonly reporter: ProgressReporterPort<TProgress>;
}

export const describeProgressReporter = <TProgress>(
  name: string,
  createCase: () => ProgressReporterCase<TProgress>,
): void => {
  describe(`${name} as a progress reporter`, () => {
    it('should report each progress once, in the order it is handed', () => {
      // Arrange
      const {
        progresses: [first, second],
        readReported,
        reported,
        reporter,
      } = createCase();

      // Act
      reporter.report(first);
      reporter.report(second);

      // Assert
      expect(readReported()).toStrictEqual(reported);
    });
  });
};
