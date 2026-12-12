import type { PlainColorObject } from 'colorjs.io/fn';
import { contrastWCAG21, mix, OKLCH, sRGB_Linear, to, toGamut } from 'colorjs.io/fn';

interface Token {
  readonly type: string | undefined;
  readonly value: unknown;
}

type DesignTokens = ReadonlyMap<string, Token>;

interface ContrastPairDeclaration {
  readonly background: string;
  readonly foreground: string;
  readonly minimum: number;
}

// Why: a token's tier is the folder its file lies in,
// the mode files of the theme modifier beside them.
enum TierFolder {
  Primitive = 'primitive',
  Semantic = 'semantic',
  Common = 'common',
  Theme = 'theme',
}

interface FileToken extends Token {
  readonly fileName: string;
  readonly tokenPath: string;
}

const tokensFolderUrl = new URL('../tokens/', import.meta.url);
const resolverUrl = new URL('design.resolver.json', tokensFolderUrl);
const contrastPairsUrl = new URL('contrast.pairs.json', tokensFolderUrl);

const TOKEN_FILE_PATTERN = '**/*.tokens.json';
const BRAND_FILE_NAME = 'primitive/brand.tokens.json';
// Why: every token of these tiers names a purpose, so it only refers to a primitive.
const aliasTierFolders: readonly string[] = [
  TierFolder.Semantic,
  TierFolder.Common,
  TierFolder.Theme,
];

const THEME_MODIFIER = 'theme';
const COLOUR_TYPE = 'color';
const BASE_SURFACE_PATH = 'color.surface.base';

const LEADING_PREFIX = 'font.leading.';
const SIZE_PREFIX = 'font.size.';
// Why: the type scale is a scale of its own, off the grid by design, and the length scale holds the
// lines' 1 and 2 under it; the grid binds what the roles read.
const GRID_GROUP_PREFIXES: readonly string[] = [
  'space.',
  'size.',
] as const;
// Why: the focus ring's offset is measured with its line, under the grid.
const OFF_GRID_PATH = 'space.ring.focus';
const GRID_STEP_PIXELS = 4;

// Why: a leading is a float a hair off its fraction, so it is compared to this many digits.
const LINE_HEIGHT_PRECISION = 9;

const REFERENCE_PATTERN = /^\{([^{}]+)\}$/u;

const checkIsRecord = (raw: unknown): raw is Readonly<Record<string, unknown>> =>
  typeof raw === 'object' && raw !== null && !Array.isArray(raw);

const readJson = async (url: URL): Promise<unknown> => Bun.file(url).json();

/** @throws {Error} when the sources hold no list of `$ref`s */
const listSourceUrls = (sources: unknown): readonly URL[] => {
  if (
    !(
      Array.isArray(sources) &&
      sources.every((source) => checkIsRecord(source) && typeof source.$ref === 'string')
    )
  ) {
    throw new Error('the resolver holds sources that are no list of $refs');
  }

  return sources.map(({ $ref }) => new URL($ref, resolverUrl));
};

// Why: the resolver merges its sources in order, a later group adding to an earlier one.
const mergeGroups = (
  target: Readonly<Record<string, unknown>>,
  source: Readonly<Record<string, unknown>>,
): Readonly<Record<string, unknown>> =>
  Object.fromEntries(
    [
      ...new Set([
        ...Object.keys(target),
        ...Object.keys(source),
      ]),
    ].map((key) => {
      const [before, after] = [
        target[key],
        source[key],
      ];

      return [
        key,
        checkIsRecord(before) && checkIsRecord(after)
          ? mergeGroups(before, after)
          : (after ?? before),
      ];
    }),
  );

const flattenGroup = (
  group: Readonly<Record<string, unknown>>,
  path: readonly string[],
  inheritedType: string | undefined,
): [
  string,
  Token,
][] => {
  const type = typeof group.$type === 'string' ? group.$type : inheritedType;

  if ('$value' in group) {
    return [
      [
        path.join('.'),
        {
          type,
          value: group.$value,
        },
      ],
    ];
  }

  return Object.entries(group).flatMap(([key, child]) =>
    !key.startsWith('$') && checkIsRecord(child)
      ? flattenGroup(
          child,
          [
            ...path,
            key,
          ],
          type,
        )
      : [],
  );
};

const readFileTokens = async (urls: readonly URL[]): Promise<DesignTokens> => {
  const groups = await Promise.all(urls.map(readJson));

  return new Map(flattenGroup(groups.filter(checkIsRecord).reduce(mergeGroups, {}), [], undefined));
};

const findReferencedPath = (written: unknown): string | undefined =>
  typeof written === 'string' ? REFERENCE_PATTERN.exec(written)?.[1] : undefined;

const resolver: unknown = await readJson(resolverUrl);
const sets = checkIsRecord(resolver) && checkIsRecord(resolver.sets) ? resolver.sets : {};
const themeModifier =
  checkIsRecord(resolver) && checkIsRecord(resolver.modifiers)
    ? resolver.modifiers[THEME_MODIFIER]
    : undefined;
const contexts =
  checkIsRecord(themeModifier) && checkIsRecord(themeModifier.contexts)
    ? themeModifier.contexts
    : {};
const defaultModeName = checkIsRecord(themeModifier) ? themeModifier.default : undefined;

const sharedUrls = Object.values(sets).flatMap((set) =>
  checkIsRecord(set) ? listSourceUrls(set.sources) : [],
);
const sharedTokens = await readFileTokens(sharedUrls);

const modeNames: readonly string[] = Object.keys(contexts);

const ownTokensByModeName: ReadonlyMap<string, DesignTokens> = new Map(
  await Promise.all(
    Object.entries(contexts).map(
      async ([modeName, sources]) =>
        [
          modeName,
          await readFileTokens(listSourceUrls(sources)),
        ] as const,
    ),
  ),
);

const findModeTokens = (modeName: string): DesignTokens => {
  const ownTokens = ownTokensByModeName.get(modeName);

  if (ownTokens === undefined) {
    throw new Error(`the resolver names no mode ${modeName}`);
  }

  return new Map([
    ...sharedTokens,
    ...ownTokens,
  ]);
};

/** @throws {Error} when a reference names no token */
const resolveValue = (tokens: DesignTokens, tokenPath: string): unknown => {
  const written = tokens.get(tokenPath)?.value;
  const referencedPath = findReferencedPath(written);

  if (written === undefined) {
    throw new Error(`the tokens hold no ${tokenPath}`);
  }

  return referencedPath === undefined ? written : resolveValue(tokens, referencedPath);
};

const checkIsComponents = (
  raw: unknown,
): raw is readonly [
  number,
  number,
  number,
] =>
  Array.isArray(raw) && raw.length === 3 && raw.every((component) => typeof component === 'number');

const checkIsContrastPair = (raw: unknown): raw is ContrastPairDeclaration =>
  checkIsRecord(raw) &&
  typeof raw.foreground === 'string' &&
  typeof raw.background === 'string' &&
  typeof raw.minimum === 'number';

/** @throws {Error} when the file holds no list of pairs */
const readContrastPairs = async (): Promise<readonly ContrastPairDeclaration[]> => {
  const declared = await readJson(contrastPairsUrl);
  const pairs: unknown = checkIsRecord(declared) ? declared.pairs : undefined;

  if (!(Array.isArray(pairs) && pairs.every(checkIsContrastPair))) {
    throw new Error(
      'the contrast pairs hold no list of pairs, each a foreground, a background and a minimum',
    );
  }

  return pairs;
};

/** @throws {Error} when the token holds no colour */
const findColour = (tokens: DesignTokens, tokenPath: string): PlainColorObject => {
  const colour = resolveValue(tokens, tokenPath);
  const components = checkIsRecord(colour) ? colour.components : undefined;

  if (!(checkIsRecord(colour) && checkIsComponents(components))) {
    throw new Error(`the tokens hold no colour for ${tokenPath}`);
  }

  const alpha = typeof colour.alpha === 'number' ? colour.alpha : 1;
  const opaqueColour = toGamut(
    to(
      {
        space: OKLCH,
        coords: [
          ...components,
        ],
        alpha: 1,
      },
      sRGB_Linear,
    ),
    {
      method: 'clip',
    },
  );

  return alpha === 1
    ? opaqueColour
    : mix(findColour(tokens, BASE_SURFACE_PATH), opaqueColour, alpha, {
        space: sRGB_Linear,
      });
};

interface ContrastPair {
  readonly background: string;
  readonly foreground: string;
  readonly modeName: string;
}

const computeContrast = ({ background, foreground, modeName }: ContrastPair): number =>
  contrastWCAG21(
    findColour(findModeTokens(modeName), foreground),
    findColour(findModeTokens(modeName), background),
  );

const defaultTokens = findModeTokens(String(defaultModeName));

/** @throws {Error} when the token holds no measure in pixels */
const readPixels = (tokenPath: string): number => {
  const measure = resolveValue(defaultTokens, tokenPath);

  if (!(checkIsRecord(measure) && typeof measure.value === 'number')) {
    throw new Error(`the tokens hold no measure in pixels for ${tokenPath}`);
  }

  return measure.value;
};

const computeGridRemainder = (tokenPath: string): number =>
  readPixels(tokenPath) % GRID_STEP_PIXELS;

// Why: a leading's step names the size it serves before any suffix:
// `sm-relaxed` is a line for `sm`.
const findSizeStepOfLeading = (leadingPath: string): string | undefined =>
  leadingPath.slice(LEADING_PREFIX.length).split('-')[0];

/** @throws {Error} when the token holds no leading */
const computeLineHeightRemainder = (leadingPath: string): number => {
  const leading = resolveValue(defaultTokens, leadingPath);

  if (typeof leading !== 'number') {
    throw new Error(`the tokens hold no leading for ${leadingPath}`);
  }

  const pixels = leading * readPixels(`${SIZE_PREFIX}${findSizeStepOfLeading(leadingPath)}`);

  return Number(pixels.toFixed(LINE_HEIGHT_PRECISION)) % 2;
};

const listOwnPaths = (modeName: string): readonly string[] =>
  [
    ...(ownTokensByModeName.get(modeName)?.keys() ?? []),
  ].sort();

const findOwnType = (modeName: string, tokenPath: string): string | undefined =>
  ownTokensByModeName.get(modeName)?.get(tokenPath)?.type;

// Why: a mode may only rename which step a role reads; a value of its own would bypass the scales.
const checkRefersToSharedToken = (modeName: string, tokenPath: string): boolean => {
  const referencedPath = findReferencedPath(
    ownTokensByModeName.get(modeName)?.get(tokenPath)?.value,
  );

  return referencedPath !== undefined && sharedTokens.has(referencedPath);
};

const tokenFileNames: readonly string[] = (
  await Array.fromAsync(
    new Bun.Glob(TOKEN_FILE_PATTERN).scan({
      cwd: Bun.fileURLToPath(tokensFolderUrl),
    }),
  )
).sort();

const fileTokens: readonly FileToken[] = (
  await Promise.all(
    tokenFileNames.map(async (fileName) => {
      const group = await readJson(new URL(fileName, tokensFolderUrl));

      return checkIsRecord(group)
        ? flattenGroup(group, [], undefined).map(([tokenPath, token]) => ({
            ...token,
            fileName,
            tokenPath,
          }))
        : [];
    }),
  )
).flat();

const findTierFolder = (fileName: string): string => fileName.split('/').slice(0, -1).join('/');

const checkIsTierFolder = (folder: string): boolean =>
  Object.values<string>(TierFolder).includes(folder);

const findTierOfToken = (tokenPath: string | undefined): string | undefined => {
  const definition = fileTokens.find((fileToken) => fileToken.tokenPath === tokenPath);

  return definition === undefined ? undefined : findTierFolder(definition.fileName);
};

// Why: a composite holds its references in its fields, so every leaf of a value is a part of it.
const listValueParts = (written: unknown): readonly unknown[] => {
  if (Array.isArray(written)) {
    return written.flatMap(listValueParts);
  }

  return checkIsRecord(written)
    ? Object.values(written).flatMap(listValueParts)
    : [
        written,
      ];
};

const listReferences = (fileToken: FileToken): readonly unknown[] =>
  listValueParts(fileToken.value).filter((part) => findReferencedPath(part) !== undefined);

const listPartsBeyondPrimitives = (fileToken: FileToken): readonly unknown[] =>
  listValueParts(fileToken.value).filter(
    (part) => findTierOfToken(findReferencedPath(part)) !== TierFolder.Primitive,
  );

const listFilesOutsideTiers = (): readonly string[] =>
  tokenFileNames.filter((fileName) => !checkIsTierFolder(findTierFolder(fileName)));

// Why: the mode files of the theme modifier each declare the same roles,
// so together they are one place.
const listDefiningPlaces = (tokenPath: string): readonly string[] => [
  ...new Set(
    fileTokens
      .filter((fileToken) => fileToken.tokenPath === tokenPath)
      .map(({ fileName }) =>
        findTierFolder(fileName) === TierFolder.Theme ? TierFolder.Theme : fileName,
      ),
  ),
];

const listBrandTokenPaths = (): readonly string[] =>
  fileTokens
    .filter(({ fileName }) => fileName === BRAND_FILE_NAME)
    .map(({ tokenPath }) => tokenPath);

const primitiveTokenCases = fileTokens.filter(
  ({ fileName }) => findTierFolder(fileName) === TierFolder.Primitive,
);

const aliasTokenCases = fileTokens.filter(({ fileName }) =>
  aliasTierFolders.includes(findTierFolder(fileName)),
);

const themeTokenCases = fileTokens
  .filter(({ fileName }) => findTierFolder(fileName) === TierFolder.Theme)
  .map(({ fileName, tokenPath }) => ({
    fileName,
    tokenPath,
  }));

const findTypeInFile = (fileName: string, tokenPath: string): string | undefined =>
  fileTokens.find(
    (fileToken) => fileToken.fileName === fileName && fileToken.tokenPath === tokenPath,
  )?.type;

const definedTokenPaths: readonly string[] = [
  ...new Set(fileTokens.map(({ tokenPath }) => tokenPath)),
].sort();

const contrastPairs = await readContrastPairs();

const contrastCases = modeNames.flatMap((modeName) =>
  contrastPairs.map(({ foreground, background, minimum }) => ({
    background,
    foreground,
    minimum,
    modeName,
  })),
);

const modeTokenCases = modeNames.flatMap((modeName) =>
  listOwnPaths(modeName).map((tokenPath) => ({
    modeName,
    tokenPath,
  })),
);

const gridTokenPaths: readonly string[] = [
  ...defaultTokens.keys(),
].filter(
  (tokenPath) =>
    GRID_GROUP_PREFIXES.some((groupPrefix) => tokenPath.startsWith(groupPrefix)) &&
    tokenPath !== OFF_GRID_PATH &&
    findReferencedPath(defaultTokens.get(tokenPath)?.value) !== undefined,
);

const leadingTokenPaths: readonly string[] = [
  ...defaultTokens.keys(),
].filter((tokenPath) => tokenPath.startsWith(LEADING_PREFIX));

export {
  aliasTokenCases,
  COLOUR_TYPE,
  checkRefersToSharedToken,
  computeContrast,
  computeGridRemainder,
  computeLineHeightRemainder,
  contrastCases,
  defaultModeName,
  definedTokenPaths,
  findOwnType,
  findTypeInFile,
  gridTokenPaths,
  leadingTokenPaths,
  listBrandTokenPaths,
  listDefiningPlaces,
  listFilesOutsideTiers,
  listOwnPaths,
  listPartsBeyondPrimitives,
  listReferences,
  modeNames,
  modeTokenCases,
  primitiveTokenCases,
  themeTokenCases,
};
