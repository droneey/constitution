import type { CSSPluginOptions } from '@terrazzo/plugin-css';
import { transformCSSValue } from '@terrazzo/token-tools/css';

import {
  LETTER_SPACING_PRECISION,
  PART_SEPARATOR,
  PIXELS_PER_REM,
  TRANSITION_PARTS,
  VARIABLE_FACE_SUFFIX,
  webFallbackFamilies,
} from '../constants/index.ts';

type TransformTokenValue = NonNullable<CSSPluginOptions['transform']>;

interface Measure {
  readonly unit: string;
  readonly value: number;
}

const PIXEL_UNIT = 'px';

/** @throws {Error} when the measure is not in pixels, naming the token */
const readPixels = (tokenId: string, { unit, value: amount }: Measure): number => {
  if (unit !== PIXEL_UNIT) {
    throw new Error(
      // Stryker disable next-line StringLiteral: the message only a person reads
      `${tokenId}: a letter spacing and its font size are written in px, not ${unit}`,
    );
  }

  return amount;
};

/** @throws {Error} when the family has no fallback families of the web, naming the token */
const readWebFamilies = (tokenId: string, [family]: readonly string[]): string[] => {
  const fallbacks = webFallbackFamilies.get(tokenId);

  if (fallbacks === undefined) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    throw new Error(`${tokenId}: a font family needs the families a browser falls back to`);
  }

  return [
    `${family}${VARIABLE_FACE_SUFFIX}`,
    String(family),
    ...fallbacks,
  ];
};

// Why: `rem` follows the reader's default font size and `px` does not, letter spacing in `em`
// follows the size of its own text, and a transition's parts are read one by one where a stylesheet
// names its own properties.
/**
 * @throws {Error} when a style of text has a letter spacing or a font size not in px, or a font
 * family has no fallback families of the web
 */
const transformTokenValue: TransformTokenValue = (token, options) => {
  if (
    // Stryker disable next-line ConditionalExpression: only a dimension holds a unit of px, so the check narrows the type
    token.$type === 'dimension' &&
    token.aliasOf === undefined &&
    token.$value.unit === PIXEL_UNIT
  ) {
    return `${token.$value.value / PIXELS_PER_REM}rem`;
  }

  if (token.$type === 'fontFamily' && token.aliasOf === undefined) {
    return transformCSSValue(
      {
        ...token,
        $value: readWebFamilies(token.id, token.$value),
      },
      options,
    );
  }

  if (token.$type === 'transition') {
    const parts = String(transformCSSValue(token, options)).split(PART_SEPARATOR);

    return Object.fromEntries(
      TRANSITION_PARTS.map((part, index) => [
        part,
        String(parts[index]),
      ]),
    );
  }

  if (token.$type !== 'typography') {
    return undefined;
  }

  const { fontSize, letterSpacing } = token.$value;
  const letterSpacingEm = readPixels(token.id, letterSpacing) / readPixels(token.id, fontSize);
  // Why: a style of text is a composite, so its value is the record of its parts.
  const parts = Object.entries(transformCSSValue(token, options));

  return {
    ...Object.fromEntries(parts),
    'letter-spacing': `${Number(letterSpacingEm.toFixed(LETTER_SPACING_PRECISION))}em`,
  };
};

export { transformTokenValue };
