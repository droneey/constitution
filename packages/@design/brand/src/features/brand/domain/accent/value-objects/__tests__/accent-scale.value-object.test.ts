import { describe, expect, it } from 'bun:test';

import { AccentScale } from '../accent-scale.value-object';

const STEP_NAMES = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;

describe('AccentScale.create', () => {
  it('should give eleven steps from 50 to 950, each at the first hue', () => {
    // Act
    const scale = AccentScale.create({
      from: 85,
      to: 65,
    });

    // Assert
    expect(scale.map(({ name }) => name)).toStrictEqual([
      ...STEP_NAMES,
    ]);
    expect(scale.map(({ colour }) => colour.hue)).toStrictEqual(STEP_NAMES.map(() => 85));
  });

  it('should keep the lightness and chroma of the gold scale first written by hand', () => {
    // Act
    const scale = AccentScale.create({
      from: 85,
      to: 65,
    });

    // Assert
    expect(
      scale.map(({ colour }) => [
        colour.lightness,
        colour.chroma,
      ]),
    ).toStrictEqual([
      [
        0.97,
        0.026,
      ],
      [
        0.94,
        0.043,
      ],
      [
        0.88,
        0.077,
      ],
      [
        0.82,
        0.11,
      ],
      [
        0.72,
        0.145,
      ],
      [
        0.61,
        0.125,
      ],
      [
        0.5,
        0.17,
      ],
      [
        0.42,
        0.086,
      ],
      [
        0.34,
        0.069,
      ],
      [
        0.27,
        0.055,
      ],
      [
        0.21,
        0.043,
      ],
    ]);
  });

  it('should give every step no chroma and no hue when the accent is neutral', () => {
    // Act
    const scale = AccentScale.create(undefined);

    // Assert
    expect(
      scale.map(({ colour }) => [
        colour.chroma,
        colour.hue,
      ]),
    ).toStrictEqual(
      STEP_NAMES.map(() => [
        0,
        0,
      ]),
    );
  });
});

describe('AccentScale.formatTokens', () => {
  it("should write the steps under color.brand as design tokens, with the scale's description", () => {
    // Act
    const tokens = AccentScale.formatTokens(
      [
        {
          colour: {
            chroma: 0.11,
            hex: '#e5bf6d',
            hue: 85,
            lightness: 0.82,
          },
          name: '300',
        },
      ],
      'Gold.',
    );

    // Assert
    expect(tokens).toStrictEqual({
      color: {
        $type: 'color',
        brand: {
          $description: 'Gold.',
          '300': {
            $value: {
              colorSpace: 'oklch',
              components: [
                0.82,
                0.11,
                85,
              ],
              hex: '#e5bf6d',
            },
          },
        },
      },
    });
  });
});
