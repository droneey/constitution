import { readFileSync, statSync } from 'node:fs';
import { dirname } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { layFolder, removeLaidFolders } from '#/__tests__/temp-folder.fixtures';

import { createDefectLog } from '../defect-log';

afterAll(removeLaidFolders);

describe('createDefectLog', () => {
  it('should write the defect with its stack and every cause, readable only by its owner', () => {
    // Arrange
    const log = createDefectLog({
      env: {},
      folderName: 'app',
      home: layFolder({
        files: {},
      }),
      offVariable: 'APP_NO_DEFECT_LOG',
      platform: process.platform,
    });
    const defect = new Error('outer', {
      cause: new Error('middle', {
        cause: new Error('inner', {
          cause: new TypeError('deepest'),
        }),
      }),
    });

    // Act
    log?.write(defect);

    // Assert
    const path = log?.path ?? '';
    const text = readFileSync(path, 'utf8');

    expect([
      text.includes('Error: outer'),
      text.includes('Error: middle'),
      text.includes('Error: inner'),
      text.includes('TypeError: deepest'),
      text.includes('defect-log.integration.test.ts'),
      text.endsWith('\n'),
      statSync(path).mode & 0o777,
      statSync(dirname(path)).mode & 0o777,
    ]).toStrictEqual([
      true,
      true,
      true,
      true,
      true,
      true,
      0o600,
      0o700,
    ]);
  });
});
