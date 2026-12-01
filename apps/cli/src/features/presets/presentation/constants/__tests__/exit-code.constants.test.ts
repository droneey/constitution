import { describe, expect, it } from 'bun:test';

import { ExitCode } from '../exit-code.constants';

describe('ExitCode', () => {
  it.each<{
    readonly code: ExitCode;
    readonly condition: string;
    readonly number: number;
  }>([
    {
      code: ExitCode.Success,
      condition: 'when the run did what it was asked',
      number: 0,
    },
    {
      code: ExitCode.Failure,
      condition: 'when the project is refused',
      number: 1,
    },
    {
      code: ExitCode.Usage,
      condition: 'when the command line or the folder is wrong',
      number: 2,
    },
    {
      code: ExitCode.Differs,
      condition: 'when a check finds a difference',
      number: 3,
    },
    {
      code: ExitCode.Defect,
      condition: 'when a defect stopped the run',
      number: 70,
    },
    {
      code: ExitCode.ClosedPipe,
      condition: 'when its reader closed the pipe',
      number: 141,
    },
  ])('should keep the code scripts branch on $condition', ({ code, number }) => {
    // Act
    const kept = Number(code);

    // Assert
    expect(kept).toBe(number);
  });
});
