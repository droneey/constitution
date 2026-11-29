import { describe, expect, it } from 'bun:test';

import { ProgramError } from '../program.error';

describe('ProgramError', () => {
  it('should word its message as its code, a colon and the JSON of its details when it is made', () => {
    // Arrange
    const input = {
      code: 'id-not-kebab-case',
      details: {
        text: 'Bad',
      },
    };

    // Act
    const error = new ProgramError(input);

    // Assert
    expect(error.message).toBe('id-not-kebab-case: {"text":"Bad"}');
  });
});
