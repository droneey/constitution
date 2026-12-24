import type { MutantRunOptions } from '@stryker-mutator/api/test-runner';

interface MutantRunOverrides extends Partial<MutantRunOptions> {
  readonly filePath?: string;
  readonly mutantId?: string;
}

const createMutantRunOptions = ({
  filePath = '/work/src/order.ts',
  mutantId = '7',
  ...overrides
}: MutantRunOverrides = {}): MutantRunOptions => ({
  activeMutant: {
    fileName: filePath,
    id: mutantId,
    location: {
      end: {
        column: 1,
        line: 1,
      },
      start: {
        column: 0,
        line: 1,
      },
    },
    mutatorName: 'BooleanLiteral',
    replacement: 'false',
  },
  disableBail: false,
  mutantActivation: 'runtime',
  reloadEnvironment: true,
  sandboxFileName: filePath,
  timeout: 1000,
  ...overrides,
});

export { createMutantRunOptions };
