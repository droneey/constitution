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

  it('should make the promise again when the one before it rejected', async () => {
    // Arrange
    const unreachable = new Error('unreachable');
    const makes = [
      (): Promise<string> => Promise.reject(unreachable),
      (): Promise<string> => Promise.resolve('Ports'),
    ];
    const read = memoizeUntilSucceeded(() => makes.shift()?.());

    // Act
    const firstRead = read();

    // Assert
    await expect(firstRead).rejects.toBe(unreachable);

    // Act
    const title = await read();

    // Assert
    expect(title).toBe('Ports');
  });

  it('should give the same promise on every call while it has not rejected', () => {
    // Arrange
    const read = memoizeUntilSucceeded(() => Promise.resolve('Ports'));
    const first = read();

    // Act
    const second = read();

    // Assert
    expect(second).toBe(first);
  });
});
