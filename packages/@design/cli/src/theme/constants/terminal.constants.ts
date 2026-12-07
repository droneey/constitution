/**
 * The meaning a colour stands for. Each tone takes its colour from the theme's palette, and the
 * accent from the app's own scale when the theme was given one.
 */
enum Tone {
  Accent = 'accent',
  Success = 'success',
  Error = 'error',
  Warning = 'warning',
  Info = 'info',
  Muted = 'muted',
}

/** A mark that lets a status read without its colour; `theme.glyphs` gives its character. */
enum Glyph {
  Step = 'step',
  Success = 'success',
  Failure = 'failure',
  Warning = 'warning',
  Info = 'info',
  Bullet = 'bullet',
  Pointer = 'pointer',
  Hint = 'hint',
}

/**
 * A space in terminal cells, as `theme.space` gives it. An inset lies between a frame's edge and
 * what it holds; a gap lies between siblings.
 */
enum Space {
  InsetXs = 'inset.xs',
  InsetSm = 'inset.sm',
  GapXs = 'gap.xs',
  GapSm = 'gap.sm',
}

const GLYPHS: Readonly<Record<Glyph, string>> = {
  [Glyph.Step]: '▸',
  [Glyph.Success]: '✓',
  [Glyph.Failure]: '✗',
  [Glyph.Warning]: '⚠',
  [Glyph.Info]: 'ℹ',
  [Glyph.Bullet]: '•',
  [Glyph.Pointer]: '›',
  [Glyph.Hint]: '→',
} as const;

const SPINNER_FRAMES: readonly string[] = [
  '⠋',
  '⠙',
  '⠹',
  '⠸',
  '⠼',
  '⠴',
  '⠦',
  '⠧',
  '⠇',
  '⠏',
] as const;

const ACCENT_TONE_ROLE = 'text.accent';

enum ColourRole {
  Success = 'text.success',
  Danger = 'text.danger',
  Warning = 'text.warning',
  Info = 'text.info',
  Muted = 'text.muted',
}

const TONE_ROLES: Readonly<Record<Exclude<Tone, Tone.Accent>, ColourRole>> = {
  [Tone.Success]: ColourRole.Success,
  [Tone.Error]: ColourRole.Danger,
  [Tone.Warning]: ColourRole.Warning,
  [Tone.Info]: ColourRole.Info,
  [Tone.Muted]: ColourRole.Muted,
} as const;

const FRAME_DURATION_TOKEN = '100';

const PIXELS_PER_CELL = 8;

export {
  ACCENT_TONE_ROLE,
  ColourRole,
  FRAME_DURATION_TOKEN,
  GLYPHS,
  Glyph,
  PIXELS_PER_CELL,
  SPINNER_FRAMES,
  Space,
  TONE_ROLES,
  Tone,
};
