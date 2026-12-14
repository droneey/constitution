import { describe, expect, it } from 'bun:test';

import { limitHits } from '../hit-limit.utils.ts';
import type { StrykerScope } from '../stryker-namespace.types.ts';

type StrykerNamespace = NonNullable<StrykerScope['__stryker__']>;

interface CountedHits {
  readonly exitCodes: readonly number[];
  readonly hitCount: number | undefined;
}

const countHits = ({
  hitLimit,
  hits,
}: {
  readonly hitLimit: string;
  readonly hits: number;
}): CountedHits => {
  const globalScope: StrykerScope = {};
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
      const counted = countHits({
        hitLimit,
        hits,
      });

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
    limitHits({
      env: {
        // biome-ignore lint/style/useNamingConvention: the variable's own name
        STRYKER_BUN_HIT_LIMIT: '1',
      },
      exit: () => undefined,
      globalScope,
    });

    // Assert
    expect(globalScope.__stryker__).toBe(namespace);
  });

  it.each([
    {
      condition: 'the run hands no hit limit',
      hitLimit: undefined,
    },
    {
      condition: 'the hit limit is empty',
      hitLimit: '',
    },
    {
      condition: 'the hit limit is no number',
      hitLimit: 'many',
    },
    {
      condition: 'the hit limit trails a word',
      hitLimit: '12 hits',
    },
    {
      condition: 'the hit limit follows a word',
      hitLimit: 'hits 12',
    },
    {
      condition: 'the hit limit is a fraction',
      hitLimit: '1.5',
    },
  ])('should refuse to start when $condition', ({ hitLimit }) => {
    // Act
    const start = (): void => {
      limitHits({
        env: {
          // biome-ignore lint/style/useNamingConvention: the variable's own name
          STRYKER_BUN_HIT_LIMIT: hitLimit,
        },
        exit: () => undefined,
        globalScope: {},
      });
    };

    // Assert
    expect(start).toThrow(RangeError);
  });
});
