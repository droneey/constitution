// Why: sets aside spec-found-from-its-units-path: the property case splits 200,000 random trees,
// too slow for the unit and mutation runs,
// so this second spec of split.value-object.ts lives in tests/proofs, which test:proofs runs.

import { describe, expect, it } from 'bun:test';

import { countSplits } from '../../src/features/knowledge-base/domain/place/value-objects/__tests__/split.fixtures';

describe('a split of a place into an include list and an exclude list', () => {
  it('should mark no path the place does not, and exactly the place wherever the rule by glob holds', () => {
    // Act
    const found = countSplits();

    // Assert
    expect(found).toStrictEqual({
      broken: 0,
      guardedWithExclude: 33_705,
    });
  });
});
