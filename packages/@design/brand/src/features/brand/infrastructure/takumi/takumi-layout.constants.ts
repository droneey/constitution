import { Theme } from '../../domain/accent/constants';

// Why: shown 1:1 in GitHub's 838px README column, every edge on an 8px grid.
const BANNER = {
  borderWidth: 1,
  height: 224,
  motifLeft: 680,
  motifSize: 96,
  motifTop: 64,
  padding: 64,
  radius: 32,
  taglineSize: 18,
  taglineTop: 138,
  titleSize: 67.6,
  titleTop: 54,
  titleTracking: -0.022,
  width: 840,
  wordmarkSeam: 6,
} as const;

const BANNER_THEMES = {
  [Theme.Light]: {
    border: '#e4e4e7',
    card: '#f6f6f7',
    glowEnd: 0.12,
    glowStart: 0.16,
    muted: '#52525b',
  },
  [Theme.Dark]: {
    border: '#27272a',
    card: '#141417',
    glowEnd: 0.22,
    glowStart: 0.3,
    muted: '#a1a1aa',
  },
} as const;

const BADGE = {
  height: 24,
  labelFill: '#3f3f46',
  labelText: '#f4f4f5',
  padding: 8,
  radius: 8,
  textSize: 12,
  valueText: '#ffffff',
} as const;

const MARK = {
  radius: 2.5,
  side: 12,
  size: 20,
} as const;

const FONT_FAMILY = 'Geist';

const FONT_WEIGHT = {
  medium: 500,
  regular: 400,
  semiBold: 600,
} as const;

const FONTS = [
  {
    file: 'geist-regular.ttf',
    weight: FONT_WEIGHT.regular,
  },
  {
    file: 'geist-medium.ttf',
    weight: FONT_WEIGHT.medium,
  },
  {
    file: 'geist-semi-bold.ttf',
    weight: FONT_WEIGHT.semiBold,
  },
] as const;

// Why: the accent runs left to right across the wordmark and a badge's value.
const GRADIENT_ANGLE_DEGREES = 90;

const ORGANISATION = 'Droneey';

export {
  BADGE,
  BANNER,
  BANNER_THEMES,
  FONT_FAMILY,
  FONT_WEIGHT,
  FONTS,
  GRADIENT_ANGLE_DEGREES,
  MARK,
  ORGANISATION,
};
