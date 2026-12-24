import { describe, expect, it } from 'bun:test';

import { limitHits } from '../hit-limit.utils.ts';
import type { StrykerScope } from '../stryker-namespace.types.ts';

type StrykerNamespace = NonNullable<StrykerScope['__stryker__']>;

const startLimiting = (
  hitLimit: string | undefined,
  globalScope: StrykerScope = {},
): readonly number[] => {
  const exitCodes: number[] = [];

  limitHits({
    env: {
      // biome-ignore lint/style/useNamingConvention: the variable's own name
      STRYKER_BUN_HIT_LIMIT: hitLimit,
    },
    exit: (code) => {
      exitCodes.push(code);
    },
    globalScope,
  });

  return exitCodes;
};

const countHits = (hitLimit: string, hits: number) => {
  const globalScope: StrykerScope = {};
  const exitCodes = startLimiting(hitLimit, globalScope);

  for (let hit = 0; hit < hits; hit += 1) {
    const namespace = globalScope.__stryker__ ?? {};

    namespace.hitCount = (namespace.hitCount ?? Number.NaN) + 1;
  }

  return {
    exitCodes,
    hitCount: globalScope.__stryker__?.hitCount,
  };
};

describe('limitHits', () => {
  it.each([
    {
      condition: 'the active mutant is hit up to its limit',
      exitCodes: [],
      hitLimit: '12',
      hits: 12,
    },
    {
      condition: 'the active mutant is hit past its limit',
      exitCodes: [
        86,
      ],
      hitLimit: '12',
      hits: 13,
    },
    {
      condition: 'the active mutant has no limit',
      exitCodes: [],
      hitLimit: 'Infinity',
      hits: 13,
    },
  ])(
    'should count each hit and end the run only when $condition',
    ({ exitCodes, hitLimit, hits }) => {
      // Act
      const counted = countHits(hitLimit, hits);

      // Assert
      expect(counted).toStrictEqual({
        exitCodes,
        hitCount: hits,
      });
    },
  );

  it('should count in the namespace an earlier preload made', () => {
    // Arrange
    const namespace: StrykerNamespace = {
      currentTestId: 'src/__tests__/order.test.ts',
    };
    const globalScope: StrykerScope = {
      __stryker__: namespace,
    };

    // Act
    startLimiting('1', globalScope);

    // Assert
    expect(globalScope.__stryker__).toBe(namespace);
  });

  it.each([
    undefined,
    '',
    '12 hits',
    'hits 12',
    '1.5',
  ])('should refuse to start when the run hands the hit limit %p', (hitLimit) => {
    // Act
    const start = () => startLimiting(hitLimit);

    // Assert
    expect(start).toThrow(RangeError);
  });
});
