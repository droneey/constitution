import type { BrandFile, BrandFilesPort } from '../brand-files.port';

interface BrandFilesFake extends BrandFilesPort {
  readonly written: BrandFile[][];
}

export const createBrandFilesFake = (brand: unknown): BrandFilesFake => {
  const written: BrandFile[][] = [];

  return {
    readBrand: async () => brand,
    writeBrand: async (files) => {
      written.push([
        ...files,
      ]);
    },
    written,
  };
};
