import { describe, expect, it } from 'bun:test';

import { ExitCode } from '#/features/presets';

import { createProgramCommand, endOnOutputFailure } from '../program.cli';

describe('createProgramCommand', () => {
  it('should name the program constitution when it is built', () => {
    // Act
    const program = createProgramCommand({
      write: () => {},
      writeError: () => {},
    });

    // Assert
    expect(program.name()).toBe('constitution');
  });
});

describe('endOnOutputFailure', () => {
  it.each<{
    readonly code: ExitCode;
    readonly condition: string;
    readonly error: unknown;
    readonly isTold: boolean;
  }>([
    {
      code: ExitCode.ClosedPipe,
      condition: 'when its reader closed the pipe',
      error: Object.assign(new Error('broken pipe'), {
        code: 'EPIPE',
      }),
      isTold: false,
    },
    {
      code: ExitCode.Defect,
      condition: 'when the standard output fails otherwise',
      error: Object.assign(new Error('no space'), {
        code: 'ENOSPC',
      }),
      isTold: true,
    },
    {
      code: ExitCode.Defect,
      condition: 'when what failed is no error',
      error: 'EPIPE',
      isTold: true,
    },
  ])('should end the run by the exit map $condition', ({ error, code, isTold }) => {
    // Arrange
    const errors: string[] = [];

    // Act
    const ended = endOnOutputFailure(error, (text) => {
      errors.push(text);
    });

    // Assert
    expect([
      ended,
      errors.join('') !== '',
    ]).toStrictEqual([
      code,
      isTold,
    ]);
  });
});
