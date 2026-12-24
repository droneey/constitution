import { describe, expect, it } from 'bun:test';

import { memoizeUntilSucceeded } from '../once-succeeded';

describe('memoizeUntilSucceeded', () => {
  it('should make the value on the first call and give it on every later one', () => {
    // Arrange
    const makes: string[] = [];
    const read = memoizeUntilSucceeded(() => {
      makes.push('made');

      return 'Ports';
    });
    const first = read();

    // Act
    const second = read();

    // Assert
    expect({
      first,
      makes,
      second,
    }).toStrictEqual({
      first: 'Ports',
      makes: [
        'made',
      ],
      second: 'Ports',
    });
  });

  it('should make the value again when the make before it threw', () => {
    // Arrange
    const unreadable = new Error('unreadable');
    const makes = [
      (): string => {
        throw unreadable;
      },
      (): string => 'Ports',
    ];
    const read = memoizeUntilSucceeded(() => makes.shift()?.());

    // Act
    const readFirst = (): unknown => read();

    // Assert
    expect(readFirst).toThrow(unreadable);

    // Act
    const title = read();

    // Assert
    expect(title).toBe('Ports');
  });
});
