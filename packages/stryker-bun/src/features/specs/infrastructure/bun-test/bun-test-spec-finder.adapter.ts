import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { join, matchesGlob, relative, resolve } from 'node:path';

import { recognise } from '#/libs/errors';

import type { SpecFinderPort } from '../../application/contracts';
import { DefectError, SpecSettingsError, SpecSettingsFailure } from '../../application/errors';
import { UnitRelativePath } from '../../domain/unit-specs/value-objects';
import type { BunfigDto } from './dtos/bunfig.dto.ts';
import { bunfigSchema } from './dtos/bunfig.dto.ts';
import { MUTATION_CONFIG_FILE_NAME } from './mutation-config.constants.ts';
import { measureTomlNesting } from './toml-nesting.utils.ts';

interface BunTestSpecFinderOptions {
  readonly unitFolderPath: string;
}

// Why: a bunfig of a unit holds a few hundred bytes, so a thousand times that is no bunfig.
const CONFIG_LIMIT_BYTES = 1_048_576;

// Why: a bunfig nests two or three levels,
// and Bun's TOML parser runs out of stack some thousands deep.
const NESTING_LIMIT_LEVELS = 16;

const ROOT_SETTING_PATH = 'test.root';

const specGlob = new Bun.Glob('**/*.test.{ts,tsx}');

const checkIsSyntaxError = (caught: unknown): boolean => caught instanceof SyntaxError;

/** @throws {SpecSettingsError} when the text nests deeper than its limit or is no TOML */
const parseToml = (configText: string): unknown => {
  if (measureTomlNesting(configText) > NESTING_LIMIT_LEVELS) {
    throw new SpecSettingsError({
      code: SpecSettingsFailure.TooDeep,
      fileName: MUTATION_CONFIG_FILE_NAME,
      limitLevels: NESTING_LIMIT_LEVELS,
    });
  }

  try {
    return Bun.TOML.parse(configText);
  } catch (error) {
    recognise({
      caught: error,
      isRecognised: checkIsSyntaxError,
    });

    throw new SpecSettingsError(
      {
        code: SpecSettingsFailure.Unparsable,
        fileName: MUTATION_CONFIG_FILE_NAME,
      },
      {
        cause: error,
      },
    );
  }
};

/**
 * @throws {SpecSettingsError} when the unit has none, or it is larger or deeper than its limits,
 * or no TOML of the shape `bun test` reads
 */
const readSettings = (unitFolderPath: string): BunfigDto['test'] => {
  const configPath = join(unitFolderPath, MUTATION_CONFIG_FILE_NAME);

  if (!existsSync(configPath)) {
    throw new SpecSettingsError({
      code: SpecSettingsFailure.Missing,
      fileName: MUTATION_CONFIG_FILE_NAME,
    });
  }

  if (statSync(configPath).size > CONFIG_LIMIT_BYTES) {
    throw new SpecSettingsError({
      code: SpecSettingsFailure.TooLarge,
      fileName: MUTATION_CONFIG_FILE_NAME,
      limitBytes: CONFIG_LIMIT_BYTES,
    });
  }

  const parsing = bunfigSchema.safeParse(
    // Stryker disable next-line StringLiteral: Bun reads the TOML's bytes as UTF-8 when no encoding is named
    parseToml(readFileSync(configPath, 'utf8')),
  );

  if (!parsing.success) {
    throw new SpecSettingsError({
      code: SpecSettingsFailure.Malformed,
      fileName: MUTATION_CONFIG_FILE_NAME,
      problemPaths: parsing.error.issues.map(({ path }) => path.join('.')),
    });
  }

  return parsing.data.test;
};

/**
 * @throws {SpecSettingsError} when the root is no folder,
 * or, its links followed, lies outside the unit
 */
const confineRoot = (unitRealPath: string, root: string): UnitRelativePath => {
  const rootFullPath = resolve(unitRealPath, root);
  const rootPath =
    statSync(rootFullPath, {
      throwIfNoEntry: false,
    })?.isDirectory() === true
      ? relative(unitRealPath, realpathSync(rootFullPath))
      : undefined;

  if (rootPath === undefined || !UnitRelativePath.checkIs(rootPath)) {
    throw new SpecSettingsError({
      code: SpecSettingsFailure.Malformed,
      fileName: MUTATION_CONFIG_FILE_NAME,
      problemPaths: [
        ROOT_SETTING_PATH,
      ],
    });
  }

  return rootPath;
};

const listSpecPaths = (unitFolderPath: string): readonly UnitRelativePath[] => {
  const settings = readSettings(unitFolderPath);
  const unitRealPath = realpathSync(unitFolderPath);
  const rootPath = confineRoot(unitRealPath, settings.root);

  return [
    ...specGlob.scanSync({
      cwd: join(unitRealPath, rootPath),
    }),
  ]
    .map((foundPath) => join(rootPath, foundPath))
    .filter(UnitRelativePath.checkIs)
    .filter((specPath) => !settings.pathIgnorePatterns.some((glob) => matchesGlob(specPath, glob)));
};

const createBunTestSpecFinderAdapter = ({
  unitFolderPath,
}: BunTestSpecFinderOptions): SpecFinderPort => ({
  findSpecPaths: () => {
    try {
      return listSpecPaths(unitFolderPath);
    } catch (error) {
      if (error instanceof SpecSettingsError) {
        throw error;
      }

      // Stryker disable next-line StringLiteral: the message only a person reads
      throw new DefectError(`Reading the specs of ${unitFolderPath} failed`, {
        cause: error,
      });
    }
  },
});

export { createBunTestSpecFinderAdapter };
