import type { BrandScale } from '../../application/contracts';

const JSON_INDENT = 2;

const formatDesignTokens = ({ description, steps }: BrandScale): string =>
  `${JSON.stringify(
    {
      color: {
        $type: 'color',
        brand: Object.fromEntries([
          [
            '$description',
            description,
          ],
          ...steps.map(({ colour, name }) => [
            name,
            {
              $value: {
                colorSpace: 'oklch',
                components: [
                  colour.lightness,
                  colour.chroma,
                  colour.hue,
                ],
                hex: colour.hex,
              },
            },
          ]),
        ]),
      },
    },
    undefined,
    JSON_INDENT,
  )}\n`;

export { formatDesignTokens };
