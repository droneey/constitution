import { describe, expect, it } from 'bun:test';

import { SourceError, SourceFailure } from '../source.error';

describe('SourceError', () => {
  it('should name what failed in its message, which is all the build prints', () => {
    // Act
    const { message } = new SourceError({
      code: SourceFailure.TermUnresolved,
      details: {
        from: '/repository/docs/reference/book.md',
        url: 'vocabulary.yaml#units',
      },
    });

    // Assert
    expect(message).toBe(
      'term-unresolved {"from":"/repository/docs/reference/book.md","url":"vocabulary.yaml#units"}',
    );
  });
});
