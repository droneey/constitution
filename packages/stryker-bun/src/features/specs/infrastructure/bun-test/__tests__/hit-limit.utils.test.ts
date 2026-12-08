import { describe, expect, it } from 'bun:test';

import { limitHits } from '../hit-limit.utils.ts';
import type { StrykerNamespace } from '../stryker-namespace.types.ts';

interface CountedHits {
  readonly exitCodes: readonly number[];
  readonly hitCount: number | undefined;
}

const countHits = (hits: number): CountedHits => {
  const namespace: StrykerNamespace = {};
  const exitCodes: number[] = [];

  limitHits({
    exit: (code) => {
      exitCodes.push(code);
    },
    hitLimit: 2,
    namespace,
  });

  for (let hit = 0; hit < hits; hit += 1) {
    namespace.hitCount = (namespace.hitCount ?? Number.NaN) + 1;
  }

  return {
    exitCodes,
    hitCount: namespace.hitCount,
  };
};

describe('limitHits', () => {
  it.each([
    {
      condition: 'the active mutant is hit up to its limit',
      exitCodes: [],
      hits: 2,
    },
    {
      condition: 'the active mutant is hit past its limit',
      exitCodes: [
        86,
      ],
      hits: 3,
    },
  ])('should count each hit and end the run only when $condition', ({ exitCodes, hits }) => {
    // Act
    const counted = countHits(hits);

    // Assert
    expect(counted).toStrictEqual({
      exitCodes,
      hitCount: hits,
    });
  });
});
