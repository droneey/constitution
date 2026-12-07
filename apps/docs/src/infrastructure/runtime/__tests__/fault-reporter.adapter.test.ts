import { afterEach, beforeEach, describe, expect, it } from 'bun:test';

import { faultReporter } from '../fault-reporter.adapter';
import type { ReportErrorFake } from './report-error.fake';
import { createReportErrorFake } from './report-error.fake';

let reportError: ReportErrorFake;

beforeEach(() => {
  reportError = createReportErrorFake();
});

afterEach(() => {
  reportError.restore();
});

describe('faultReporter', () => {
  it('should hand the fault to the host’s error reporting', () => {
    // Arrange
    const fault = new RangeError('a defect');

    // Act
    faultReporter.report(fault);

    // Assert
    expect(reportError.reported).toStrictEqual([
      fault,
    ]);
  });
});
