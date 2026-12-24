import { describe, expect, it } from 'bun:test';

import { recognise } from '../recognise.utils.ts';

describe('recognise', () => {
  it('should throw the caught failure again when the predicate refuses it', () => {
    // Arrange
    const caught = new RangeError('out of range');

    // Act
    const recognising = () =>
      recognise({
        caught,
        isRecognised: (candidate) => candidate instanceof SyntaxError,
      });

    // Assert
    expect(recognising).toThrow(caught);
  });
});
