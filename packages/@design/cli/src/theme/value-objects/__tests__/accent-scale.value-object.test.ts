import { describe, expect, it } from 'bun:test';

import { GOLD_BRAND_FILE } from '#/__tests__/theme.fixtures';

import { MalformedAccentError } from '../../errors';
import { AccentScale } from '../accent-scale.value-object';

const createBrandFile = (steps: Readonly<Record<string, unknown>>): unknown => ({
  color: {
    brand: steps,
  },
});

const createStep = (hex: unknown): unknown => ({
  $value: {
    hex,
  },
});

const catchRefusal = (brandFile: unknown): unknown => {
  try {
    return AccentScale.create(brandFile);
  } catch (error) {
    return error instanceof MalformedAccentError
      ? {
          code: error.code,
          paths: error.paths,
        }
      : error;
  }
};

describe('AccentScale.create', () => {
  it.each<{
    readonly condition: string;
    readonly brandFile: unknown;
    readonly steps: readonly (readonly [
      string,
      string,
    ])[];
  }>([
    {
      condition: 'a step gives no sRGB colour',
      brandFile: GOLD_BRAND_FILE,
      steps: [
        [
          '300',
          '#e5bf6d',
        ],
        [
          '600',
          '#835c00',
        ],
      ],
    },
    {
      condition: 'a step is named like the prototype of every object',
      brandFile: JSON.parse('{"color": {"brand": {"__proto__": {"$value": {"hex": "#e5bf6d"}}}}}'),
      steps: [
        [
          '__proto__',
          '#e5bf6d',
        ],
      ],
    },
  ])(
    'should take each step by its sRGB colour, leaving out a step whose colour gives none, when $condition',
    ({ brandFile, steps }) => {
      // Act
      const scale = AccentScale.create(brandFile);

      // Assert
      expect<object>(Object.entries(scale)).toStrictEqual(steps);
    },
  );

  it.each([
    {
      condition: 'the file is empty, as JSON can be',
      brandFile: JSON.parse('null'),
    },
    {
      condition: 'the file holds no colours',
      brandFile: {},
    },
    {
      condition: 'the colours hold no scale',
      brandFile: {
        color: {},
      },
    },
    {
      condition: 'the scale is a list',
      brandFile: {
        color: {
          brand: [],
        },
      },
    },
  ])('should refuse the brand file when $condition', ({ brandFile }) => {
    // Act
    const refusal = catchRefusal(brandFile);

    // Assert
    expect(refusal).toStrictEqual({
      code: 'malformed-accent',
      paths: [
        'color.brand',
      ],
    });
  });

  it.each([
    {
      condition: 'is left empty, as JSON can',
      step: JSON.parse('null'),
    },
    {
      condition: 'is no token',
      step: '#e5bf6d',
    },
    {
      condition: 'has a value that is no colour',
      step: {
        $value: '#e5bf6d',
      },
    },
    {
      condition: 'has an sRGB colour that is no text, though it reads as one',
      step: createStep([
        '#e5bf6d',
      ]),
    },
    {
      condition: 'has an sRGB colour that is a name',
      step: createStep('red'),
    },
    {
      condition: 'has an sRGB colour that follows other text',
      step: createStep('rgb#e5bf6d'),
    },
    {
      condition: 'has an sRGB colour with a digit too many',
      step: createStep('#e5bf6d0'),
    },
  ])('should refuse the brand file when a step $condition', ({ step }) => {
    // Arrange
    const brandFile = createBrandFile({
      '300': step,
    });

    // Act
    const refusal = catchRefusal(brandFile);

    // Assert
    expect(refusal).toStrictEqual({
      code: 'malformed-accent',
      paths: [
        'color.brand.300',
      ],
    });
  });

  it('should name each malformed step, and no other, when two are malformed', () => {
    // Arrange
    const brandFile = createBrandFile({
      '300': JSON.parse('null'),
      '600': createStep('#835c00'),
      '700': createStep('red'),
    });

    // Act
    const refusal = catchRefusal(brandFile);

    // Assert
    expect(refusal).toStrictEqual({
      code: 'malformed-accent',
      paths: [
        'color.brand.300',
        'color.brand.700',
      ],
    });
  });
});

describe('AccentScale.checkIsAccentScale', () => {
  it.each([
    {
      condition: 'each step holds an sRGB colour',
      candidate: {
        '300': '#e5bf6d',
        '600': '#835c00',
      },
      isScale: true,
    },
    {
      condition: 'one step holds no sRGB colour',
      candidate: {
        '300': '#e5bf6d',
        '600': 'red',
      },
      isScale: false,
    },
    {
      condition: 'it is no record',
      candidate: '#e5bf6d',
      isScale: false,
    },
  ])('should answer $isScale when $condition', ({ candidate, isScale }) => {
    // Act
    const answer = AccentScale.checkIsAccentScale(candidate);

    // Assert
    expect(answer).toBe(isScale);
  });
});
