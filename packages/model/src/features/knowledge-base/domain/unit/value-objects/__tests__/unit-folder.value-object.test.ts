import { describe, expect, it } from 'bun:test';

import { requireDefined } from '../../../shared/utils';
import { UnitFolder } from '../unit-folder.value-object';

const buildFolder = (text: string): UnitFolder =>
  requireDefined(UnitFolder.read(text), 'a fixture folder is relative');

describe('UnitFolder.read', () => {
  it.each<{
    readonly condition: string;
    readonly isRead: boolean;
    readonly text: string;
  }>([
    {
      condition: 'when it is the root',
      isRead: true,
      text: '',
    },
    {
      condition: 'when it is a path of folders',
      isRead: true,
      text: 'apps/a',
    },
    {
      condition: 'when it starts at the file system root',
      isRead: false,
      text: '/apps',
    },
    {
      condition: 'when it ends in a slash',
      isRead: false,
      text: 'apps/',
    },
    {
      condition: 'when it climbs out of a folder',
      isRead: false,
      text: 'apps/../b',
    },
    {
      condition: 'when it names the current folder',
      isRead: false,
      text: './apps',
    },
  ])('should read a folder: $isRead $condition', ({ isRead, text }) => {
    // Act
    const read = UnitFolder.read(text);

    // Assert
    expect(read !== undefined).toBe(isRead);
  });
});

describe('UnitFolder.checkHolds', () => {
  it.each<{
    readonly condition: string;
    readonly held: string;
    readonly holder: string;
    readonly isHeld: boolean;
  }>([
    {
      condition: 'when the root holds a unit at any depth',
      held: 'apps/a/lib',
      holder: '',
      isHeld: true,
    },
    {
      condition: 'when a folder below holds the unit',
      held: 'apps/a/lib',
      holder: 'apps/a',
      isHeld: true,
    },
    {
      condition: 'when the unit is the folder itself',
      held: 'apps/a',
      holder: 'apps/a',
      isHeld: false,
    },
    {
      condition: 'when the folder only shares a prefix of its name',
      held: 'apps/ab',
      holder: 'apps/a',
      isHeld: false,
    },
  ])('should answer $isHeld $condition', ({ held, holder, isHeld }) => {
    // Act
    const answer = UnitFolder.checkHolds(buildFolder(holder), buildFolder(held));

    // Assert
    expect(answer).toBe(isHeld);
  });
});

describe('UnitFolder.writeFrom', () => {
  it.each<{
    readonly condition: string;
    readonly held: string;
    readonly holder: string;
    readonly written: string;
  }>([
    {
      condition: 'when the root holds it',
      held: 'apps/a',
      holder: '',
      written: 'apps/a',
    },
    {
      condition: 'when another unit holds it',
      held: 'apps/a/lib',
      holder: 'apps/a',
      written: 'lib',
    },
  ])(
    "should write a held unit's folder from its holder $condition",
    ({ held, holder, written }) => {
      // Act
      const relative = UnitFolder.writeFrom(buildFolder(holder), buildFolder(held));

      // Assert
      expect(relative).toBe(written);
    },
  );
});
