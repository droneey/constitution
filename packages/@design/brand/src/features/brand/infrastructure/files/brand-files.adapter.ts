import { mkdir, rename, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import type { BrandFilesPort } from '../../application/contracts';
import { UnreadableBrandError } from '../../application/errors';
import { formatDesignTokens } from './design-tokens.utils';

interface BrandFilesInput {
  readonly folder: string;
}

const BRAND_FILE = 'brand.yaml';
const GENERATED_FOLDER = '.droneey/brand';
const TOKENS_FILE = 'brand.tokens.json';
// Stryker disable next-line StringLiteral: a write renamed into place reads the same as one written in place, save in a crash
const TEMPORARY_SUFFIX = '.tmp';

const checkIsUnreadable = (error: unknown): boolean =>
  error instanceof SyntaxError || Reflect.get(Object(error), 'code') === 'ENOENT';

const createBrandFiles = ({ folder }: BrandFilesInput): BrandFilesPort => {
  const generatedFolder = join(folder, GENERATED_FOLDER);

  return {
    readBrand: async () => {
      try {
        return Bun.YAML.parse(await Bun.file(join(folder, BRAND_FILE)).text());
      } catch (error) {
        if (!checkIsUnreadable(error)) {
          throw error;
        }

        throw new UnreadableBrandError(BRAND_FILE, {
          cause: error,
        });
      }
    },
    writeBrand: async ({ images, scale }) => {
      const files = [
        {
          path: TOKENS_FILE,
          text: formatDesignTokens(scale),
        },
        ...images,
      ];
      const paths = new Set(files.map(({ path }) => path));

      await mkdir(generatedFolder, {
        recursive: true,
      });

      const heldPaths = await Array.fromAsync(
        new Bun.Glob('**/*').scan({
          cwd: generatedFolder,
        }),
      );

      // Why: each file is renamed into place, so a crash leaves it old or new.
      await Promise.all(
        files.map(async ({ path, text }) => {
          const target = join(generatedFolder, path);

          await mkdir(dirname(target), {
            recursive: true,
          });
          await Bun.write(`${target}${TEMPORARY_SUFFIX}`, text);
          await rename(`${target}${TEMPORARY_SUFFIX}`, target);
        }),
      );
      await Promise.all(
        heldPaths
          .filter((heldPath) => !paths.has(heldPath))
          .map(async (path) => rm(join(generatedFolder, path))),
      );
    },
  };
};

export { createBrandFiles };
