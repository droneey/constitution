import type { ConfigInit, Plugin } from '@terrazzo/parser';
import { build, defineConfig, Logger, parse } from '@terrazzo/parser';
import createCssPlugin from '@terrazzo/plugin-css';

import { THEME_MODIFIER, ThemeMode } from '../constants/index.ts';
import { joinSubValueName, transformTokenValue } from '../utils/index.ts';

// Why: the resolver reads this file last of its base, so a case puts a token file in its place.
const EXTRA_TOKENS_FILE = 'extra.fixtures.tokens.json';

const fixtureUrl = (fileName: string): URL => new URL(fileName, import.meta.url);

const createFixtureCssPlugin = (modes: readonly ThemeMode[]): Plugin =>
  createCssPlugin({
    skipBuild: true,
    transform: transformTokenValue,
    subValueVariableName: joinSubValueName,
    permutations: modes.map((mode) => ({
      input: {
        [THEME_MODIFIER]: mode,
      },
      prepare: String,
    })),
  });

const buildConfig = async (
  config: ConfigInit,
  logger = new Logger({
    level: 'silent',
  }),
  extraTokensFile = EXTRA_TOKENS_FILE,
): Promise<ReadonlyMap<string, string>> => {
  const { resolver, sources, tokens } = await parse(
    await Promise.all(
      config.tokens.map(async (filename) => ({
        filename,
        src: (await Bun.file(filename).text()).replace(EXTRA_TOKENS_FILE, extraTokensFile),
      })),
    ),
    {
      config,
      logger,
    },
  );
  const { outputFiles } = await build(tokens, {
    config,
    logger,
    resolver,
    sources,
  });

  return new Map(
    outputFiles.map(({ contents, filename }) => [
      filename,
      String(contents),
    ]),
  );
};

interface FixtureBuild {
  readonly extraTokensFile?: string;
  readonly isCssPluginFirst?: boolean;
  readonly modes?: readonly ThemeMode[];
  readonly resolverFile?: string;
}

const buildFixture = async (
  plugins: readonly Plugin[],
  {
    extraTokensFile,
    isCssPluginFirst = true,
    modes = Object.values(ThemeMode),
    resolverFile = 'theme.fixtures.resolver.json',
  }: FixtureBuild = {},
): Promise<ReadonlyMap<string, string>> => {
  const logger = new Logger({
    level: 'silent',
  });
  const config = defineConfig(
    {
      tokens: [
        fixtureUrl(resolverFile).href,
      ],
      outDir: './',
      plugins: isCssPluginFirst
        ? [
            createFixtureCssPlugin(modes),
            ...plugins,
          ]
        : [
            ...plugins,
            createFixtureCssPlugin(modes),
          ],
    },
    {
      cwd: fixtureUrl('./'),
      logger,
    },
  );

  return buildConfig(config, logger, extraTokensFile);
};

const readGolden = async (fileName: string): Promise<string> =>
  Bun.file(fixtureUrl(fileName)).text();

// Why: Terrazzo's logger throws the error it logs, prefixed by its group and label.
const readFailure = async (building: Promise<unknown>): Promise<string> => {
  try {
    await building;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }

  return 'no failure';
};

export { buildConfig, buildFixture, readFailure, readGolden };
