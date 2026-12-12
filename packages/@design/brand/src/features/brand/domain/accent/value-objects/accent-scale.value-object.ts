import type { Hues } from '../../brand/types';
import { SCALE_CURVE } from '../constants';
import type { OklchColour, ScaleStep } from '../types';

interface ScaleToken {
  readonly $value: {
    readonly colorSpace: 'oklch';
    readonly components: readonly [
      number,
      number,
      number,
    ];
    readonly hex: string;
  };
}

interface ScaleTokens {
  readonly color: {
    readonly $type: 'color';
    readonly brand: Readonly<Record<string, ScaleToken | string>>;
  };
}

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

const formatTokens = (
  steps: readonly ScaleStep<
    OklchColour & {
      readonly hex: string;
    }
  >[],
  description: string,
): ScaleTokens => ({
  color: {
    $type: 'color',
    brand: Object.fromEntries([
      [
        '$description',
        description,
      ],
      ...steps.map(({ colour, name }) => [
        name,
        {
          $value: {
            colorSpace: 'oklch',
            components: [
              colour.lightness,
              colour.chroma,
              colour.hue,
            ],
            hex: colour.hex,
          },
        },
      ]),
    ]),
  },
});

const AccentScale = {
  create,
  formatTokens,
} as const;

export type { ScaleTokens };
export { AccentScale };
