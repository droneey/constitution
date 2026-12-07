import type { Plugin, TokenTransformed } from '@terrazzo/parser';
import { FILE_PREFIX, FORMAT_ID } from '@terrazzo/plugin-css';
import { flattenThemeObj } from '@terrazzo/plugin-tailwind';

import { FONT_FAMILY_PART, TAILWIND_TEXT_PARTS } from '../constants/index.ts';
import { joinSubValueName, readVariableName } from '../utils/index.ts';

const PLUGIN_NAME = '@droneey/design-browser:tailwind-theme';

type TailwindThemeMap = Readonly<Record<string, unknown>>;

interface TailwindThemeOptions {
  readonly filename: string;
  readonly theme: TailwindThemeMap;
}

interface NamedToken {
  readonly name: string;
  readonly token: TokenTransformed;
}

type GetTransforms = Parameters<NonNullable<Plugin['build']>>[0]['getTransforms'];

const formatDeclaration = (name: string, variableName: string): string =>
  `  ${name}: var(${variableName});`;

// Why: a glob names its tokens past its literal prefix, so `color.text.*` gives `primary` for
// `color.text.primary`.
const readGlobPrefix = (glob: string): string => glob.slice(0, glob.indexOf('*'));

// Why: a primitive refers to no token, and only what the interface reads by its role is Tailwind's.
const checkRefersToToken = ({ token }: TokenTransformed): boolean =>
  token.aliasOf !== undefined || token.partialAliasOf !== undefined;

// Why: a style of text lies in the group of its kind, such as `font.body.md`.
const readKind = ({ id }: TokenTransformed): string => id.split('.').at(-2) ?? id;

const formatBlock = (atRule: string, lines: readonly string[]): string =>
  `${atRule} {\n${lines.join('\n')}\n}`;

const listNamedTokens = (getTransforms: GetTransforms, theme: TailwindThemeMap): NamedToken[] =>
  flattenThemeObj({
    ...theme,
  }).flatMap(({ path, value: globs }) =>
    [
      globs,
    ]
      .flat()
      .flatMap((glob) =>
        getTransforms({
          format: FORMAT_ID,
          id: glob,
          // Why: a name and what it refers to are the same in every mode, so the default one serves.
          input: {},
        })
          .filter(checkRefersToToken)
          .map((token) => ({
            name: `--${[
              ...path,
              ...token.id.slice(readGlobPrefix(glob).length).split('.'),
            ].join('-')}`,
            token,
          })),
      ),
  );

const checkIsText = ({ token }: NamedToken): boolean => token.token.$type === 'typography';

const checkIsOwnName = ({ name, token }: NamedToken): boolean => name === readVariableName(token);

const formatAlias = ({ name, token }: NamedToken): string =>
  formatDeclaration(name, readVariableName(token));

const listTextAliases = ({ name, token }: NamedToken): string[] =>
  TAILWIND_TEXT_PARTS.map(([suffix, part]) =>
    formatDeclaration(`${name}${suffix}`, joinSubValueName(readVariableName(token), part)),
  );

// Why: a style of text is a composite, so its value is the record of its parts.
const readFamily = ({ token }: NamedToken): string | undefined =>
  new Map(Object.entries(token.value)).get(FONT_FAMILY_PART);

// Why: a token whose Tailwind name is its own variable is only declared to Tailwind, `reference`,
// since `--x: var(--x)` on the root is a cycle; every other name is an alias of the variable that
// `theme.gen.css` declares, so a colour keeps its `light-dark()`.
/** @throws {Error} through the logger when two styles of one kind of text name different families */
const createTailwindThemePlugin = ({ filename, theme }: TailwindThemeOptions): Plugin => ({
  name: PLUGIN_NAME,
  build: ({ context: { logger }, getTransforms, outputFile }) => {
    const namedTokens = listNamedTokens(getTransforms, theme);
    const texts = namedTokens.filter(checkIsText);
    const others = namedTokens.filter((namedToken) => !checkIsText(namedToken));
    const familyByKind = new Map<string, string | undefined>();

    for (const text of texts) {
      const kind = readKind(text.token);
      const family = readFamily(text);
      const kindFamily = familyByKind.has(kind) ? familyByKind.get(kind) : family;

      if (family !== kindFamily) {
        logger.error({
          group: 'plugin',
          label: PLUGIN_NAME,
          // Stryker disable next-line StringLiteral: the message only a person reads
          message: `${text.token.id} names another family than the rest of its kind, ${kind}`,
        });
      }

      familyByKind.set(kind, kindFamily);
    }

    const blocks = [
      FILE_PREFIX,
      formatBlock('@theme inline reference', others.filter(checkIsOwnName).map(formatAlias)),
      formatBlock('@theme inline', [
        ...others.filter((namedToken) => !checkIsOwnName(namedToken)).map(formatAlias),
        ...texts.flatMap(listTextAliases),
        ...[
          ...familyByKind,
        ].map(([kind, family]) => `  --font-${kind}: ${String(family)};`),
      ]),
    ];

    outputFile(filename, `${blocks.join('\n\n')}\n`);
  },
});

export type { TailwindThemeMap };
export { createTailwindThemePlugin };
