import { PassThrough } from 'node:stream';

import { afterAll, describe, expect, it } from 'bun:test';

import { gitEnvironment, layFolder, removeLaidFolders } from '#/__tests__/temp-folder.fixtures';
import {
  genBook,
  genExtraBook,
  readProject,
} from '#/features/presets/application/use-cases/__tests__/presets.fixtures';

import type { ProgramProcess } from '../wiring';
import { runProgram } from '../wiring';

afterAll(removeLaidFolders);

const NO_DEFECT_LOG_VARIABLE = 'CONSTITUTION_NO_DEFECT_LOG';

const createStream = () =>
  Object.assign(new PassThrough(), {
    // biome-ignore lint/style/useNamingConvention: the stream's own name
    isTTY: false,
  });

const startProgram = (argv: readonly string[]) => {
  const exitCodes: number[] = [];
  const host = {
    argv,
    cwd: '/',
    env: {
      ...gitEnvironment,
      [NO_DEFECT_LOG_VARIABLE]: '1',
    },
    exit: (code) => {
      exitCodes.push(code);
    },
    home: '/',
    platform: 'linux',
    stderr: createStream(),
    stdin: createStream(),
    stdout: createStream(),
  } satisfies ProgramProcess;

  return {
    exitCodes,
    host,
    run: runProgram(host),
  };
};

const runCommand = (argv: readonly string[]): Promise<number> => startProgram(argv).run;

describe('the wired program', () => {
  it.each<{
    readonly book: Readonly<Record<string, string>>;
    readonly condition: string;
    readonly fixture: string;
  }>([
    {
      book: genBook,
      condition: 'when its files are JSON, JSONC, TOML and lines',
      fixture: 'one',
    },
    {
      book: {
        ...genBook,
        ...genExtraBook,
      },
      condition: 'when a root file is YAML',
      fixture: 'extra',
    },
  ])(
    'should leave nothing for a check to find when it has written a committed project $condition',
    async ({ book, fixture }) => {
      // Arrange
      const project = layFolder({
        committed: {
          ...readProject(fixture),
          ...book,
        },
        files: {},
        isRepository: true,
      });

      // Act
      const codes = [
        await runCommand([
          'presets',
          'write',
          '--project',
          project,
        ]),
        await runCommand([
          'presets',
          'check',
          '--project',
          project,
        ]),
      ];

      // Assert
      expect(codes).toStrictEqual([
        0,
        0,
      ]);
    },
  );

  it('should print its help on the standard output', async () => {
    // Arrange
    const program = startProgram([
      '--help',
    ]);

    // Act
    const code = await program.run;

    // Assert
    expect({
      code,
      firstLine: String(program.host.stdout.read()).split('\n')[0],
    }).toStrictEqual({
      code: 0,
      firstLine: 'Usage: constitution [options] [command]',
    });
  });

  it('should tell a usage error on the standard error', async () => {
    // Arrange
    const program = startProgram([
      'no-such-command',
    ]);

    // Act
    const code = await program.run;

    // Assert
    expect({
      code,
      told: String(program.host.stderr.read()),
    }).toStrictEqual({
      code: 2,
      told: "error: unknown command 'no-such-command'\n",
    });
  });

  it('should end with the closed-pipe code, telling nothing, once the reader of its output has gone', async () => {
    // Arrange
    const program = startProgram([
      '--help',
    ]);
    await program.run;

    // Act
    program.host.stdout.emit(
      'error',
      Object.assign(new Error('write EPIPE'), {
        code: 'EPIPE',
      }),
    );

    // Assert
    expect({
      exitCodes: program.exitCodes,
      told: program.host.stderr.readableLength,
    }).toStrictEqual({
      exitCodes: [
        141,
      ],
      told: 0,
    });
  });

  it('should tell a defect on the standard error once its output fails otherwise', async () => {
    // Arrange
    const program = startProgram([
      '--help',
    ]);
    await program.run;

    // Act
    program.host.stdout.emit('error', new Error('write EIO'));

    // Assert
    expect({
      exitCodes: program.exitCodes,
      told: String(program.host.stderr.read()),
    }).toStrictEqual({
      exitCodes: [
        70,
      ],
      told: '✗ constitution: a defect stopped the run; report it with the command line that ran it\n',
    });
  });
});
