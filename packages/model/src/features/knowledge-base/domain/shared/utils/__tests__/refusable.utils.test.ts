import { describe, expect, it } from 'bun:test';

import { buildRefusable } from '../refusable.utils';

const checkIsRangeError = (error: unknown): boolean => error instanceof RangeError;

describe('buildRefusable', () => {
  it('should give none when the build fails as a refusal', () => {
    // Act
    const built = buildRefusable((): number => {
      throw new RangeError('refused');
    }, checkIsRangeError);

    // Assert
    expect(built).toBeUndefined();
  });

  it('should let any other failure reach the caller', () => {
    // Act
    const build = (): unknown =>
      buildRefusable((): number => {
        throw new TypeError('broken');
      }, checkIsRangeError);

    // Assert
    expect(build).toThrow(TypeError);
  });
});
