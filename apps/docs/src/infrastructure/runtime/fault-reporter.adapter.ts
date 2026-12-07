import type { FaultReporterPort } from '#/kernel/contracts';

export const faultReporter: FaultReporterPort = {
  report: (fault): void => {
    reportError(fault);
  },
};
