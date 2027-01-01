import { describe, expect, it } from 'bun:test';

import { GeneratedText } from '../generated-text.value-object';

describe('GeneratedText.settle', () => {
  it.each<{
    readonly condition: string;
    readonly next: string;
    readonly now: string | undefined;
    readonly settled: string;
  }>([
    {
      condition: 'when the checkout turned its ends of line into CRLF',
      next: 'a\nb\n',
      now: 'a\r\nb\r\n',
      settled: 'a\r\nb\r\n',
    },
    {
      condition: 'when the file differs in more than its ends of line',
      next: 'a\nb\n',
      now: 'a\r\nc\r\n',
      settled: 'a\nb\n',
    },
    {
      condition: 'when the file is absent',
      next: 'a\n',
      now: undefined,
      settled: 'a\n',
    },
  ])("should settle a generated file's next text $condition", ({ next, now, settled }) => {
    // Act
    const text = GeneratedText.settle({
      next,
      now,
    });

    // Assert
    expect(text).toBe(settled);
  });
});
