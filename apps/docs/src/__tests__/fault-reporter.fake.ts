import type { FaultReporterPort } from '#/kernel/contracts';

interface FaultReporterFake extends FaultReporterPort {
  readonly reported: unknown[];
}

export const createFaultReporterFake = (): FaultReporterFake => {
  const reported: unknown[] = [];

  return {
    report: (fault): void => {
      reported.push(fault);
    },
    reported,
  };
};
