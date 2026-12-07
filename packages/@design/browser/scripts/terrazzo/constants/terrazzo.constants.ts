const THEME_MODIFIER = 'theme';

enum ThemeMode {
  Light = 'light',
  Dark = 'dark',
}

const PIXELS_PER_REM = 16;

// Why: more digits than this only carry the float's error into the stylesheet.
const LETTER_SPACING_PRECISION = 4;

const SUB_VALUE_SEPARATOR = '--';

// Why: Tailwind's `--text-*` names each part of a style of text by its own suffix.
const TAILWIND_TEXT_PARTS = [
  [
    '',
    'font-size',
  ],
  [
    '--line-height',
    'line-height',
  ],
  [
    '--letter-spacing',
    'letter-spacing',
  ],
  [
    '--font-weight',
    'font-weight',
  ],
] as const;

const FONT_FAMILY_PART = 'font-family';

// Why: a family token names its family alone, on every platform; a stylesheet names first the face
// a variable font registers, and after the family the families a browser shows while it loads.
const VARIABLE_FACE_SUFFIX = ' Variable';

const webFallbackFamilies: ReadonlyMap<string, readonly string[]> = new Map([
  [
    'font.family.sans',
    [
      '-apple-system',
      'BlinkMacSystemFont',
      'Segoe UI',
      'Roboto',
      'sans-serif',
    ],
  ],
  [
    'font.family.mono',
    [
      'ui-monospace',
      'SF Mono',
      'Menlo',
      'monospace',
    ],
  ],
]);

// Why: the parts in the order CSS's `transition` shorthand reads them, each named as Terrazzo's
// shorthand names its variable.
const TRANSITION_PARTS = [
  'duration',
  'delay',
  'timing-function',
] as const;

// Why: a part such as `cubic-bezier(0.23, 1, 0.32, 1)` holds spaces of its own.
const PART_SEPARATOR = / (?![^(]*\))/u;

export {
  FONT_FAMILY_PART,
  LETTER_SPACING_PRECISION,
  PART_SEPARATOR,
  PIXELS_PER_REM,
  SUB_VALUE_SEPARATOR,
  TAILWIND_TEXT_PARTS,
  THEME_MODIFIER,
  ThemeMode,
  TRANSITION_PARTS,
  VARIABLE_FACE_SUFFIX,
  webFallbackFamilies,
};
