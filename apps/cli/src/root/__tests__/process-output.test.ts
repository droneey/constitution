import { describe, expect, it } from 'bun:test';

import brand from '@droneey/constitution-brand' with { type: 'json' };
import { AccentScale, chooseOutput, createTheme, Tone } from '@droneey/design-cli';

import { createProcessDefectLog, createProcessThemes } from '../process-output';

const NO_DEFECT_LOG_VARIABLE = 'CONSTITUTION_NO_DEFECT_LOG';

const FORCE_COLOR = 'FORCE_COLOR';

const NO_COLOR = 'NO_COLOR';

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
