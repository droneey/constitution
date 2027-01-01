import type { Hues } from '../../brand/types';
import { SCALE_CURVE } from '../constants';
import type { OklchColour, ScaleStep } from '../types';

type AccentScale = readonly ScaleStep<OklchColour>[];

// Why: the scale takes one hue, `from`, so a step keeps its colour
// whatever `to` the images' gradient runs to.
const create = (accent: Hues | undefined): AccentScale =>
  SCALE_CURVE.map(({ chroma, lightness, name }) => ({
    colour: {
      chroma: accent === undefined ? 0 : chroma,
      hue: accent?.from ?? 0,
      lightness,
    },
    name,
  }));

const AccentScale = {
  create,
} as const;

export { AccentScale };
