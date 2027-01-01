import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { beforeEach, describe, expect, it } from 'bun:test';

import { layTempFolder } from '#/__tests__/temp-folder.fixtures';

import { UnreadableBrandError } from '../../../application/errors';
import { createBrandFiles } from '../brand-files.adapter';

const generated = {
  images: [
    {
      path: 'badges/license.svg',
      text: '<svg/>',
    },
  ],
  scale: {
    description: 'The scale.',
    steps: [],
  },
};

const unit = {
  folder: '',
};

const listGenerated = async (): Promise<readonly string[]> =>
  (
    await readdir(join(unit.folder, '.droneey/brand'), {
      recursive: true,
    })
  ).sort();

const captureFailure = async (reading: Promise<unknown>): Promise<unknown> =>
  reading.then(
    () => undefined,
    (error: unknown) =>
      error instanceof UnreadableBrandError
        ? {
            code: error.code,
            isCaused: error.cause !== undefined,
            path: error.path,
          }
        : error,
  );

beforeEach(() => {
  unit.folder = layTempFolder();
});

describe('createBrandFiles', () => {
  it("should read the unit's brand.yaml as YAML", async () => {
    // Arrange
    await Bun.write(join(unit.folder, 'brand.yaml'), 'version: 1\ntagline: Rules\n');

    // Act
    const brand = await createBrandFiles(unit).readBrand();

    // Assert
    expect(brand).toStrictEqual({
      tagline: 'Rules',
      version: 1,
    });
  });

  it('should fail as unreadable, naming the file and keeping the cause, when the unit holds no brand.yaml', async () => {
    // Act
    const failure = await captureFailure(createBrandFiles(unit).readBrand());

    // Assert
    expect(failure).toStrictEqual({
      code: 'unreadable-brand',
      isCaused: true,
      path: 'brand.yaml',
    });
  });

  it('should fail as unreadable, naming the file and keeping the cause, when the brand is no YAML', async () => {
    // Arrange
    await Bun.write(join(unit.folder, 'brand.yaml'), 'tagline: [Rules\n');

    // Act
    const failure = await captureFailure(createBrandFiles(unit).readBrand());

    // Assert
    expect(failure).toStrictEqual({
      code: 'unreadable-brand',
      isCaused: true,
      path: 'brand.yaml',
    });
  });

  it('should pass on a failure of the disk that is no fault of the brand', async () => {
    // Arrange
    await mkdir(join(unit.folder, 'brand.yaml'));

    // Act
    const failure = await captureFailure(createBrandFiles(unit).readBrand());

    // Assert
    expect(failure).toHaveProperty('code', 'EISDIR');
  });

  it('should write each file into .droneey/brand, its folders made', async () => {
    // Act
    await createBrandFiles(unit).writeBrand(generated);

    // Assert
    expect(await listGenerated()).toStrictEqual([
      'badges',
      'badges/license.svg',
      'brand.tokens.json',
    ]);
    expect(await Bun.file(join(unit.folder, '.droneey/brand/badges/license.svg')).text()).toBe(
      '<svg/>',
    );
  });

  it('should replace what it held, removing each file it no longer writes', async () => {
    // Arrange
    const brandFiles = createBrandFiles(unit);
    await brandFiles.writeBrand(generated);

    // Act
    await brandFiles.writeBrand({
      images: [],
      scale: {
        ...generated.scale,
        steps: [
          {
            colour: {
              chroma: 0,
              hex: '#ffffff',
              hue: 0,
              lightness: 1,
            },
            name: '50',
          },
        ],
      },
    });

    // Assert
    expect(await listGenerated()).toStrictEqual([
      'badges',
      'brand.tokens.json',
    ]);
    expect(
      await Bun.file(join(unit.folder, '.droneey/brand/brand.tokens.json')).json(),
    ).toHaveProperty('color.brand.50.$value.hex', '#ffffff');
  });
});
