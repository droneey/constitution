import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'bun:test';

import { UnreadableBrandError } from '../../../application/errors';
import { createBrandFiles } from '../brand-files.adapter';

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
            isCaused: error.cause !== undefined,
            path: error.path,
          }
        : error,
  );

beforeEach(async () => {
  unit.folder = await mkdtemp(join(tmpdir(), 'brand-files-'));
});

afterEach(async () => {
  await rm(unit.folder, {
    force: true,
    recursive: true,
  });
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
      isCaused: true,
      path: 'brand.yaml',
    });
  });

  it('should write each file into .droneey/brand, its folders made', async () => {
    // Act
    await createBrandFiles(unit).writeBrand([
      {
        path: 'brand.tokens.json',
        text: '{}\n',
      },
      {
        path: 'badges/license.svg',
        text: '<svg/>',
      },
    ]);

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
    await brandFiles.writeBrand([
      {
        path: 'brand.tokens.json',
        text: '{}\n',
      },
      {
        path: 'badges/license.svg',
        text: '<svg/>',
      },
    ]);

    // Act
    await brandFiles.writeBrand([
      {
        path: 'brand.tokens.json',
        text: '{"color": {}}\n',
      },
    ]);

    // Assert
    expect(await listGenerated()).toStrictEqual([
      'badges',
      'brand.tokens.json',
    ]);
    expect(await Bun.file(join(unit.folder, '.droneey/brand/brand.tokens.json')).text()).toBe(
      '{"color": {}}\n',
    );
  });
});
