import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { brandFields } from '../../../../__tests__/brand.fixtures';
import { MalformedBrandError } from '../../../../domain/brand/errors';
import { createBrandFilesFake } from '../../../contracts/__tests__/brand-files.fake';
import { createColourGamutFake } from '../../../contracts/__tests__/colour-gamut.fake';
import { createImageRendererFake } from '../../../contracts/__tests__/image-renderer.fake';
import { createGenerateBrand } from '../generate-brand.use-case';

const LIGHT_GRADIENT = {
  end: 'oklch(0.56 0.2 65)',
  start: 'oklch(0.56 0.2 85)',
} as const;

const DARK_GRADIENT = {
  end: 'oklch(0.74 0.2 65)',
  start: 'oklch(0.74 0.2 85)',
} as const;

const prepareGeneration = (brand: unknown) => {
  const brandFiles = createBrandFilesFake(brand);

  return {
    generate: createGenerateBrand({
      brandFiles,
      colourGamut: createColourGamutFake(),
      imageRenderer: createImageRendererFake(),
    }),
    written: brandFiles.written,
  };
};

const generateFiles = async (brand: unknown): Promise<ReadonlyMap<string, string>> => {
  const { generate, written } = prepareGeneration(brand);

  await generate();

  return new Map(
    written.flat().map(({ path, text }) => [
      path,
      text,
    ]),
  );
};

describe('createGenerateBrand', () => {
  it('should write the scale, a banner for each theme, each badge and the mark, at once', async () => {
    // Arrange
    const { generate, written } = prepareGeneration(brandFields);

    // Act
    await generate();

    // Assert
    expect(written.map((files) => files.map(({ path }) => path))).toStrictEqual([
      [
        'brand.tokens.json',
        'banner-light.svg',
        'banner-dark.svg',
        'badges/claude-code.svg',
        'badges/license.svg',
        'diamond.svg',
      ],
    ]);
  });

  it.each([
    {
      gradient: LIGHT_GRADIENT,
      theme: 'light',
    },
    {
      gradient: DARK_GRADIENT,
      theme: 'dark',
    },
  ])(
    'should draw the banner of the $theme theme with the gradient of its lightness',
    async ({ gradient, theme }) => {
      // Act
      const files = await generateFiles(brandFields);

      // Assert
      expect(files.get(`banner-${theme}.svg`)).toBe(
        `banner ${JSON.stringify({
          motif: '<path d="M0 0h96"/>',
          tagline: brandFields.tagline,
          wordmark: brandFields.wordmark,
          gradient,
          theme,
        })}`,
      );
    },
  );

  it('should draw each badge, with its label or none, and the mark in the light gradient, which reads on either theme', async () => {
    // Act
    const files = await generateFiles(brandFields);

    // Assert
    expect([
      files.get('badges/claude-code.svg'),
      files.get('badges/license.svg'),
      files.get('diamond.svg'),
    ]).toStrictEqual([
      `badge ${JSON.stringify({
        gradient: LIGHT_GRADIENT,
        label: 'made for',
        value: 'Claude Code',
      })}`,
      `badge ${JSON.stringify({
        gradient: LIGHT_GRADIENT,
        value: 'MIT',
      })}`,
      `mark ${JSON.stringify(LIGHT_GRADIENT)}`,
    ]);
  });

  it('should draw the images in greys when the accent is neutral', async () => {
    // Act
    const files = await generateFiles({
      ...brandFields,
      accent: 'neutral',
    });

    // Assert
    expect(files.get('diamond.svg')).toBe(
      `mark ${JSON.stringify({
        end: 'oklch(0.56 0 0)',
        start: 'oklch(0.56 0 0)',
      })}`,
    );
  });

  it.each([
    {
      accent: brandFields.accent,
      golden: 'brand.tokens',
    },
    {
      accent: 'neutral',
      golden: 'brand.tokens.neutral',
    },
  ])(
    'should write the scale the golden file $golden shows, as indented JSON ending in a new line',
    async ({ accent, golden }) => {
      // Act
      const files = await generateFiles({
        ...brandFields,
        accent,
      });

      // Assert
      expect(files.get('brand.tokens.json')).toBe(
        await Bun.file(join(import.meta.dir, `${golden}.golden.json`)).text(),
      );
    },
  );

  it('should write nothing when the brand is malformed', async () => {
    // Arrange
    const { generate, written } = prepareGeneration({
      ...brandFields,
      version: 2,
    });

    // Act
    const generating = generate();

    // Assert
    await expect(generating).rejects.toBeInstanceOf(MalformedBrandError);
    expect(written).toStrictEqual([]);
  });
});
