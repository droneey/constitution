import { describe, expect, it } from 'bun:test';

import { markedTheme, plainTheme } from '#/__tests__/themes.fixtures';
import { ExitCode } from '#/features/presets';

import type { DefectLog } from '../program.cli';
import { createProgramCommand, endOnOutputFailure } from '../program.cli';

describe('createProgramCommand', () => {
  it('should name the program constitution when it is built', () => {
    // Act
    const program = createProgramCommand({
      errorTheme: plainTheme,
      write: () => {},
      writeError: () => {},
    });

    // Assert
    expect(program.name()).toBe('constitution');
  });

  it('should print a usage error in the error tone on one line when an option is unknown', async () => {
    // Arrange
    const errors: string[] = [];
    const program = createProgramCommand({
      errorTheme: markedTheme,
      write: () => {},
      writeError: (text) => {
        errors.push(text);
      },
    });

    // Act
    const parsed = program.parseAsync(
      [
        '--nope',
      ],
      {
        from: 'user',
      },
    );

    // Assert
    expect(
      await parsed.then(
        () => [],
        () => errors,
      ),
    ).toStrictEqual([
      "<error>error: unknown option '--nope'</error>\n",
    ]);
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
    const ended = endOnOutputFailure(error, {
      defectLog: undefined,
      errorTheme: plainTheme,
      writeError: (text) => {
        errors.push(text);
      },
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

const LOG_PATH = '/state/app/last-defect.log';

const buildLog = (write: DefectLog['write']): DefectLog => ({
  path: LOG_PATH,
  write,
});

describe('endOnOutputFailure, telling a defect', () => {
  it.each<{
    readonly condition: string;
    readonly defectLog: DefectLog | undefined;
    readonly told: string;
  }>([
    {
      condition: 'when its log is written',
      defectLog: buildLog(() => {}),
      told: '<error>✗</error> *constitution: a defect stopped the run; report it with the command line that ran it and its log at /state/app/last-defect.log*\n',
    },
    {
      condition: 'when its log is turned off',
      defectLog: undefined,
      told: '<error>✗</error> *constitution: a defect stopped the run; report it with the command line that ran it*\n',
    },
    {
      condition: 'when its log cannot be written',
      defectLog: buildLog(() => {
        throw new Error('read-only');
      }),
      told: '<error>✗</error> *constitution: a defect stopped the run; report it with the command line that ran it; its log could not be written to /state/app/last-defect.log*\n',
    },
  ])(
    'should tell it in one line that names its log where it has one, never its trace, $condition',
    ({ defectLog, told }) => {
      // Arrange
      const errors: string[] = [];

      // Act
      const ended = endOnOutputFailure(new Error('no space'), {
        defectLog,
        errorTheme: markedTheme,
        writeError: (text) => {
          errors.push(text);
        },
      });

      // Assert
      expect([
        ended,
        errors,
      ]).toStrictEqual([
        ExitCode.Defect,
        [
          told,
        ],
      ]);
    },
  );

  it('should leave the log unwritten when its reader closed the pipe', () => {
    // Arrange
    const logged: unknown[] = [];

    // Act
    endOnOutputFailure(
      Object.assign(new Error('broken pipe'), {
        code: 'EPIPE',
      }),
      {
        defectLog: buildLog((written) => {
          logged.push(written);
        }),
        errorTheme: plainTheme,
        writeError: () => {},
      },
    );

    // Assert
    expect(logged).toStrictEqual([]);
  });
});
