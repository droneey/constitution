import { describe, expect, it } from 'bun:test';

import { LeafWrite } from '../leaf-write.value-object';

const writeOf = (written: string, conditions: readonly string[]): LeafWrite => ({
  conditions: new Set(conditions),
  value: written,
});

describe('LeafWrite.checkClashes', () => {
  it.each<{
    readonly a: LeafWrite;
    readonly b: LeafWrite;
    readonly condition: string;
    readonly isClash: boolean;
  }>([
    {
      a: writeOf('1', [
        'core',
      ]),
      b: writeOf('2', [
        'core',
      ]),
      condition: 'when two values differ under the same conditions',
      isClash: true,
    },
    {
      a: writeOf('1', [
        'core',
      ]),
      b: writeOf('1', [
        'core',
      ]),
      condition: 'when both write one value',
      isClash: false,
    },
    {
      a: writeOf('1', [
        'core',
      ]),
      b: writeOf('2', [
        'core',
        'typescript',
      ]),
      condition: "when one's conditions strictly include the other's",
      isClash: false,
    },
  ])('should answer $isClash $condition', ({ a, b, isClash }) => {
    // Act
    const answer = LeafWrite.checkClashes(a, b);

    // Assert
    expect(answer).toBe(isClash);
  });
});

describe('LeafWrite.findHolder', () => {
  it('should find the write whose conditions strictly include those of every write that differs from it', () => {
    // Arrange
    const holder = writeOf('2', [
      'core',
      'typescript',
    ]);

    // Act
    const found = LeafWrite.findHolder([
      writeOf('1', [
        'core',
      ]),
      holder,
    ]);

    // Assert
    expect(found).toBe(holder);
  });

  it('should find none when two writes differ under conditions neither includes', () => {
    // Act
    const found = LeafWrite.findHolder([
      writeOf('1', [
        'core',
        'python',
      ]),
      writeOf('2', [
        'core',
        'typescript',
      ]),
    ]);

    // Assert
    expect(found).toBeUndefined();
  });
});
