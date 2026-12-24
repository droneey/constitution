import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test';

import { faultReporter } from '../fault-reporter.adapter';

afterEach(() => {
  mock.restore();
});

describe('faultReporter', () => {
  it('should hand the fault to the host’s error reporting', () => {
    // Arrange
    const fault = new RangeError('a defect');
    // Why: Bun fails the running spec on an error that reaches the host's own reporting.
    const reportError = spyOn(globalThis, 'reportError').mockImplementation(() => undefined);

    // Act
    faultReporter.report(fault);

    // Assert
    expect(reportError.mock.calls).toStrictEqual([
      [
        fault,
      ],
    ]);
  });
});
