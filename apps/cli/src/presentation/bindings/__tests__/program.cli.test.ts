import { describe, expect, it } from 'bun:test';

import { markedTheme, plainTheme } from '#/__tests__/themes.fixtures';
import { ExitCode } from '#/features/presets';

import type { DefectLog } from '../program.cli';
import { createProgramCommand, endOnOutputFailure } from '../program.cli';

describe('createProgramCommand', () => {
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

const closedPipe = Object.assign(new Error('broken pipe'), {
  code: 'EPIPE',
});

const buildLog = (write: DefectLog['write']): DefectLog => ({
  path: '/state/app/last-defect.log',
  write,
});

describe('endOnOutputFailure', () => {
  it.each<{
    readonly code: ExitCode;
    readonly condition: string;
    readonly defectLog?: DefectLog;
    readonly error: unknown;
    readonly told: string;
  }>([
    {
      code: ExitCode.ClosedPipe,
      condition: 'telling nothing when its reader closed the pipe',
      error: closedPipe,
      told: '',
    },
    {
      code: ExitCode.Defect,
      condition: 'naming its log when it is written',
      defectLog: buildLog(() => {}),
      error: new Error('no space'),
      told: '<error>✗</error> *constitution: a defect stopped the run; report it with the command line that ran it and its log at /state/app/last-defect.log*\n',
    },
    {
      code: ExitCode.Defect,
      condition: 'naming no log when it is turned off',
      error: Object.assign(new Error('no space'), {
        code: 'ENOSPC',
      }),
      told: '<error>✗</error> *constitution: a defect stopped the run; report it with the command line that ran it*\n',
    },
    {
      code: ExitCode.Defect,
      condition: 'naming the log that could not be written when its write fails',
      defectLog: buildLog(() => {
        throw new Error('read-only');
      }),
      error: new Error('no space'),
      told: '<error>✗</error> *constitution: a defect stopped the run; report it with the command line that ran it; its log could not be written to /state/app/last-defect.log*\n',
    },
    {
      code: ExitCode.Defect,
      condition: 'as a defect when what failed is no error',
      error: 'EPIPE',
      told: '<error>✗</error> *constitution: a defect stopped the run; report it with the command line that ran it*\n',
    },
  ])(
    'should end the run by the exit map in one line, never its trace, $condition',
    ({ code, defectLog, error, told }) => {
      // Arrange
      const errors: string[] = [];

      // Act
      const ended = endOnOutputFailure(error, {
        defectLog,
        errorTheme: markedTheme,
        writeError: (text) => {
          errors.push(text);
        },
      });

      // Assert
      expect([
        ended,
        errors.join(''),
      ]).toStrictEqual([
        code,
        told,
      ]);
    },
  );

  it('should leave the log unwritten when its reader closed the pipe', () => {
    // Arrange
    const logged: unknown[] = [];

    // Act
    endOnOutputFailure(closedPipe, {
      defectLog: buildLog((written) => {
        logged.push(written);
      }),
      errorTheme: plainTheme,
      writeError: () => {},
    });

    // Assert
    expect(logged).toStrictEqual([]);
  });
});
