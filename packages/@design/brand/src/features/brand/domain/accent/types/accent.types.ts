interface OklchColour {
  readonly chroma: number;
  readonly hue: number;
  readonly lightness: number;
}

interface Gradient<TColour> {
  readonly end: TColour;
  readonly start: TColour;
}

interface ScaleStep<TColour> {
  readonly colour: TColour;
  readonly name: string;
}

export type { Gradient, OklchColour, ScaleStep };
