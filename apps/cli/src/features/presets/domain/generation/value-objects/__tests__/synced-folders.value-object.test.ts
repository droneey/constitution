import { describe, expect, it } from 'bun:test';

import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { SyncedFolders } from '../synced-folders.value-object';
import { SyncedText } from '../synced-text.value-object';

const PRESETS = '.droneey/constitution/presets.gen';

describe('SyncedFolders.listFormer', () => {
  it("should find a listed presets.gen with no unit beside it and outside any exclude, the first on a path, when a unit's declaration goes", () => {
    // Act
    const former = SyncedFolders.listFormer({
      checkIsExcluded: (path) => path.startsWith('vendor/'),
      files: [
        `${PRESETS}/a.json`,
        `gone/${PRESETS}/a.json`,
        `gone/${PRESETS}/x/${PRESETS}/b.json`,
        `vendor/${PRESETS}/c.json`,
        'src/a.ts',
      ].map(buildPath),
      units: [
        '',
      ],
    });

    // Assert
    expect(former).toStrictEqual([
      buildPath(`gone/${PRESETS}`),
      buildPath(`gone/${PRESETS}`),
    ]);
  });

  it("should find a root presets.gen with no root unit and skip a unit's own when its declaration stays", () => {
    // Act
    const former = SyncedFolders.listFormer({
      checkIsExcluded: () => false,
      files: [
        `${PRESETS}/a.json`,
        `gone/${PRESETS}/a.json`,
        'src/a.ts',
      ].map(buildPath),
      units: [
        'gone',
      ],
    });

    // Assert
    expect(former).toStrictEqual([
      buildPath(PRESETS),
    ]);
  });
});

describe('SyncedFolders.listExtras', () => {
  it('should remove every file nothing generates, a link, an ignored temp and an old claims file among them, and keep an ignored stray', () => {
    // Arrange
    const folders = [
      buildPath(PRESETS),
      buildPath(`b/${PRESETS}`),
    ];

    // Act
    const extras = SyncedFolders.listExtras({
      files: [
        `${PRESETS}/_root/a.json.claims`,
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
      buildPath(`${PRESETS}/_root/a.json.claims`),
      buildPath(`${PRESETS}/_root/notes.txt`),
      buildPath(`${PRESETS}/.tmp/1`),
      buildPath(`${PRESETS}/j/link`),
    ]);
  });
});

describe('SyncedText.settle', () => {
  it.each<{
    readonly condition: string;
    readonly next: string;
    readonly now: string | undefined;
    readonly settled: string;
  }>([
    {
      condition: 'when the checkout turned its ends of line into CRLF',
      next: 'a\nb\n',
      now: 'a\r\nb\r\n',
      settled: 'a\r\nb\r\n',
    },
    {
      condition: 'when the file differs in more than its ends of line',
      next: 'a\nb\n',
      now: 'a\r\nc\r\n',
      settled: 'a\nb\n',
    },
    {
      condition: 'when the file is absent',
      next: 'a\n',
      now: undefined,
      settled: 'a\n',
    },
  ])("should settle a synced file's next text $condition", ({ next, now, settled }) => {
    // Act
    const text = SyncedText.settle({
      next,
      now,
    });

    // Assert
    expect(text).toBe(settled);
  });
});
