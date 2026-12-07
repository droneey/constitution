import type { ColourLevel, OutputMode, ThemeMode } from '../constants';

/**
 * How a run shows its text on one stream, as `chooseOutput` decides it. A program that writes both
 * standard output and standard error chooses one for each, since one may be a pipe while the other
 * is a terminal.
 */
interface Output {
  readonly colourLevel: ColourLevel;
  readonly isMotionReduced: boolean;
  readonly mode: OutputMode;
  readonly themeMode: ThemeMode;
}

/**
 * The output flags a command line parsed: `--color` or `--no-color`, `--no-motion` and `--plain`.
 * A flag left out leaves the decision to the environment and the stream.
 */
interface OutputFlags {
  readonly colour?: boolean;
  readonly motion?: boolean;
  readonly plain?: boolean;
}

interface OutputInput {
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly flags: OutputFlags;
  readonly isTerminal: boolean;
}

export type { Output, OutputFlags, OutputInput };
