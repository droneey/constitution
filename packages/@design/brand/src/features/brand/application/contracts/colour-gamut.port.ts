import type { OklchColour } from '../../domain/accent/types';

interface ColourGamutPort {
  // Why: the hex is the colour brought into sRGB with its hue kept, as CSS Color 4 maps a colour.
  readonly mapToHex: (colour: OklchColour) => string;
}

export type { ColourGamutPort };
