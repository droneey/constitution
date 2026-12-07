import { afterAll, describe, expect, it } from 'bun:test';

import brand from '@droneey/constitution-brand' with { type: 'json' };
import { AccentScale, chooseOutput, createTheme, Tone } from '@droneey/design-cli';

import { gitEnvironment, layFolder, removeLaidFolders } from '#/__tests__/temp-folder.fixtures';
import { plainThemes } from '#/__tests__/themes.fixtures';
import {
  genBook,
  genExtraBook,
  readProject,
} from '#/features/presets/application/use-cases/__tests__/presets.fixtures';

import { createProcessDefectLog, createProcessThemes, runProgram } from '../wiring';

afterAll(removeLaidFolders);

const NO_DEFECT_LOG_VARIABLE = 'CONSTITUTION_NO_DEFECT_LOG';

const FORCE_COLOR = 'FORCE_COLOR';

const NO_COLOR = 'NO_COLOR';

const runCommand = async (argv: readonly string[]): Promise<number> =>
  runProgram({
    argv,
    cwd: '/',
    defectLog: undefined,
    env: gitEnvironment,
    themes: plainThemes,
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

describe('createProcessDefectLog', () => {
  it.each<{
    readonly condition: string;
    readonly env: Readonly<Record<string, string>>;
    readonly path: string | undefined;
  }>([
    {
      condition: 'when CONSTITUTION_NO_DEFECT_LOG is unset',
      env: {},
      path: '/home/a/.local/state/droneey-constitution/last-defect.log',
    },
    {
      condition: 'when CONSTITUTION_NO_DEFECT_LOG is set',
      env: {
        [NO_DEFECT_LOG_VARIABLE]: '1',
      },
      path: undefined,
    },
  ])(
    'should keep the defect log in a state folder named for the program $condition',
    ({ env, path }) => {
      // Act
      const log = createProcessDefectLog({
        env,
        home: '/home/a',
        platform: 'linux',
      });

      // Assert
      expect(log?.path).toBe(path);
    },
  );
});

describe('createProcessThemes', () => {
  it("should paint the accent in the colours of the repository's brand when colour is forced", () => {
    // Arrange
    const env = {
      [FORCE_COLOR]: '3',
    };
    const output = chooseOutput({
      env,
      flags: {},
      isTerminal: true,
    });

    // Act
    const themes = createProcessThemes({
      env,
      isErrorTerminal: true,
      isOutputTerminal: true,
    });

    // Assert
    expect([
      themes.output.paint(Tone.Accent, 'a'),
      themes.error.paint(Tone.Accent, 'a'),
    ]).toStrictEqual([
      createTheme({
        accent: AccentScale.create(brand),
        output,
      }).paint(Tone.Accent, 'a'),
      createTheme({
        accent: AccentScale.create(brand),
        output,
      }).paint(Tone.Accent, 'a'),
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly env: Readonly<Record<string, string>>;
    readonly isErrorTerminal: boolean;
    readonly isOutputTerminal: boolean;
    readonly painted: readonly boolean[];
  }>([
    {
      condition: 'when only the standard output is a terminal',
      env: {},
      isErrorTerminal: false,
      isOutputTerminal: true,
      painted: [
        true,
        false,
      ],
    },
    {
      condition: 'when only the standard error is a terminal',
      env: {},
      isErrorTerminal: true,
      isOutputTerminal: false,
      painted: [
        false,
        true,
      ],
    },
    {
      condition: 'when NO_COLOR is set on a terminal',
      env: {
        [NO_COLOR]: '1',
      },
      isErrorTerminal: true,
      isOutputTerminal: true,
      painted: [
        false,
        false,
      ],
    },
  ])('should paint each stream by its own output $condition', ({ env, painted, ...streams }) => {
    // Act
    const themes = createProcessThemes({
      env,
      ...streams,
    });

    // Assert
    expect([
      themes.output.paint(Tone.Error, 'a') !== 'a',
      themes.error.paint(Tone.Error, 'a') !== 'a',
    ]).toStrictEqual([
      ...painted,
    ]);
  });
});
