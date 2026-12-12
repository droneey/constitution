import { OKLCH, serialize, sRGB, to, toGamut } from 'colorjs.io/fn';

import type { ColourGamutPort } from '../../application/contracts';

// Why: toGamut maps by CSS Color 4's method unless told otherwise: the chroma lowered in OKLCH,
// the hue kept.
const createColorjsColourGamut = (): ColourGamutPort => ({
  mapToHex: ({ chroma, hue, lightness }) =>
    serialize(
      toGamut(
        to(
          {
            alpha: 1,
            coords: [
              lightness,
              chroma,
              hue,
            ],
            space: OKLCH,
          },
          sRGB,
        ),
      ),
      {
        collapse: false,
        format: 'hex',
      },
    ),
});

export { createColorjsColourGamut };
