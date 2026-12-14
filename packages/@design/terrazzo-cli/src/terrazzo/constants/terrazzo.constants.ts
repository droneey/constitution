const THEME_MODIFIER = 'theme';

enum ThemeMode {
  Light = 'light',
  Dark = 'dark',
}

// Why: an app's own accent scale takes the place of this one at run time.
const ACCENT_SCALE_PREFIX = 'color.brand.';

const COLOUR_PREFIX = 'color.';
// Why: a terminal draws text alone, so the theme keeps only the roles of text.
const TEXT_PREFIX = 'color.text.';
const DURATION_PREFIX = 'motion.duration.';
const SPACE_PREFIX = 'space.';
// Why: a terminal lays out boxes by their inset and their gaps;
// the other distances draw nothing there.
const SPACE_ROLE_PREFIXES: readonly string[] = [
  'space.inset.',
  'space.gap.',
] as const;

export {
  ACCENT_SCALE_PREFIX,
  COLOUR_PREFIX,
  DURATION_PREFIX,
  SPACE_PREFIX,
  SPACE_ROLE_PREFIXES,
  TEXT_PREFIX,
  THEME_MODIFIER,
  ThemeMode,
};
