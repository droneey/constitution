import { describe, expect, it } from 'bun:test';

import { ColourLevel, OutputMode, ThemeMode } from '../../constants';
import { chooseOutput } from '../output.utils';

const createEnv = (
  ...variables: readonly (readonly [
    string,
    string,
  ])[]
): Readonly<Record<string, string>> => Object.fromEntries(variables);

const TERM = [
  'TERM',
  'xterm',
] as const;

const terminalEnv = createEnv(TERM);

describe('chooseOutput', () => {
  it.each([
    {
      name: 'a terminal',
      env: terminalEnv,
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: false,
    },
    {
      name: 'a pipe',
      env: terminalEnv,
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'a dumb terminal',
      env: createEnv([
        'TERM',
        'dumb',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'CI',
      env: createEnv(TERM, [
        'CI',
        'true',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'an empty CI',
      env: createEnv(TERM, [
        'CI',
        '',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: false,
    },
    {
      name: '--plain',
      env: terminalEnv,
      flags: {
        plain: true,
      },
      isTerminal: true,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'NO_COLOR',
      env: createEnv(TERM, [
        'NO_COLOR',
        '1',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'an empty NO_COLOR',
      env: createEnv(TERM, [
        'NO_COLOR',
        '',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: false,
    },
    {
      name: '--color over NO_COLOR',
      env: createEnv(TERM, [
        'NO_COLOR',
        '1',
      ]),
      flags: {
        colour: true,
      },
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: false,
    },
    {
      name: 'NO_COLOR over FORCE_COLOR',
      env: createEnv(
        [
          'NO_COLOR',
          '1',
        ],
        [
          'FORCE_COLOR',
          '3',
        ],
      ),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: '--color with FORCE_COLOR=3',
      env: createEnv(TERM, [
        'FORCE_COLOR',
        '3',
      ]),
      flags: {
        colour: true,
      },
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.TrueColour,
      isMotionReduced: true,
    },
    {
      name: 'FORCE_COLOR=0 on a terminal',
      env: createEnv(TERM, [
        'FORCE_COLOR',
        '0',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: '--color with FORCE_COLOR=0',
      env: createEnv(TERM, [
        'FORCE_COLOR',
        '0',
      ]),
      flags: {
        colour: true,
      },
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: false,
    },
    {
      name: '--no-color',
      env: createEnv(TERM, [
        'FORCE_COLOR',
        '3',
      ]),
      flags: {
        colour: false,
      },
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'FORCE_COLOR=2 in a pipe',
      env: createEnv([
        'FORCE_COLOR',
        '2',
      ]),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.Ansi256,
      isMotionReduced: true,
    },
    {
      name: 'an empty FORCE_COLOR in a pipe',
      env: createEnv([
        'FORCE_COLOR',
        '',
      ]),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'FORCE_COLOR=1 in a pipe',
      env: createEnv([
        'FORCE_COLOR',
        '1',
      ]),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: true,
    },
    {
      name: 'FORCE_COLOR=true in a pipe',
      env: createEnv([
        'FORCE_COLOR',
        'true',
      ]),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: true,
    },
    {
      name: 'FORCE_COLOR=false in a pipe',
      env: createEnv([
        'FORCE_COLOR',
        'false',
      ]),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'FORCE_COLOR=0 in a pipe',
      env: createEnv([
        'FORCE_COLOR',
        '0',
      ]),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
    },
    {
      name: 'an unknown FORCE_COLOR in a pipe',
      env: createEnv([
        'FORCE_COLOR',
        'always',
      ]),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: true,
    },
    {
      name: 'a FORCE_COLOR named like a member every object has in a pipe',
      env: createEnv([
        'FORCE_COLOR',
        'constructor',
      ]),
      flags: {},
      isTerminal: false,
      mode: OutputMode.Plain,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: true,
    },
    {
      name: 'a 256-colour terminal',
      env: createEnv([
        'TERM',
        'xterm-256color',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.Ansi256,
      isMotionReduced: false,
    },
    {
      name: 'a true-colour terminal',
      env: createEnv(TERM, [
        'COLORTERM',
        'truecolor',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.TrueColour,
      isMotionReduced: false,
    },
    {
      name: 'a 24-bit terminal',
      env: createEnv(TERM, [
        'COLORTERM',
        '24bit',
      ]),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.TrueColour,
      isMotionReduced: false,
    },
    {
      name: '--no-motion',
      env: terminalEnv,
      flags: {
        motion: false,
      },
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: true,
    },
    {
      name: 'no TERM',
      env: createEnv(),
      flags: {},
      isTerminal: true,
      mode: OutputMode.Pretty,
      colourLevel: ColourLevel.Basic,
      isMotionReduced: false,
    },
  ])(
    'should choose $mode, colour level $colourLevel, motion reduced $isMotionReduced for $name',
    ({ colourLevel, env, flags, isMotionReduced, isTerminal, mode }) => {
      // Arrange
      const input = {
        env,
        flags,
        isTerminal,
      };

      // Act
      const output = chooseOutput(input);

      // Assert
      expect({
        colourLevel: output.colourLevel,
        isMotionReduced: output.isMotionReduced,
        mode: output.mode,
      }).toStrictEqual({
        colourLevel,
        isMotionReduced,
        mode,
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
      const input = {
        env: createEnv(TERM, [
          'COLORFGBG',
          background,
        ]),
        flags: {},
        isTerminal: true,
      };

      // Act
      const output = chooseOutput(input);

      // Assert
      expect(output.themeMode).toBe(themeMode);
    },
  );
});
