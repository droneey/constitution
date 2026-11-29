import { describe, expect, it } from 'bun:test';

import { requireDefined } from '../defined.utils';

describe('requireDefined', () => {
  it('should give what it is handed when it is defined', () => {
    // Act
    const count = requireDefined(0, 'no count');

    // Assert
    expect(count).toBe(0);
  });

  it('should fail as a defect when it is handed undefined', () => {
    // Act
    const require = (): number => requireDefined<number>(undefined, 'no count');

    // Assert
    expect(require).toThrow(Error);
  });
});
