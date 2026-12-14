import { describe, expect, it } from 'bun:test';

import { requireStartContext } from '../start-context';

describe('requireStartContext', () => {
  it('should give the context the server entry handed', () => {
    // Arrange
    const context = {
      servedBase: '/',
    };

    // Act
    const required = requireStartContext(context);

    // Assert
    expect(required).toBe(context);
  });

  it('should refuse when no context is handed', () => {
    // Act
    const require = (): unknown => requireStartContext(undefined);

    // Assert
    expect(require).toThrow(RangeError);
  });
});
