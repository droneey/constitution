import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { MalformedBrandError } from '../../../../domain/brand/errors';
import { createBrandFilesFake } from '../../../contracts/__tests__/brand-files.fake';
import { createColourGamutFake } from '../../../contracts/__tests__/colour-gamut.fake';
import { createImageRendererFake } from '../../../contracts/__tests__/image-renderer.fake';
import { createGenerateBrand } from '../generate-brand.use-case';

// Why: YAML's null, which brand.yaml writes for a badge that is its value alone.
const absentLabel: unknown = JSON.parse('null');

const brandFields = {
  version: 1,
  wordmark: [
    'Constitution',
  ],
  tagline: 'Rules',
  accent: {
    from: 85,
    to: 65,
  },
  motif: '<path d="M0 0h96"/>',
  badges: {
    license: {
      label: absentLabel,
      value: 'MIT',
    },
  },
};

const LIGHT_GRADIENT = {
  end: 'oklch(0.56 0.2 65)',
  start: 'oklch(0.56 0.2 85)',
} as const;

const DARK_GRADIENT = {
  end: 'oklch(0.74 0.2 65)',
  start: 'oklch(0.74 0.2 85)',
} as const;

const generate = async (brand: unknown): Promise<ReadonlyMap<string, string>> => {
  const brandFiles = createBrandFilesFake(brand);

  await createGenerateBrand({
    brandFiles,
    colourGamut: createColourGamutFake(),
    imageRenderer: createImageRendererFake(),
  })();

  return new Map(
    brandFiles.written.flat().map(({ path, text }) => [
      path,
      text,
    ]),
  );
};

describe('createGenerateBrand', () => {
  it('should write the scale, a banner for each theme, each badge and the mark, at once', async () => {
    // Arrange
    const brandFiles = createBrandFilesFake(brandFields);

    // Act
    await createGenerateBrand({
      brandFiles,
      colourGamut: createColourGamutFake(),
      imageRenderer: createImageRendererFake(),
    })();

    // Assert
    expect(brandFiles.written.map((files) => files.map(({ path }) => path))).toStrictEqual([
      [
        'brand.tokens.json',
        'banner-light.svg',
        'banner-dark.svg',
        'badges/license.svg',
        'diamond.svg',
      ],
    ]);
  });

  it('should draw each banner in its theme, with the gradient of its lightness', async () => {
    // Act
    const files = await generate(brandFields);

    // Assert
    expect([
      files.get('banner-light.svg'),
      files.get('banner-dark.svg'),
    ]).toStrictEqual([
      `banner ${JSON.stringify({
        motif: '<path d="M0 0h96"/>',
        tagline: 'Rules',
        wordmark: [
          'Constitution',
        ],
        gradient: LIGHT_GRADIENT,
        theme: 'light',
      })}`,
      `banner ${JSON.stringify({
        motif: '<path d="M0 0h96"/>',
        tagline: 'Rules',
        wordmark: [
          'Constitution',
        ],
        gradient: DARK_GRADIENT,
        theme: 'dark',
      })}`,
    ]);
  });

  it('should draw a badge and the mark in the light gradient, which reads on either theme', async () => {
    // Act
    const files = await generate(brandFields);

    // Assert
    expect([
      files.get('badges/license.svg'),
      files.get('diamond.svg'),
    ]).toStrictEqual([
      `badge ${JSON.stringify({
        gradient: LIGHT_GRADIENT,
        value: 'MIT',
      })}`,
      `mark ${JSON.stringify(LIGHT_GRADIENT)}`,
    ]);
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
      const files = await generate({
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
    const brandFiles = createBrandFilesFake({
      ...brandFields,
      version: 2,
    });

    // Act
    const generating = createGenerateBrand({
      brandFiles,
      colourGamut: createColourGamutFake(),
      imageRenderer: createImageRendererFake(),
    })();

    // Assert
    await expect(generating).rejects.toBeInstanceOf(MalformedBrandError);
    expect(brandFiles.written).toStrictEqual([]);
  });
});
