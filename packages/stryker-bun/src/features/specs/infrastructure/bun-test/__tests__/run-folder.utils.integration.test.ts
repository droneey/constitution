import { chmodSync, readdirSync, symlinkSync } from 'node:fs';
import { basename, join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { layTempFolder } from '#/__tests__/temp-folder.fixtures.ts';

import { holdRunFolder, removeAbandonedRunFolders } from '../run-folder.utils.ts';
import { deadPid, layUnit } from './bun-test-unit.fixtures.ts';

const SYSTEM_PID = 1;

describe('holdRunFolder', () => {
  it('should name the folder for the worker that holds it', () => {
    // Act
    using runFolder = holdRunFolder(layTempFolder());

    // Assert
    expect(basename(runFolder.path)).toStartWith(`stryker-bun-run-${process.pid}-`);
  });
});

describe('removeAbandonedRunFolders', () => {
  it('should remove only the run folders whose worker is dead, a shut one included', () => {
    // Arrange
    const tempFolderPath = layUnit({
      [`shop-stryker-bun-run-${deadPid}-a/file`]: '',
      [`stryker-bun-run-${deadPid}-a/shut/file`]: '',
      [`stryker-bun-run-${deadPid}-b/file`]: '',
      [`stryker-bun-run-${deadPid}notes/file`]: '',
      [`stryker-bun-run-${process.pid}-a/file`]: '',
      [`stryker-bun-run-${SYSTEM_PID}-a/file`]: '',
      'shop/file': '',
    });

    chmodSync(join(tempFolderPath, `stryker-bun-run-${deadPid}-a/shut`), 0);
    symlinkSync(
      join(tempFolderPath, 'shop'),
      join(tempFolderPath, `stryker-bun-run-${deadPid}-link`),
    );

    // Act
    removeAbandonedRunFolders(tempFolderPath);

    // Assert
    expect(new Set(readdirSync(tempFolderPath))).toStrictEqual(
      new Set([
        'shop',
        `shop-stryker-bun-run-${deadPid}-a`,
        `stryker-bun-run-${process.pid}-a`,
        `stryker-bun-run-${SYSTEM_PID}-a`,
        `stryker-bun-run-${deadPid}-link`,
        `stryker-bun-run-${deadPid}notes`,
      ]),
    );
  });
});
