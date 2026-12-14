import type { ConfigInit, Plugin } from '@terrazzo/parser';
import { build, defineConfig, Logger, parse } from '@terrazzo/parser';
import createCssPlugin from '@terrazzo/plugin-css';

import { THEME_MODIFIER, ThemeMode } from '../constants/index.ts';
import { joinSubValueName, transformTokenValue } from '../utils/index.ts';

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
): Promise<ReadonlyMap<string, string>> => {
  const { resolver, sources, tokens } = await parse(
    await Promise.all(
      config.tokens.map(async (filename) => ({
        filename,
        src: await Bun.file(filename).text(),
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
  readonly isCssPluginFirst?: boolean;
  readonly modes?: readonly ThemeMode[];
}

const buildFixture = async (
  resolverFileName: string,
  plugins: readonly Plugin[],
  { isCssPluginFirst = true, modes = Object.values(ThemeMode) }: FixtureBuild = {},
): Promise<ReadonlyMap<string, string>> => {
  const resolverUrl = fixtureUrl(resolverFileName);
  const logger = new Logger({
    level: 'silent',
  });
  const config = defineConfig(
    {
      tokens: [
        resolverUrl.href,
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

  return buildConfig(config, logger);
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
