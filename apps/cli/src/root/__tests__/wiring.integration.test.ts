import { join } from 'node:path';
import { PassThrough } from 'node:stream';

import { describe, expect, it } from 'bun:test';

import { bringGrammar, buildOwnBook } from '#/__tests__/own-book.fixtures';
import { repositoryRoot } from '#/__tests__/repository.fixtures';
import { gitEnvironment, layFolder } from '#/__tests__/temp-folder.fixtures';
import {
  readGenAt,
  readGenExtraAt,
  readProject,
} from '#/features/presets/application/use-cases/__tests__/presets.fixtures';

import type { ProgramProcess } from '../wiring';
import { runProgram } from '../wiring';

const NO_DEFECT_LOG_VARIABLE = 'CONSTITUTION_NO_DEFECT_LOG';

const createStream = () =>
  Object.assign(new PassThrough(), {
    // biome-ignore lint/style/useNamingConvention: the stream's own name
    isTTY: false,
  });

// Why: run from its sources, the program finds the books of this repository.
const fromSources: ProgramProcess['place'] = {
  entryFolder: join(repositoryRoot, 'apps', 'cli', 'src'),
  execPath: '',
  isCompiled: false,
};

const startProgram = (argv: readonly string[], place = fromSources) => {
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
    place,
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

const runCommand = (argv: readonly string[], place?: ProgramProcess['place']): Promise<number> =>
  startProgram(argv, place).run;

describe('the wired program', () => {
  it.each<{
    readonly book: Readonly<Record<string, string>>;
    readonly condition: string;
    readonly fixture: string;
  }>([
    {
      book: readGenAt('books/gen'),
      condition: 'when its files are JSON, JSONC, TOML and lines',
      fixture: 'one',
    },
    {
      book: {
        ...readGenAt('books/gen'),
        ...readGenExtraAt('books/gen'),
      },
      condition: 'when a root file is YAML',
      fixture: 'extra',
    },
  ])(
    'should leave nothing for a check to find when it has written a committed project $condition',
    async ({ book, fixture }) => {
      // Arrange
      const release = layFolder({
        files: {
          'bin/constitution': '',
          ...book,
        },
      });
      const place = {
        entryFolder: '',
        execPath: join(release, 'bin', 'constitution'),
        isCompiled: true,
      };
      const project = layFolder({
        committed: readProject(fixture),
        files: {},
        isRepository: true,
      });

      // Act
      const codes = [
        await runCommand(
          [
            'write',
            '--project',
            project,
          ],
          place,
        ),
        await runCommand(
          [
            'check',
            '--project',
            project,
          ],
          place,
        ),
      ];

      // Assert
      expect(codes).toStrictEqual([
        0,
        0,
      ]);
    },
  );

  it.each([
    {
      code: 0,
      condition: 'when its marker finds its samples',
      sample: '<main></main>',
    },
    {
      code: 1,
      condition: 'when its marker misses one',
      sample: 'plain words',
    },
  ])(
    'should check a book of the project in the grammar it brings $condition',
    async ({ code, sample }) => {
      // Arrange
      const project = layFolder({
        files: buildOwnBook(sample),
        isRepository: true,
      });

      bringGrammar(project);

      // Act
      const checked = await runCommand([
        'check',
        '--project',
        project,
      ]);

      // Assert
      expect(checked).toBe(code);
    },
  );

  it('should start a project a check finds nothing in, and refuse to start it again', async () => {
    // Arrange
    const project = layFolder({
      files: {},
      isRepository: true,
    });

    // Act
    const codes = [
      await runCommand([
        'init',
        '--project',
        project,
      ]),
      await runCommand([
        'check',
        '--project',
        project,
      ]),
      await runCommand([
        'init',
        '--project',
        project,
      ]),
    ];

    // Assert
    expect(codes).toStrictEqual([
      0,
      0,
      1,
    ]);
  });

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
