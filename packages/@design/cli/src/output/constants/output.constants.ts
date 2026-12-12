// Why: the numbers are the colour levels ansis takes.
enum ColourLevel {
  None = 0,
  Basic = 1,
  Ansi256 = 2,
  TrueColour = 3,
}

/**
 * Plain is chosen for a pipe, a dumb terminal, CI and `--plain`: it asks for no live view and no
 * prompt, and for colour only where a flag or `FORCE_COLOR` forces it.
 */
enum OutputMode {
  Pretty = 'pretty',
  Plain = 'plain',
}

// Why: the values are the contexts of the tokens' `theme` modifier;
// the mode is a fact about the terminal's background, read from `COLORFGBG`.
enum ThemeMode {
  Light = 'light',
  Dark = 'dark',
}

export { ColourLevel, OutputMode, ThemeMode };
