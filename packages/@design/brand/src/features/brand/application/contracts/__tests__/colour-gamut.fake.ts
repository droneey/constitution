import type { ColourGamutPort } from '../colour-gamut.port';

// Why: the fake names the colour it was asked for, so a spec sees which colour went where.
export const createColourGamutFake = (): ColourGamutPort => ({
  mapToHex: ({ chroma, hue, lightness }) => `oklch(${lightness} ${chroma} ${hue})`,
});
