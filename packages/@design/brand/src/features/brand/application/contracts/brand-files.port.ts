interface BrandFile {
  readonly path: string;
  readonly text: string;
}

interface BrandFilesPort {
  /** @throws {UnreadableBrandError} when the unit holds no brand.yaml, or one that is no YAML */
  readonly readBrand: () => Promise<unknown>;
  // Why: the files are the generated folder whole, so a file it held that is not among them goes.
  readonly writeBrand: (files: readonly BrandFile[]) => Promise<void>;
}

export type { BrandFile, BrandFilesPort };
