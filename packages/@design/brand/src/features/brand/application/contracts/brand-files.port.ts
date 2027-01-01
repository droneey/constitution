import type { OklchColour, ScaleStep } from '../../domain/accent/types';

interface BrandImage {
  readonly path: string;
  readonly text: string;
}

interface BrandScale {
  readonly description: string;
  readonly steps: readonly ScaleStep<
    OklchColour & {
      readonly hex: string;
    }
  >[];
}

interface GeneratedBrand {
  readonly images: readonly BrandImage[];
  readonly scale: BrandScale;
}

interface BrandFilesPort {
  /** @throws {UnreadableBrandError} when the unit holds no brand.yaml, or one that is no YAML */
  readonly readBrand: () => Promise<unknown>;
  // Why: the brand is the generated folder whole, so a file it held that is not among it goes.
  readonly writeBrand: (generated: GeneratedBrand) => Promise<void>;
}

export type { BrandFilesPort, BrandScale, GeneratedBrand };
