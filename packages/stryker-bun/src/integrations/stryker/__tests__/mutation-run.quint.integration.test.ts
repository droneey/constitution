import { describe, expect, it } from 'bun:test';

import { replayTraces, SEED, TRACES } from './mutation-replay.fixtures.ts';

describe('the bun-specs runner against the Quint model of a mutation run', () => {
  it(`should answer as the model at every step of every drawn trace when Stryker drives its workers (seed ${SEED})`, async () => {
    // Act
    const replay = await replayTraces();

    // Assert
    expect(replay).toStrictEqual({
      mismatches: [],
      traces: TRACES,
    });
  });
});
