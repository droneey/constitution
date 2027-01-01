import { ColourLevel, OutputMode, ThemeMode } from '../constants';
import type { Output, OutputInput } from '../types';

// Why: Node.js reads FORCE_COLOR's `0` and `false` as a request against colour,
// and `2` and `3` as a deeper palette; any other non-empty value forces the basic one.
const REFUSALS: readonly string[] = [
  '0',
  'false',
] as const;

const deeperColourLevels: ReadonlyMap<string, ColourLevel> = new Map([
  [
    '2',
    ColourLevel.Ansi256,
  ],
  [
    '3',
    ColourLevel.TrueColour,
  ],
]);

// Why: `COLORFGBG` names white by 7 and bright white by 15.
const LIGHT_BACKGROUNDS: readonly string[] = [
  '7',
  '15',
] as const;

const checkIsSet = (variableValue: string | undefined): variableValue is string =>
  variableValue !== undefined && variableValue !== '';

const readForcedLevel = (variableValue: string | undefined): ColourLevel | undefined => {
  if (!checkIsSet(variableValue)) {
    return;
  }

  if (REFUSALS.includes(variableValue)) {
    return ColourLevel.None;
  }

  return deeperColourLevels.get(variableValue) ?? ColourLevel.Basic;
};

const readTerminalLevel = (env: OutputInput['env']): ColourLevel => {
  if (env.COLORTERM === 'truecolor' || env.COLORTERM === '24bit') {
    return ColourLevel.TrueColour;
  }

  return env.TERM?.includes('256') === true ? ColourLevel.Ansi256 : ColourLevel.Basic;
};

const selectColourLevel = (
  input: OutputInput & {
    readonly isPlain: boolean;
  },
): ColourLevel => {
  const { env, flags } = input;
  const forcedLevel = readForcedLevel(env.FORCE_COLOR);

  if (flags.colour === false) {
    return ColourLevel.None;
  }

  if (flags.colour === true) {
    return Math.max(forcedLevel ?? ColourLevel.None, readTerminalLevel(env));
  }

  if (checkIsSet(env.NO_COLOR)) {
    return ColourLevel.None;
  }

  if (forcedLevel !== undefined) {
    return forcedLevel;
  }

  return input.isPlain ? ColourLevel.None : readTerminalLevel(env);
};

/**
 * Decides how a run shows its text on one stream, from `env` (usually `process.env`), the parsed
 * `flags` and whether that stream is a terminal; it reads no global of its own.
 *
 * Colour: `--no-color` turns it off; `--color` turns it on at the deepest level `FORCE_COLOR` or
 * the terminal gives; otherwise a set `NO_COLOR` turns it off, a `FORCE_COLOR` of `0` or
 * `false` turns it off, and any other set `FORCE_COLOR` forces it, at 256 colours for `2` and true
 * colour for `3`. Plain output, with no colour unless forced, is chosen for a stream that is no
 * terminal, `TERM=dumb`, a set `CI` or `--plain`. Motion stops with plain output, with no colour or
 * with `--no-motion`. A `COLORFGBG` naming a white background chooses the light palette.
 */
const chooseOutput = (input: OutputInput): Output => {
  const { env, flags } = input;
  const isPlain =
    flags.plain === true || !input.isTerminal || env.TERM === 'dumb' || checkIsSet(env.CI);
  const colourLevel = selectColourLevel({
    ...input,
    isPlain,
  });
  const backgroundColour = env.COLORFGBG?.split(';').at(-1);

  return {
    colourLevel,
    isMotionReduced: isPlain || colourLevel === ColourLevel.None || flags.motion === false,
    mode: isPlain ? OutputMode.Plain : OutputMode.Pretty,
    themeMode: LIGHT_BACKGROUNDS.some((lightBackground) => lightBackground === backgroundColour)
      ? ThemeMode.Light
      : ThemeMode.Dark,
  };
};

export { chooseOutput };
