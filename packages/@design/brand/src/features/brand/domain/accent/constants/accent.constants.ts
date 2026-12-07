enum Theme {
  Light = 'light',
  Dark = 'dark',
}

// Why: the lightness and chroma of each step, from the scale first written by hand for hue 85;
// a brand chooses only the hue.
const SCALE_CURVE = [
  {
    chroma: 0.026,
    lightness: 0.97,
    name: '50',
  },
  {
    chroma: 0.043,
    lightness: 0.94,
    name: '100',
  },
  {
    chroma: 0.077,
    lightness: 0.88,
    name: '200',
  },
  {
    chroma: 0.11,
    lightness: 0.82,
    name: '300',
  },
  {
    chroma: 0.145,
    lightness: 0.72,
    name: '400',
  },
  {
    chroma: 0.125,
    lightness: 0.61,
    name: '500',
  },
  {
    chroma: 0.17,
    lightness: 0.5,
    name: '600',
  },
  {
    chroma: 0.086,
    lightness: 0.42,
    name: '700',
  },
  {
    chroma: 0.069,
    lightness: 0.34,
    name: '800',
  },
  {
    chroma: 0.055,
    lightness: 0.27,
    name: '900',
  },
  {
    chroma: 0.043,
    lightness: 0.21,
    name: '950',
  },
] as const;

// Why: one lightness for both hues of a theme, so every brand's images share their tone.
const GRADIENT_LIGHTNESS = {
  [Theme.Light]: 0.56,
  [Theme.Dark]: 0.74,
} as const;

const GRADIENT_CHROMA = 0.2;

export { GRADIENT_CHROMA, GRADIENT_LIGHTNESS, SCALE_CURVE, Theme };
