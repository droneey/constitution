import { describe, expect, it } from 'bun:test';

import { ColourLevel, OutputMode, ThemeMode } from '../../constants';
import type { OutputInput } from '../../types';
import { chooseOutput } from '../output.utils';

const createEnv = (...assignments: readonly string[]): Readonly<Record<string, string>> =>
  Object.fromEntries(assignments.map((assignment) => assignment.split('=')));

const createInput = (overrides: Partial<OutputInput> = {}): OutputInput => ({
  env: createEnv('TERM=xterm'),
  flags: {},
  isTerminal: true,
  ...overrides,
});

describe('chooseOutput', () => {
  it.each([
    {
      condition: 'the output is a terminal',
      input: createInput(),
      colourLevel: ColourLevel.Basic,
    },
    {
      condition: 'TERM is unset',
      input: createInput({
        env: createEnv(),
      }),
      colourLevel: ColourLevel.Basic,
    },
    {
      condition: 'the terminal has 256 colours',
      input: createInput({
        env: createEnv('TERM=xterm-256color'),
      }),
      colourLevel: ColourLevel.Ansi256,
    },
    {
      condition: 'COLORTERM is truecolor',
      input: createInput({
        env: createEnv('TERM=xterm', 'COLORTERM=truecolor'),
      }),
      colourLevel: ColourLevel.TrueColour,
    },
    {
      condition: 'COLORTERM is 24bit',
      input: createInput({
        env: createEnv('TERM=xterm', 'COLORTERM=24bit'),
      }),
      colourLevel: ColourLevel.TrueColour,
    },
    {
      condition: 'CI is empty',
      input: createInput({
        env: createEnv('TERM=xterm', 'CI='),
      }),
      colourLevel: ColourLevel.Basic,
    },
    {
      condition: 'NO_COLOR is empty',
      input: createInput({
        env: createEnv('TERM=xterm', 'NO_COLOR='),
      }),
      colourLevel: ColourLevel.Basic,
    },
    {
      condition: '--color meets NO_COLOR',
      input: createInput({
        env: createEnv('TERM=xterm', 'NO_COLOR=1'),
        flags: {
          colour: true,
        },
      }),
      colourLevel: ColourLevel.Basic,
    },
    {
      condition: '--color meets FORCE_COLOR=0',
      input: createInput({
        env: createEnv('TERM=xterm', 'FORCE_COLOR=0'),
        flags: {
          colour: true,
        },
      }),
      colourLevel: ColourLevel.Basic,
    },
  ])(
    'should choose pretty output that moves, at colour level $colourLevel, when $condition',
    ({ colourLevel, input }) => {
      // Act
      const { themeMode: _themeMode, ...output } = chooseOutput(input);

      // Assert
      expect(output).toStrictEqual({
        colourLevel,
        isMotionReduced: false,
        mode: OutputMode.Pretty,
      });
    },
  );

  it.each([
    {
      condition: 'NO_COLOR is set',
      input: createInput({
        env: createEnv('TERM=xterm', 'NO_COLOR=1'),
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: 'FORCE_COLOR is 0',
      input: createInput({
        env: createEnv('TERM=xterm', 'FORCE_COLOR=0'),
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: '--no-color meets FORCE_COLOR=3',
      input: createInput({
        env: createEnv('TERM=xterm', 'FORCE_COLOR=3'),
        flags: {
          colour: false,
        },
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: '--no-motion is given',
      input: createInput({
        flags: {
          motion: false,
        },
      }),
      colourLevel: ColourLevel.Basic,
    },
  ])(
    'should choose pretty output that holds still, at colour level $colourLevel, when $condition',
    ({ colourLevel, input }) => {
      // Act
      const { themeMode: _themeMode, ...output } = chooseOutput(input);

      // Assert
      expect(output).toStrictEqual({
        colourLevel,
        isMotionReduced: true,
        mode: OutputMode.Pretty,
      });
    },
  );

  it.each([
    {
      condition: 'the output is a pipe',
      input: createInput({
        isTerminal: false,
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: 'the terminal is dumb',
      input: createInput({
        env: createEnv('TERM=dumb'),
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: 'CI is set',
      input: createInput({
        env: createEnv('TERM=xterm', 'CI=true'),
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: '--plain is given',
      input: createInput({
        flags: {
          plain: true,
        },
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: 'NO_COLOR meets FORCE_COLOR=3 in a pipe',
      input: createInput({
        env: createEnv('NO_COLOR=1', 'FORCE_COLOR=3'),
        isTerminal: false,
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: '--color meets FORCE_COLOR=3 in a pipe',
      input: createInput({
        env: createEnv('TERM=xterm', 'FORCE_COLOR=3'),
        flags: {
          colour: true,
        },
        isTerminal: false,
      }),
      colourLevel: ColourLevel.TrueColour,
    },
    {
      condition: 'FORCE_COLOR is empty in a pipe',
      input: createInput({
        env: createEnv('FORCE_COLOR='),
        isTerminal: false,
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: 'FORCE_COLOR is false in a pipe',
      input: createInput({
        env: createEnv('FORCE_COLOR=false'),
        isTerminal: false,
      }),
      colourLevel: ColourLevel.None,
    },
    {
      condition: 'FORCE_COLOR is 1 in a pipe',
      input: createInput({
        env: createEnv('FORCE_COLOR=1'),
        isTerminal: false,
      }),
      colourLevel: ColourLevel.Basic,
    },
    {
      condition: 'FORCE_COLOR is 2 in a pipe',
      input: createInput({
        env: createEnv('FORCE_COLOR=2'),
        isTerminal: false,
      }),
      colourLevel: ColourLevel.Ansi256,
    },
    {
      condition: 'FORCE_COLOR is an unknown word, a member every object has, in a pipe',
      input: createInput({
        env: createEnv('FORCE_COLOR=constructor'),
        isTerminal: false,
      }),
      colourLevel: ColourLevel.Basic,
    },
  ])(
    'should choose plain output that holds still, at colour level $colourLevel, when $condition',
    ({ colourLevel, input }) => {
      // Act
      const { themeMode: _themeMode, ...output } = chooseOutput(input);

      // Assert
      expect(output).toStrictEqual({
        colourLevel,
        isMotionReduced: true,
        mode: OutputMode.Plain,
      });
    },
  );

  it.each([
    {
      background: '15;0',
      themeMode: ThemeMode.Dark,
    },
    {
      background: '0;15',
      themeMode: ThemeMode.Light,
    },
    {
      background: '0;default;7',
      themeMode: ThemeMode.Light,
    },
    {
      background: '0;8',
      themeMode: ThemeMode.Dark,
    },
  ])(
    'should choose the $themeMode mode when COLORFGBG is $background',
    ({ background, themeMode }) => {
      // Arrange
      const input = createInput({
        env: createEnv(`COLORFGBG=${background}`),
      });

      // Act
      const output = chooseOutput(input);

      // Assert
      expect(output.themeMode).toBe(themeMode);
    },
  );
});
