import type { BrandFilesPort, GeneratedBrand } from '../brand-files.port';

interface BrandFilesFake extends BrandFilesPort {
  readonly written: GeneratedBrand[];
}

export const createBrandFilesFake = (brand: unknown): BrandFilesFake => {
  const written: GeneratedBrand[] = [];

  return {
    readBrand: async () => brand,
    writeBrand: async (generated) => {
      written.push(generated);
    },
    written,
  };
};
