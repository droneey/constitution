import { Theme } from '../../../domain/accent/constants';
import type { Gradient } from '../../../domain/accent/types';
import { AccentGradient, AccentScale } from '../../../domain/accent/value-objects';
import type { Hues } from '../../../domain/brand/types';
import { Brand } from '../../../domain/brand/value-objects';
import type {
  BrandFilesPort,
  BrandScale,
  ColourGamutPort,
  ImageRendererPort,
} from '../../contracts';

interface GenerateBrandPorts {
  readonly brandFiles: BrandFilesPort;
  readonly colourGamut: ColourGamutPort;
  readonly imageRenderer: ImageRendererPort;
}

const MARK_PATH = 'diamond.svg';
const BADGE_FOLDER = 'badges';

const describeScale = (accent: Hues | undefined): string =>
  `The accent's scale, generated from brand.yaml by @droneey/design-brand: eleven steps from 50 to 950 at ${
    accent === undefined ? 'no chroma, the neutral greys' : `hue ${accent.from}`
  }. It replaces the default scale of @droneey/design-tokens, color.brand, and nothing else.`;

const createScale = ({ accent }: Brand, colourGamut: ColourGamutPort): BrandScale => ({
  description: describeScale(accent),
  steps: AccentScale.create(accent).map(({ colour, name }) => ({
    colour: {
      ...colour,
      hex: colourGamut.mapToHex(colour),
    },
    name,
  })),
});

const createHexGradient = (
  accent: Hues | undefined,
  theme: Theme,
  colourGamut: ColourGamutPort,
): Gradient<string> => {
  const { end, start } = AccentGradient.create(accent, theme);

  return {
    end: colourGamut.mapToHex(end),
    start: colourGamut.mapToHex(start),
  };
};

/**
 * @throws {UnreadableBrandError} when the unit holds no brand.yaml, or one that is no YAML
 * @throws {MalformedBrandError} when the brand holds a field it does not know,
 * or one of the wrong shape
 */
const createGenerateBrand =
  ({ brandFiles, colourGamut, imageRenderer }: GenerateBrandPorts) =>
  async (): Promise<void> => {
    const brand = Brand.create(await brandFiles.readBrand());
    const drawing = {
      motif: brand.motif,
      tagline: brand.tagline,
      wordmark: brand.wordmark,
    };
    // Why: a badge and the mark are one file for both of GitHub's themes,
    // so they take the light accent, which reads on either.
    const lightGradient = createHexGradient(brand.accent, Theme.Light, colourGamut);
    const images = await Promise.all([
      ...Object.values(Theme).map(async (theme) => ({
        path: `banner-${theme}.svg`,
        text: await imageRenderer.renderBanner({
          ...drawing,
          gradient: createHexGradient(brand.accent, theme, colourGamut),
          theme,
        }),
      })),
      ...brand.badges.map(async ({ label, name, value: text }) => ({
        path: `${BADGE_FOLDER}/${name}.svg`,
        text: await imageRenderer.renderBadge({
          gradient: lightGradient,
          label,
          value: text,
        }),
      })),
      imageRenderer.renderMark(lightGradient).then((text) => ({
        path: MARK_PATH,
        text,
      })),
    ]);

    await brandFiles.writeBrand({
      images,
      scale: createScale(brand, colourGamut),
    });
  };

export type { GenerateBrandPorts };
export { createGenerateBrand };
