import { PassThrough } from 'node:stream';

import { describe, expect, it } from 'bun:test';

import { endWithWorker } from '../worker-watch.utils.ts';

const watchWorker = () => {
  const stdin = new PassThrough();
  const exitCodes: number[] = [];

  endWithWorker({
    exit: (code) => {
      exitCodes.push(code);
    },
    stdin,
  });

  return {
    exitCodes,
    stdin,
  };
};

describe('endWithWorker', () => {
  it('should end the run as failed when its worker closes the run’s standard input', async () => {
    // Arrange
    const watched = watchWorker();
    const ended = new Promise((resolve) => {
      watched.stdin.on('end', resolve);
    });

    // Act
    watched.stdin.end();
    await ended;

    // Assert
    expect(watched.exitCodes).toStrictEqual([
      1,
    ]);
  });

  it('should let the run go on while its worker holds the run’s standard input', () => {
    // Act
    const watched = watchWorker();

    // Assert
    expect(watched.exitCodes).toStrictEqual([]);
  });
});
