import { describe, expect, it } from 'bun:test';

import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { GeneratedFolders } from '../generated-folders.value-object';

const PRESETS = '.droneey/constitution/presets.gen';

describe('GeneratedFolders.list', () => {
  it("should list each unit's presets.gen and each one a unit left behind outside any exclude, the first on a path, once and in order, when a declaration goes", () => {
    // Act
    const folders = GeneratedFolders.list({
      checkIsPassedOver: (path) => path.startsWith('vendor/'),
      files: [
        `u/${PRESETS}/a.json`,
        `gone/${PRESETS}/a.json`,
        `gone/${PRESETS}/x/${PRESETS}/b.json`,
        `vendor/${PRESETS}/c.json`,
        'src/a.ts',
      ].map(buildPath),
      units: [
        'u',
        '',
      ].map(buildPath),
    });

    // Assert
    expect(folders).toStrictEqual([
      buildPath(PRESETS),
      buildPath(`gone/${PRESETS}`),
      buildPath(`u/${PRESETS}`),
    ]);
  });

  it('should list a presets.gen at the root when no unit is there', () => {
    // Act
    const folders = GeneratedFolders.list({
      checkIsPassedOver: () => false,
      files: [
        `${PRESETS}/a.json`,
      ].map(buildPath),
      units: [],
    });

    // Assert
    expect(folders).toStrictEqual([
      buildPath(PRESETS),
    ]);
  });
});

describe('GeneratedFolders.listExtras', () => {
  it('should remove every file nothing generates, a link and an ignored temp among them, and keep an ignored stray, when a folder is written', () => {
    // Arrange
    const folders = [
      buildPath(PRESETS),
      buildPath(`b/${PRESETS}`),
    ];

    // Act
    const extras = GeneratedFolders.listExtras({
      files: [
        `${PRESETS}/_root/a.json`,
        `${PRESETS}/_root/notes.txt`,
        `${PRESETS}/.tmp/1`,
        `${PRESETS}/.DS_Store`,
        `${PRESETS}/j/a.json`,
        `${PRESETS}/j/link`,
        'elsewhere.txt',
      ].map(buildPath),
      folders,
      generated: new Set([
        `${PRESETS}/j/a.json`,
      ]),
      ignored: new Set([
        `${PRESETS}/.tmp/1`,
        `${PRESETS}/.DS_Store`,
      ]),
    });

    // Assert
    expect(extras.map(({ path }) => path)).toStrictEqual([
      buildPath(`${PRESETS}/_root/a.json`),
      buildPath(`${PRESETS}/_root/notes.txt`),
      buildPath(`${PRESETS}/.tmp/1`),
      buildPath(`${PRESETS}/j/link`),
    ]);
  });
});

describe('GeneratedFolders.buildTemporaryFolder', () => {
  it("should name a unit's temp folder under its presets folder when asked", () => {
    // Act
    const folders = [
      GeneratedFolders.buildTemporaryFolder(buildPath('')),
      GeneratedFolders.buildTemporaryFolder(buildPath('u')),
    ];

    // Assert
    expect(folders).toStrictEqual([
      buildPath(`${PRESETS}/.tmp`),
      buildPath(`u/${PRESETS}/.tmp`),
    ]);
  });
});
