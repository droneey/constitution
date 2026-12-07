import type { Hues } from '../../brand/types';
import type { Theme } from '../constants';
import { GRADIENT_CHROMA, GRADIENT_LIGHTNESS } from '../constants';
import type { Gradient, OklchColour } from '../types';

type AccentGradient = Gradient<OklchColour>;

// Why: neutral draws the same lightness at no chroma, the greys of the base.
const create = (accent: Hues | undefined, theme: Theme): AccentGradient => {
  const chroma = accent === undefined ? 0 : GRADIENT_CHROMA;
  const lightness = GRADIENT_LIGHTNESS[theme];

  return {
    end: {
      chroma,
      hue: accent?.to ?? 0,
      lightness,
    },
    start: {
      chroma,
      hue: accent?.from ?? 0,
      lightness,
    },
  };
};

const AccentGradient = {
  create,
} as const;

export { AccentGradient };
