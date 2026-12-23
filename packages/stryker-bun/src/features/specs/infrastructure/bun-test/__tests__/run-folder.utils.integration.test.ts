import { chmodSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import {
  holdRunFolder,
  listAbandonedRunFolders,
  removeAbandonedRunFolder,
} from '../run-folder.utils.ts';
import { layUnit, removeLaidUnits } from './bun-test-unit.fixtures.ts';

afterAll(removeLaidUnits);

const SYSTEM_PID = 1;
const deadPid = Bun.spawnSync(
  [
    'true',
  ],
  {
    env: {},
  },
).pid;

describe('holdRunFolder', () => {
  it('should name the folder for the worker that holds it', () => {
    // Act
    using runFolder = holdRunFolder(layUnit({}));

    // Assert
    expect(basename(runFolder.path)).toStartWith(`stryker-bun-run-${process.pid}-`);
  });
});

describe('listAbandonedRunFolders', () => {
  it('should list only the run folders whose worker is dead', () => {
    // Arrange
    const tempFolderPath = layUnit({
      [`shop-stryker-bun-run-${deadPid}-a/file`]: '',
      [`stryker-bun-run-${deadPid}-a/file`]: '',
      [`stryker-bun-run-${process.pid}-a/file`]: '',
      [`stryker-bun-run-${SYSTEM_PID}-a/file`]: '',
      'shop/file': '',
    });

    // Act
    const folderPaths = listAbandonedRunFolders(tempFolderPath);

    // Assert
    expect(folderPaths).toStrictEqual([
      join(tempFolderPath, `stryker-bun-run-${deadPid}-a`),
    ]);
  });
});

describe('removeAbandonedRunFolder', () => {
  it('should remove only the folder it is given, a shut one inside it included', () => {
    // Arrange
    const tempFolderPath = layUnit({
      'abandoned/shut/file': '',
      'shop/file': '',
    });

    chmodSync(join(tempFolderPath, 'abandoned/shut'), 0);

    // Act
    removeAbandonedRunFolder(join(tempFolderPath, 'abandoned'));

    // Assert
    expect(readdirSync(tempFolderPath)).toStrictEqual([
      'shop',
    ]);
  });

  it('should fail as the system does when the folder cannot be moved', () => {
    // Arrange
    const tempFolderPath = layUnit({
      abandoned: '',
    });

    // Act
    const remove = () => {
      removeAbandonedRunFolder(join(tempFolderPath, 'abandoned'));
    };

    // Assert
    expect(remove).toThrow(Error);
  });

  it('should leave nothing behind when another worker has taken the folder', () => {
    // Arrange
    const tempFolderPath = layUnit({});

    // Act
    removeAbandonedRunFolder(join(tempFolderPath, 'abandoned'));

    // Assert
    expect(readdirSync(tempFolderPath)).toStrictEqual([]);
  });
});
