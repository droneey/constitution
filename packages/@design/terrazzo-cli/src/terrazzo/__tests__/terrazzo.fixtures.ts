import type { ConfigInit, Plugin } from '@terrazzo/parser';
import { build, defineConfig, Logger, parse } from '@terrazzo/parser';

const RESOLVER_FILE = 'theme.fixtures.resolver.json';
// Why: the resolver reads this file last of its base, so a case puts a token file in its place.
const EXTRA_TOKENS_FILE = 'extra.fixtures.tokens.json';

const fixtureUrl = (fileName: string): URL => new URL(fileName, import.meta.url);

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

const buildFixture = async (
  plugins: readonly Plugin[],
  extraTokensFile?: string,
): Promise<ReadonlyMap<string, string>> => {
  const logger = new Logger({
    level: 'silent',
  });

  return buildConfig(
    defineConfig(
      {
        tokens: [
          fixtureUrl(RESOLVER_FILE).href,
        ],
        outDir: './',
        plugins: [
          ...plugins,
        ],
      },
      {
        cwd: fixtureUrl('./'),
        logger,
      },
    ),
    logger,
    extraTokensFile,
  );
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
