import type { Plugin, TokenTransformed } from '@terrazzo/parser';
import { FILE_PREFIX, FORMAT_ID } from '@terrazzo/plugin-css';
import { generateShorthand } from '@terrazzo/token-tools/css';

import { THEME_MODIFIER, ThemeMode } from '../constants/index.ts';
import { joinSubValueName, readVariableName } from '../utils/index.ts';

const PLUGIN_NAME = '@droneey/design-terrazzo-browser:theme-css';

// Why: plugin-css writes a colour outside sRGB as its own OKLCH under `.`,
// beside a clamped copy for each gamut; a browser draws OKLCH in whatever gamut its screen has,
// so the copies are left out.
const OWN_COLOUR_PART = '.';

interface Declaration {
  readonly name: string;
  readonly token: TokenTransformed;
  readonly value: string;
}

interface ThemeCssOptions {
  readonly filename: string;
}

const listTokenDeclarations = (token: TokenTransformed): Declaration[] => {
  const name = readVariableName(token);

  if (token.type === 'SINGLE_VALUE') {
    return [
      {
        name,
        token,
        value: token.value,
      },
    ];
  }

  if (token.token.$type === 'color') {
    return [
      {
        name,
        token,
        value: String(token.value[OWN_COLOUR_PART]),
      },
    ];
  }

  const shorthandToken = {
    ...token.token,
    $value: token.value,
  };
  const shorthand = generateShorthand({
    // biome-ignore lint/nursery/noUnsafeTypeAssertion: the shorthand reads only the type and the names of the parts, which the transformed value holds
    token: shorthandToken as TokenTransformed['token'],
    // biome-ignore lint/style/useNamingConvention: Terrazzo's own option
    localID: name,
    subValueVariableName: joinSubValueName,
  });

  return [
    ...Object.entries(token.value).map(([subValueName, subValue]) => ({
      name: joinSubValueName(name, subValueName),
      token,
      value: subValue,
    })),
    // Why: every multi-value type the tokens hold besides a colour,
    // a style of text or a transition, has a shorthand.
    {
      name,
      token,
      value: String(shorthand),
    },
  ];
};

const formatBlock = (selector: string, lines: readonly string[]): string =>
  `${selector} {\n${lines.join('\n')}\n}`;

// Why: `light-dark()` holds a colour only, so one `:root` can carry both modes only when nothing
// else differs between them; a reduced-motion reader gets every duration at 0, which the
// transitions read through `var()`.
/** @throws {Error} through the logger when no dark values exist, or a non-colour differs by mode */
const createThemeCssPlugin = ({ filename }: ThemeCssOptions): Plugin => ({
  name: PLUGIN_NAME,
  build: ({ context: { logger }, getTransforms, outputFile }) => {
    const listDeclarations = (mode: ThemeMode): Declaration[] =>
      getTransforms({
        format: FORMAT_ID,
        input: {
          [THEME_MODIFIER]: mode,
        },
      }).flatMap(listTokenDeclarations);
    const darkValues = new Map(
      listDeclarations(ThemeMode.Dark).map(({ name, value: darkValue }) => [
        name,
        darkValue,
      ]),
    );

    if (darkValues.size === 0) {
      logger.error({
        group: 'plugin',
        label: PLUGIN_NAME,
        // Stryker disable next-line StringLiteral: the message only a person reads
        message: `the "${THEME_MODIFIER}" modifier gives no "${ThemeMode.Dark}" tokens`,
      });
    }

    const lightDeclarations = listDeclarations(ThemeMode.Light);
    const rootLines = lightDeclarations.map(({ name, token, value: lightValue }) => {
      const darkValue = darkValues.get(name);

      if (darkValue === lightValue) {
        return `  ${name}: ${lightValue};`;
      }

      if (token.token.$type !== 'color') {
        logger.error({
          group: 'plugin',
          label: PLUGIN_NAME,
          // Stryker disable next-line StringLiteral: the message only a person reads
          message: `${token.id} is a ${token.token.$type} that differs by mode, and only a colour may`,
        });
      }

      return `  ${name}: light-dark(${lightValue}, ${darkValue});`;
    });
    const reducedMotionLines = lightDeclarations
      .filter(({ token }) => token.token.$type === 'duration')
      .map(({ name }) => `    ${name}: 0s;`);

    const blocks = [
      FILE_PREFIX,
      formatBlock(':root', [
        '  color-scheme: light dark;',
        ...rootLines,
      ]),
      formatBlock(`:root.${ThemeMode.Light}`, [
        `  color-scheme: ${ThemeMode.Light};`,
      ]),
      formatBlock(`:root.${ThemeMode.Dark}`, [
        `  color-scheme: ${ThemeMode.Dark};`,
      ]),
      formatBlock('@media (prefers-reduced-motion: reduce)', [
        '  :root {',
        ...reducedMotionLines,
        '  }',
      ]),
    ];

    outputFile(filename, `${blocks.join('\n\n')}\n`);
  },
});

export { createThemeCssPlugin };
