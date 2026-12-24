import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { beforeEach, describe, expect, it } from 'bun:test';

import { layTempFolder } from '#/__tests__/temp-folder.fixtures';
import { ExitCode } from '#/features/brand';

import { runProgram } from '../program';
import {
  computeContrast,
  listModeNames,
  listTokenPaths,
  readContrastPairs,
  readDefaultBrandPaths,
  readModeTokens,
} from './design-tokens.fixtures';

const BRAND = `version: 1

wordmark:
  - Constitution
tagline: The rules every repository is built by
accent:
  from: 85
  to: 65
motif: |
  <path d="M24 72v-28"/>
badges:
  license:
    label: license
    value: PolyForm Internal Use
`;

const unit = {
  folder: '',
};

const runGenerate = async (): Promise<{
  readonly code: ExitCode;
  readonly errors: string;
  readonly output: string;
}> => {
  const streams = {
    errors: '',
    output: '',
  };
  const code = await runProgram({
    argv: [
      'generate',
    ],
    cwd: unit.folder,
    write: (text) => {
      streams.output += text;
    },
    writeError: (text) => {
      streams.errors += text;
    },
  });

  return {
    code,
    ...streams,
  };
};

const generateTokens = async (): Promise<Readonly<Record<string, unknown>>> => {
  await Bun.write(join(unit.folder, 'brand.yaml'), BRAND);
  await runGenerate();

  return Bun.file(join(unit.folder, '.droneey/brand/brand.tokens.json')).json();
};

beforeEach(() => {
  unit.folder = layTempFolder();
});

describe('brand generate', () => {
  it("should write the unit's scale and images and print nothing", async () => {
    // Arrange
    await Bun.write(join(unit.folder, 'brand.yaml'), BRAND);

    // Act
    const run = await runGenerate();

    // Assert
    expect(run).toStrictEqual({
      code: ExitCode.Success,
      errors: '',
      output: '',
    });
    expect(
      (
        await readdir(join(unit.folder, '.droneey/brand'), {
          recursive: true,
        })
      ).sort(),
    ).toStrictEqual([
      'badges',
      'badges/license.svg',
      'banner-dark.svg',
      'banner-light.svg',
      'brand.tokens.json',
      'diamond.svg',
    ]);
  });

  it('should write exactly the steps of the default scale of @droneey/design-tokens', async () => {
    // Arrange
    const brandTokens = await generateTokens();

    // Act
    const paths = listTokenPaths(brandTokens);

    // Assert
    expect(paths).toStrictEqual(await readDefaultBrandPaths());
  });

  it('should keep every contrast pair the tokens prove, with the generated scale in place of the default', async () => {
    // Arrange
    const brandTokens = await generateTokens();
    const pairs = await readContrastPairs();

    // Act
    const failing = (
      await Promise.all(
        listModeNames().map(async (modeName) => {
          const tokens = await readModeTokens(modeName, brandTokens);

          return pairs
            .filter((pair) => computeContrast(tokens, pair) < pair.minimum)
            .map(({ background, foreground }) => `${modeName}: ${foreground} on ${background}`);
        }),
      )
    ).flat();

    // Assert
    expect(failing).toStrictEqual([]);
  });

  it('should end as a failure, naming the file, when the unit holds no brand', async () => {
    // Act
    const run = await runGenerate();

    // Assert
    expect(run.code).toBe(ExitCode.Failure);
    expect(run.errors).toContain('brand.yaml');
  });
});
