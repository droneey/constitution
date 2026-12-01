import { afterAll, describe, expect, it } from 'bun:test';

import { gitEnvironment, layFolder, removeLaidFolders } from '#/__tests__/temp-folder.fixtures';
import {
  genBook,
  genExtraBook,
  readProject,
} from '#/features/presets/application/use-cases/__tests__/presets.fixtures';

import { runProgram } from '../wiring';

afterAll(removeLaidFolders);

const runCommand = async (argv: readonly string[]): Promise<number> =>
  runProgram({
    argv,
    cwd: '/',
    env: gitEnvironment,
    write: () => {},
    writeError: () => {},
  });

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
});
