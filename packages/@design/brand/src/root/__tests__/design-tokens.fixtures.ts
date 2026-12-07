import type { PlainColorObject } from 'colorjs.io/fn';
import { contrastWCAG21, mix, OKLCH, sRGB_Linear, to, toGamut } from 'colorjs.io/fn';

// Why: the tokens package proves its default theme the same way; these read its files as the
// contract a generated scale must keep, with the generated file in place of its brand file.
const resolverUrl = new URL(
  import.meta.resolve('@droneey/design-tokens/tokens/design.resolver.json'),
);
const BRAND_SOURCE = 'primitive/brand.tokens.json';
const BASE_SURFACE_PATH = 'color.surface.base';
const REFERENCE_PATTERN = /^\{([^{}]+)\}$/u;

type Group = Readonly<Record<string, unknown>>;
type Tokens = ReadonlyMap<string, unknown>;

interface ContrastPair {
  readonly background: string;
  readonly foreground: string;
  readonly minimum: number;
}

const checkIsGroup = (raw: unknown): raw is Group =>
  typeof raw === 'object' && raw !== null && !Array.isArray(raw);

const readGroup = async (url: URL): Promise<Group> => {
  const group: unknown = await Bun.file(url).json();

  return checkIsGroup(group) ? group : {};
};

const readGroupAt = (group: unknown, path: readonly string[]): Group => {
  const found = path.reduce<unknown>(
    (parent, key) => (checkIsGroup(parent) ? parent[key] : undefined),
    group,
  );

  return checkIsGroup(found) ? found : {};
};

const listRefs = (sources: unknown): readonly string[] =>
  (Array.isArray(sources) ? sources : []).flatMap((source) =>
    checkIsGroup(source) && typeof source.$ref === 'string'
      ? [
          source.$ref,
        ]
      : [],
  );

const flattenGroup = (
  group: Group,
  path: readonly string[],
): readonly (readonly [
  string,
  unknown,
])[] =>
  '$value' in group
    ? [
        [
          path.join('.'),
          group.$value,
        ],
      ]
    : Object.entries(group).flatMap(([key, child]) =>
        !key.startsWith('$') && checkIsGroup(child)
          ? flattenGroup(child, [
              ...path,
              key,
            ])
          : [],
      );

const listTokenPaths = (group: Group): readonly string[] =>
  flattenGroup(group, []).map(([path]) => path);

const resolver = await readGroup(resolverUrl);
const contexts = readGroupAt(resolver, [
  'modifiers',
  'theme',
  'contexts',
]);
const sharedRefs = Object.values(
  readGroupAt(resolver, [
    'sets',
  ]),
).flatMap((set) => listRefs(checkIsGroup(set) ? set.sources : undefined));

const listModeNames = (): readonly string[] => Object.keys(contexts);

const readModeTokens = async (modeName: string, brandTokens: Group): Promise<Tokens> => {
  const groups = await Promise.all(
    [
      ...sharedRefs,
      ...listRefs(contexts[modeName]),
    ].map(async (ref) =>
      ref === BRAND_SOURCE ? brandTokens : readGroup(new URL(ref, resolverUrl)),
    ),
  );

  return new Map(groups.flatMap((group) => flattenGroup(group, [])));
};

const resolveValue = (tokens: Tokens, path: string): unknown => {
  const written = tokens.get(path);
  const referenced = typeof written === 'string' ? REFERENCE_PATTERN.exec(written)?.[1] : undefined;

  return referenced === undefined ? written : resolveValue(tokens, referenced);
};

const findColour = (tokens: Tokens, path: string): PlainColorObject => {
  const colour = resolveValue(tokens, path);
  const components =
    checkIsGroup(colour) && Array.isArray(colour.components)
      ? colour.components
      : [
          0,
          0,
          0,
        ];
  const alpha = checkIsGroup(colour) && typeof colour.alpha === 'number' ? colour.alpha : 1;
  const opaque = toGamut(
    to(
      {
        alpha: 1,
        coords: [
          components[0],
          components[1],
          components[2],
        ],
        space: OKLCH,
      },
      sRGB_Linear,
    ),
    {
      method: 'clip',
    },
  );

  return alpha === 1
    ? opaque
    : mix(findColour(tokens, BASE_SURFACE_PATH), opaque, alpha, {
        space: sRGB_Linear,
      });
};

const computeContrast = (tokens: Tokens, { background, foreground }: ContrastPair): number =>
  contrastWCAG21(findColour(tokens, foreground), findColour(tokens, background));

const readContrastPairs = async (): Promise<readonly ContrastPair[]> => {
  const pairs = (await readGroup(new URL('contrast.pairs.json', resolverUrl))).pairs;

  return Array.isArray(pairs) ? pairs : [];
};

const readDefaultBrandPaths = async (): Promise<readonly string[]> =>
  listTokenPaths(await readGroup(new URL(BRAND_SOURCE, resolverUrl)));

export {
  computeContrast,
  listModeNames,
  listTokenPaths,
  readContrastPairs,
  readDefaultBrandPaths,
  readModeTokens,
};
